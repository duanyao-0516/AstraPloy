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
    val formatter = java.text.DateFormat.getDateTimeInstance(java.text.DateFormat.SHORT, java.text.DateFormat.MEDIUM)
    if (formatter is java.text.SimpleDateFormat) formatter.applyPattern(formatter.toPattern().replace(Regex("y+"), "yyyy"))
    return formatter.format(java.util.Date(epochMillis))
}

@Composable
// The JVM test target has no Android system back event.
actual fun PracticeBackHandler(enabled: Boolean, onBack: () -> Unit) = Unit

@Composable
internal actual fun PracticeAppHideHandler(enabled: Boolean, onHide: () -> Unit) = Unit

@Composable
internal actual fun PracticeSystemBarIcons(darkStatus: Boolean, darkNavigation: Boolean) = Unit

@Composable
internal actual fun rememberPracticeBackGate(): ((() -> Unit)?) -> Unit = {}
