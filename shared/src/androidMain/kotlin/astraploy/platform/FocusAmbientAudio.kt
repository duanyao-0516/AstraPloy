package astraploy.platform

import android.content.Context
import android.content.Intent
import android.os.Looper
import android.widget.Toast
import astraploy.focus.FocusMix
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

internal object FocusAmbientAudio {
    private val selected = MutableStateFlow(FocusMix.Silent)
    val selection: StateFlow<FocusMix> = selected.asStateFlow()
    private var receiver: ((FocusMix) -> Unit)? = null
    private var starting = false

    // The UI and service lifecycle run on the main looper. A slider movement updates existing
    // voices directly; a foreground-service start is needed only while there is no service.
    fun select(context: Context, mix: FocusMix) {
        check(Looper.myLooper() == Looper.getMainLooper())
        if (selected.value == mix) return
        selected.value = mix
        val receive = receiver
        if (receive != null) {
            receive(mix)
        } else if (!starting && !mix.isSilent) {
            starting = true
            val app = context.applicationContext
            try {
                app.startForegroundService(Intent(app, FocusAmbientService::class.java).setAction(FocusAmbientService.SELECT))
            } catch (_: RuntimeException) {
                starting = false
                selected.value = selected.value.silence()
                Toast.makeText(app, "无法启动白噪声播放，请重试", Toast.LENGTH_SHORT).show()
            }
        }
    }

    fun attach(receive: (FocusMix) -> Unit) {
        starting = false
        receiver = receive
    }

    fun detach(receive: (FocusMix) -> Unit) {
        if (receiver === receive) {
            receiver = null
            selected.value = selected.value.silence()
        }
    }
}
