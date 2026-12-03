package astraploy.platform

import android.content.Intent
import android.content.SharedPreferences
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import astraploy.ui.LocalDialogEscapeHandler
import androidx.compose.runtime.CompositionLocalProvider
import android.view.KeyEvent
import astraploy.PracticeApp
import astraploy.focus.FocusMix
import astraploy.PracticeImportScreen
import astraploy.shareEntries
import astraploy.pkRoute
import astraploy.validChallenge
import java.io.File

open class PracticeActivity : ComponentActivity() {
    private var cancelDialog: (() -> Unit)? = null
    private val registerDialogEscape: ((() -> Unit)?) -> Unit = { cancelDialog = it }

    override fun dispatchKeyEvent(event: KeyEvent): Boolean {
        val cancel = cancelDialog
        if (event.keyCode == KeyEvent.KEYCODE_ESCAPE && cancel != null) {
            if (event.action == KeyEvent.ACTION_UP && !event.isCanceled) cancel()
            return true
        }
        return super.dispatchKeyEvent(event)
    }

    private val incoming = mutableStateOf<Pair<Int, String?>>(0 to null)
    private val entryNotice = mutableStateOf<String?>(null)
    private val mainHandler = Handler(Looper.getMainLooper())
    private val clearEntryNotice = Runnable { entryNotice.value = null }
    private val importRetryVisible = mutableStateOf(false)
    private lateinit var preferences: SharedPreferences
    private var reader: LegacyStorage? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        preferences = getSharedPreferences("practice-v93", MODE_PRIVATE)
        incoming.value = 0 to practiceRoute(intent)
        if (preferences.getBoolean(IMPORTED, false) || !File(applicationInfo.dataDir, "app_webview").isDirectory) {
            openPractice()
        } else {
            setContent {
                CompositionLocalProvider(LocalDialogEscapeHandler provides registerDialogEscape) {
                    PracticeImportScreen(
                        preferences.getString("home_style", null)?.trim('"') ?: "default",
                        importRetryVisible.value, entryNotice.value,
                        retry = { importRetryVisible.value = false; importPreviousStorage() },
                        exit = ::finish,
                    )
                }
            }
            importPreviousStorage()
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        if (intent.action != Intent.ACTION_VIEW) return
        setIntent(intent)
        incoming.value = (incoming.value.first + 1) to practiceRoute(intent)
    }

    private fun practiceRoute(intent: Intent): String? {
        val uri = intent.data ?: return null
        if (intent.action != Intent.ACTION_VIEW || !uri.isHierarchical ||
            !uri.toString().startsWith("astraploy://practice?") || uri.encodedAuthority != "practice" ||
            uri.fragment != null || uri.toString().length > 128 * 1024 || uri.getQueryParameters("route").size != 1) return null
        val route = uri.getQueryParameter("route") ?: return null
        if (!route.startsWith(pkRoute)) return route.takeIf { it in shareEntries }
        val encoded = route.removePrefix(pkRoute)
        if (!encoded.startsWith("%7B") || !encoded.endsWith("%7D") ||
            !encoded.matches(Regex("[0-9a-zA-Z!%'()*._~-]+"))) return null
        val payload = Uri.decode(encoded)
        if (validChallenge(payload)) return pkRoute + payload
        entryNotice.value = "PK数据无效"
        mainHandler.removeCallbacks(clearEntryNotice)
        mainHandler.postDelayed(clearEntryNotice, 2000)
        return null
    }

    private fun openPractice() {
        val defaults = preferences.edit()
        for ((name,value) in listOf("workTime" to "30","restTime" to "5")) {
            if (preferences.getString(name,null) in listOf(null,"null","0","false","\"\"")) defaults.putString(name,value)
        }
        defaults.apply()
        val store = object : PracticeStore {
            override val focusMix = FocusAmbientAudio.selection
            override fun setFocusMix(mix: FocusMix) = FocusAmbientAudio.select(this@PracticeActivity, mix)
            override fun get(key: String): String? = preferences.getString(key, null)
            override fun put(key: String, value: String) = preferences.edit().putString(key, value).apply()
            override fun remove(key: String) = preferences.edit().remove(key).apply()
            override fun saveWorksheet(title: String, rows: List<String>, answers: List<String>, notes: String) =
                savePracticeSheet(this@PracticeActivity, title, rows, answers, notes)
            override fun exportPicture(picture: PracticePicture, save: Boolean) = exportPracticePicture(this@PracticeActivity,picture,save)
            override fun keepScreenOn(enabled: Boolean) {
                val flag = android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
                if (enabled) window.addFlags(flag) else window.clearFlags(flag)
            }
            override fun notifyFocus(vibrate: Boolean, playSound: Boolean) {
                if (vibrate) vibrateFor(400)
                if (playSound) android.media.MediaPlayer.create(this@PracticeActivity,
                    com.duanyao.astraploy.shared.R.raw.finish)?.apply {
                    setOnCompletionListener { it.release() }
                    start()
                }
            }
            override fun vibrateBriefly() = vibrateFor(35)

            private fun vibrateFor(milliseconds: Long) {
                @Suppress("DEPRECATION")
                val vibrator = getSystemService(android.os.Vibrator::class.java)
                vibrator?.vibrate(android.os.VibrationEffect.createOneShot(milliseconds, android.os.VibrationEffect.DEFAULT_AMPLITUDE))
            }
            override fun shareText(text: String) {
                val intent = Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text)
                startActivity(Intent.createChooser(intent, "分享"))
            }
        }
        setContent {
            val (revision, route) = incoming.value
            CompositionLocalProvider(LocalDialogEscapeHandler provides registerDialogEscape) {
                key(revision) { PracticeApp(store, route, entryNotice.value) }
            }
        }
    }

    private fun importPreviousStorage() {
        val source = runCatching { LegacyStorage(this) }.getOrNull()
        if (source == null) { showImportRetry(); return }
        reader = source
        source.read { records ->
            if (reader !== source || isDestroyed) return@read
            reader = null
            source.close()
            if (records == null) { showImportRetry(); return@read }
            val edit = preferences.edit()
            for ((key,value) in records) {
                if (!preferences.contains(key) && key != IMPORTED) edit.putString(key,value)
            }
            if (edit.putBoolean(IMPORTED,true).commit()) openPractice() else showImportRetry()
        }
    }

    private fun showImportRetry() {
        importRetryVisible.value = true
    }

    override fun onDestroy() {
        mainHandler.removeCallbacks(clearEntryNotice)
        reader?.close()
        reader = null
        super.onDestroy()
    }

    private companion object {
        const val IMPORTED = "__android_v01_imported"
    }
}
