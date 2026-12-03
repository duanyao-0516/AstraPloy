package astraploy.platform

import android.annotation.SuppressLint
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.media.MediaMetadata
import android.media.session.MediaSession
import android.media.session.PlaybackState
import android.os.Build
import android.os.Bundle
import android.os.IBinder
import android.os.PowerManager
import android.util.Log
import android.widget.Toast
import astraploy.focus.FocusMix
import astraploy.focus.FocusSound

class FocusAmbientService : Service() {
    private val audio by lazy { getSystemService(AudioManager::class.java) }
    private val notifications by lazy { getSystemService(NotificationManager::class.java) }
    private val openPractice by lazy {
        packageManager.getLaunchIntentForPackage(packageName)?.let { intent ->
            intent.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP)
            PendingIntent.getActivity(this, 0, intent, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        }
    }
    private val attributes = AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_MEDIA)
        .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
        .build()
    private lateinit var session: MediaSession
    private var mix = FocusMix.Silent
    private val receive: (FocusMix) -> Unit = ::applyMix
    private val wake by lazy { getSystemService(PowerManager::class.java)
        .newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "AstraPloy:ambient").apply { setReferenceCounted(false) } }
    private var lastStart = 0
    private var mixer: FocusPcmMixer? = null
    private var focus: AudioFocusRequest? = null
    private var ready = false
    private var paused = false
    private var resumeOnGain = false
    private var foreground = false

    private val noisy = object : BroadcastReceiver() {
        override fun onReceive(context: Context, intent: Intent) {
            if (intent.action == AudioManager.ACTION_AUDIO_BECOMING_NOISY) stopPlayback()
        }
    }

    override fun onCreate() {
        super.onCreate()
        notifications.createNotificationChannel(NotificationChannel(CHANNEL, "专注白噪声", NotificationManager.IMPORTANCE_LOW))
        session = MediaSession(this, "FocusAmbient").apply {
            setPlaybackToLocal(attributes)
            setSessionActivity(openPractice)
            setCallback(object : MediaSession.Callback() {
                override fun onPlay() = resumePlayback()
                override fun onPause() = pausePlayback(fromFocus = false)
                override fun onStop() = stopPlayback()
                override fun onCustomAction(action: String, extras: Bundle?) {
                    if (action == STOP) stopPlayback()
                }
            })
        }
        val filter = IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY)
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(noisy, filter, RECEIVER_NOT_EXPORTED)
        else registerReceiver(noisy, filter)
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        lastStart = startId
        if (intent?.action == SELECT) {
            FocusAmbientAudio.attach(receive)
            guarded {
                if (!foreground) promote()
                applyMix(FocusAmbientAudio.selection.value)
            }
        } else if (mix.isSilent) {
            stopSelfResult(startId)
        } else when (intent?.action) {
            PLAY -> resumePlayback()
            PAUSE -> pausePlayback(fromFocus = false)
            else -> stopPlayback()
        }
        return START_NOT_STICKY
    }

    @SuppressLint("WakelockTimeout") // Owned by active audio playback, released on pause, stop and destruction.
    private fun keepCpuAwake() { if (!wake.isHeld) wake.acquire() }

    private fun releaseWakeLock() { if (wake.isHeld) wake.release() }

    private fun applyMix(next: FocusMix) {
        if (next.isSilent) return stopPlayback()
        val layoutChanged = mix.random != next.random || mix.levels.keys != next.levels.keys
        mix = next
        guarded {
            if (mixer == null) {
                if (!requestFocus()) return stopPlayback("白噪声未获得音频焦点，请稍后重试")
                keepCpuAwake()
                mixer = FocusPcmMixer(resources, attributes, onReady = { ready = true; publish() },
                    onFailure = ::handleMixerError)
            }
            mixer?.update(next)
            if (layoutChanged) publish()
        }
    }

    private fun handleMixerError(track: FocusSound?, error: Exception) {
        Log.e(TAG, "Ambient playback failed for ${track?.name ?: "output"}", error)
        if (track == null || track == FocusSound.RANDOM || mix.levels.size <= 1) {
            stopPlayback("白噪声无法播放，请重试")
        } else if (track in mix.levels) {
            Toast.makeText(this, "${track.label}无法播放，请重试", Toast.LENGTH_SHORT).show()
            FocusAmbientAudio.select(this, mix.toggle(track))
        }
    }

    private fun requestFocus(): Boolean {
        if (focus != null) return true
        lateinit var next: AudioFocusRequest
        next = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
            .setAudioAttributes(attributes)
            .setWillPauseWhenDucked(true)
            .setOnAudioFocusChangeListener { change ->
                if (focus === next) when (change) {
                    AudioManager.AUDIOFOCUS_GAIN -> if (resumeOnGain) resumePlayback()
                    AudioManager.AUDIOFOCUS_LOSS_TRANSIENT, AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK ->
                        pausePlayback(fromFocus = true)
                    AudioManager.AUDIOFOCUS_LOSS -> stopPlayback()
                }
            }.build()
        if (audio.requestAudioFocus(next) != AudioManager.AUDIOFOCUS_REQUEST_GRANTED) return false
        focus = next
        return true
    }

    private fun abandonFocus() {
        val previous = focus ?: return
        focus = null
        audio.abandonAudioFocusRequest(previous)
    }

    private fun pausePlayback(fromFocus: Boolean) {
        if (mix.isSilent) return
        if (paused && fromFocus) return
        guarded {
            paused = true
            resumeOnGain = fromFocus
            mixer?.setPaused(true)
            releaseWakeLock()
            publish()
            if (!fromFocus) {
                abandonFocus()
                stopForeground(STOP_FOREGROUND_DETACH)
                foreground = false
            }
        }
    }

    private fun resumePlayback() {
        if (mix.isSilent || !paused) return
        guarded {
            if (!foreground) promote()
            if (!requestFocus()) return stopPlayback("白噪声未获得音频焦点，请稍后重试")
            paused = false
            resumeOnGain = false
            keepCpuAwake()
            mixer?.setPaused(false)
            publish()
        }
    }

    private inline fun guarded(action: () -> Unit) {
        try { action() } catch (_: Exception) { stopPlayback("白噪声无法播放，请重试") }
    }

    private fun releaseMixer() {
        mixer?.close()
        mixer = null
        ready = false
        releaseWakeLock()
    }

    private fun stopPlayback(message: String? = null) {
        mix = FocusMix.Silent
        releaseMixer()
        abandonFocus()
        paused = false
        resumeOnGain = false
        session.isActive = false
        stopForeground(STOP_FOREGROUND_REMOVE)
        notifications.cancel(NOTIFICATION)
        foreground = false
        FocusAmbientAudio.detach(receive)
        if (message != null) Toast.makeText(this, message, Toast.LENGTH_SHORT).show()
        stopSelfResult(lastStart)
    }

    private fun promote() {
        startForeground(NOTIFICATION, notification())
        foreground = true
    }

    private fun publish() {
        val state = when {
            paused -> PlaybackState.STATE_PAUSED
            !ready -> PlaybackState.STATE_BUFFERING
            else -> PlaybackState.STATE_PLAYING
        }
        session.setMetadata(MediaMetadata.Builder()
            .putString(MediaMetadata.METADATA_KEY_TITLE, mix.label)
            .putString(MediaMetadata.METADATA_KEY_ARTIST, ARTIST)
            .build())
        session.setPlaybackState(PlaybackState.Builder()
            .setActions(PlaybackState.ACTION_PLAY or PlaybackState.ACTION_PAUSE or
                PlaybackState.ACTION_PLAY_PAUSE or PlaybackState.ACTION_STOP)
            .addCustomAction(STOP, "停止", android.R.drawable.ic_delete)
            .setState(state, PlaybackState.PLAYBACK_POSITION_UNKNOWN, if (state == PlaybackState.STATE_PLAYING) 1f else 0f)
            .build())
        session.isActive = true
        // Android owns this media-session notification as part of our playback service.
        // A user pause publishes the paused controls before detaching it from the foreground.
        if (foreground) startForeground(NOTIFICATION, notification())
    }

    private fun notification(): Notification {
        fun command(action: String): PendingIntent {
            val intent = Intent(this, FocusAmbientService::class.java).setAction(action)
            return PendingIntent.getService(this, 0, intent, PendingIntent.FLAG_IMMUTABLE)
        }
        val builder = Notification.Builder(this, CHANNEL)
            .setSmallIcon(android.R.drawable.ic_media_play)
            .setContentIntent(openPractice)
            .setContentTitle(FocusAmbientAudio.selection.value.label)
            .setContentText(ARTIST)
            .setCategory(Notification.CATEGORY_TRANSPORT)
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .setOnlyAlertOnce(true)
            .setOngoing(!paused)
            .setShowWhen(false)
            .setDeleteIntent(command(STOP))
            .setStyle(Notification.MediaStyle().setMediaSession(session.sessionToken).setShowActionsInCompactView(0, 1))
            .addAction(Notification.Action.Builder(
                if (paused) android.R.drawable.ic_media_play else android.R.drawable.ic_media_pause,
                if (paused) "继续" else "暂停", command(if (paused) PLAY else PAUSE)).build())
            .addAction(Notification.Action.Builder(android.R.drawable.ic_delete, "停止", command(STOP)).build())
        return builder.build()
    }

    override fun onDestroy() {
        unregisterReceiver(noisy)
        releaseMixer()
        abandonFocus()
        session.release()
        notifications.cancel(NOTIFICATION)
        FocusAmbientAudio.detach(receive)
        super.onDestroy()
    }

    companion object {
        internal const val SELECT = "astraploy.ambient.SELECT"
        private const val TAG = "FocusAmbient"
        private const val PLAY = "astraploy.ambient.PLAY"
        private const val PAUSE = "astraploy.ambient.PAUSE"
        private const val STOP = "astraploy.ambient.STOP"
        private const val CHANNEL = "focus_ambient_playback"
        private const val ARTIST = "专注时钟"
        private const val NOTIFICATION = 194
    }
}
