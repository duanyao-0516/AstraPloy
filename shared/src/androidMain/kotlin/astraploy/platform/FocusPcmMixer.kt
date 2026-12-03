package astraploy.platform

import android.content.res.Resources
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import android.os.Handler
import android.os.Looper
import android.os.Process
import astraploy.focus.AmbientPcm
import astraploy.focus.FocusMix
import astraploy.focus.FocusSound
import kotlin.concurrent.thread

/** All voices share this one hardware output. Only selection and errors cross the main thread;
 * PCM blocks, gain ramps and the peak limiter stay on the dedicated audio thread. */
internal class FocusPcmMixer(
    private val resources: Resources,
    private val attributes: AudioAttributes,
    private val onReady: () -> Unit,
    private val onFailure: (FocusSound?, Exception) -> Unit,
) {
    private val main = Handler(Looper.getMainLooper())
    private val monitor = Object()
    @Volatile private var voices = emptyMap<FocusSound, AmbientVoice>()
    @Volatile private var closed = false
    private var paused = false
    private var output: AudioTrack? = null
    private var worker: Thread? = null

    fun update(mix: FocusMix) {
        val levels = if (mix.random) mapOf(FocusSound.RANDOM to 1f) else mix.levels
        val previous = voices
        if (previous.keys == levels.keys) {
            for ((mode, level) in levels) previous.getValue(mode).gain = level
            return
        }
        val next = levels.mapValues { (mode, level) ->
            previous[mode]?.also { it.gain = level } ?: AmbientVoice(resources, mode, level) { voice, error ->
                main.post { if (!closed && voices[mode] === voice) onFailure(mode, error) }
            }
        }
        voices = next
        for ((mode, voice) in previous) if (mode !in next) voice.close()
        if (worker == null) worker = thread(name = "AstraPloy-mix", isDaemon = true) {
            try { render() } catch (error: Exception) {
                main.post { if (!closed) onFailure(null, error) }
            }
        }
    }

    fun setPaused(value: Boolean) {
        synchronized(monitor) {
            if (paused == value || closed) return
            paused = value
            if (value) output?.pause() else output?.play()
            monitor.notifyAll()
        }
    }

    fun close() {
        synchronized(monitor) {
            closed = true
            output?.let { it.pause(); it.flush() }
            monitor.notifyAll()
        }
        for (voice in voices.values) voice.close()
        voices = emptyMap()
        worker?.interrupt()
    }

    private fun awaitPlaying(): Boolean = synchronized(monitor) {
        while (paused && !closed) monitor.wait()
        !closed
    }

    private fun render() {
        Process.setThreadPriority(Process.THREAD_PRIORITY_AUDIO)
        val format = AudioFormat.Builder().setSampleRate(AmbientDecoder.SAMPLE_RATE)
            .setEncoding(AudioFormat.ENCODING_PCM_FLOAT).setChannelMask(AudioFormat.CHANNEL_OUT_STEREO).build()
        val minimum = AudioTrack.getMinBufferSize(AmbientDecoder.SAMPLE_RATE, AudioFormat.CHANNEL_OUT_STEREO,
            AudioFormat.ENCODING_PCM_FLOAT)
        check(minimum > 0)
        val sink = AudioTrack.Builder().setAudioAttributes(attributes).setAudioFormat(format)
            .setTransferMode(AudioTrack.MODE_STREAM)
            .setBufferSizeInBytes(maxOf(minimum, AmbientVoice.SAMPLES * 4 * 4)).build()
        try {
            synchronized(monitor) {
                if (closed) return
                output = sink
                if (!paused) sink.play()
            }
            val sum = FloatArray(AmbientVoice.SAMPLES)
            var ready = false
            while (awaitPlaying()) {
                sum.fill(0f)
                val active = voices
                var buffered = 0
                var audible = 0
                for (voice in active.values) when (voice.mixInto(sum)) {
                    VoiceBlock.AUDIBLE -> { buffered++; audible++ }
                    VoiceBlock.MUTED -> buffered++
                    VoiceBlock.EMPTY -> Unit
                }
                if (buffered == 0) {
                    Thread.sleep(2)
                    continue
                }
                AmbientPcm.finishMix(sum, audible)
                var at = 0
                while (at < sum.size && awaitPlaying()) {
                    val count = sink.write(sum, at, sum.size - at, AudioTrack.WRITE_BLOCKING)
                    check(count >= 0) { "AudioTrack write failed ($count)" }
                    at += count
                }
                if (!ready && !closed) {
                    ready = true
                    main.post { if (!closed) onReady() }
                }
            }
        } finally {
            synchronized(monitor) { output = null; sink.release() }
        }
    }
}
