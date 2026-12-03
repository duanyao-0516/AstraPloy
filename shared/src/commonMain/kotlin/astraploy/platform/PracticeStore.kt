package astraploy.platform

import androidx.compose.runtime.Composable
import astraploy.focus.FocusMix
import kotlinx.coroutines.flow.StateFlow

/** Values are the JSON text used by v93 localStorage, including quoted string values. */
interface PracticeStore {
    fun get(key: String): String?
    fun put(key: String, value: String)
    fun remove(key: String)
    fun shareText(text: String) = Unit
    fun saveWorksheet(title: String, rows: List<String>, answers: List<String>, notes: String): Boolean = false
    fun exportPicture(picture: PracticePicture, save: Boolean): Boolean = false
    fun keepScreenOn(enabled: Boolean) = Unit
    fun notifyFocus(vibrate: Boolean, playSound: Boolean) = Unit
    fun vibrateBriefly() = Unit
    val focusMix: StateFlow<FocusMix>
    fun setFocusMix(mix: FocusMix)
}

expect fun nowMillis(): Long
expect fun localDateTime(epochMillis: Long): String
expect fun localizedDateTime(epochMillis: Long): String

@Composable
expect fun PracticeBackHandler(enabled: Boolean = true, onBack: () -> Unit)

@Composable
internal expect fun PracticeAppHideHandler(enabled: Boolean, onHide: () -> Unit)

@Composable
internal expect fun PracticeSystemBarIcons(darkStatus: Boolean, darkNavigation: Boolean)

/** Arms Android Back in the same input event that opens an overlay. */
@Composable
internal expect fun rememberPracticeBackGate(): ((() -> Unit)?) -> Unit
