package astraploy.platform

import androidx.compose.runtime.Composable
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter

private val historyDateFormat = DateTimeFormatter.ofPattern("uuuu-M-d H:m:s", java.util.Locale.ROOT)

actual fun nowMillis(): Long = System.currentTimeMillis()
actual fun localDateTime(epochMillis: Long): String =
    Instant.ofEpochMilli(epochMillis).atZone(ZoneId.systemDefault()).format(historyDateFormat)

actual fun localizedDateTime(epochMillis: Long): String {
    val locale = java.util.Locale.getDefault(java.util.Locale.Category.FORMAT)
    val pattern = android.icu.text.DateTimePatternGenerator.getInstance(locale).getBestPattern("yMdjms")
    return android.icu.text.SimpleDateFormat(pattern, locale).format(java.util.Date(epochMillis))
}

@Composable
actual fun PracticeBackHandler(enabled: Boolean, onBack: () -> Unit) {
    androidx.activity.compose.BackHandler(enabled, onBack)
}

@Composable
internal actual fun PracticeAppHideHandler(enabled: Boolean, onHide: () -> Unit) {
    val activity = androidx.activity.compose.LocalActivity.current as? androidx.activity.ComponentActivity ?: return
    val currentHide = androidx.compose.runtime.rememberUpdatedState(onHide)
    androidx.compose.runtime.DisposableEffect(activity, enabled) {
        val observer = androidx.lifecycle.LifecycleEventObserver { _, event ->
            if (event == androidx.lifecycle.Lifecycle.Event.ON_STOP && !activity.isChangingConfigurations && !activity.isFinishing) {
                currentHide.value()
            }
        }
        if (enabled) activity.lifecycle.addObserver(observer)
        onDispose { activity.lifecycle.removeObserver(observer) }
    }
}

@Composable
internal actual fun PracticeSystemBarIcons(darkStatus: Boolean, darkNavigation: Boolean) {
    val activity = androidx.activity.compose.LocalActivity.current ?: return
    androidx.compose.runtime.SideEffect {
        val window = activity.window
        val controller = androidx.core.view.WindowCompat.getInsetsController(window, window.decorView)
        controller.isAppearanceLightStatusBars = darkStatus
        controller.isAppearanceLightNavigationBars = darkNavigation
    }
}

@Composable
internal actual fun rememberPracticeBackGate(): ((() -> Unit)?) -> Unit {
    val owner = androidx.activity.compose.LocalOnBackPressedDispatcherOwner.current
    val gate = androidx.compose.runtime.remember(owner) {
        object : androidx.activity.OnBackPressedCallback(false) {
            var action: (() -> Unit)? = null
            override fun handleOnBackPressed() { action?.invoke() }
        }
    }
    androidx.compose.runtime.DisposableEffect(owner, gate) {
        owner?.onBackPressedDispatcher?.addCallback(owner, gate)
        onDispose {
            gate.isEnabled = false
            gate.action = null
            gate.remove()
        }
    }
    return androidx.compose.runtime.remember(gate) {
        { action ->
            gate.action = action
            gate.isEnabled = action != null
        }
    }
}
