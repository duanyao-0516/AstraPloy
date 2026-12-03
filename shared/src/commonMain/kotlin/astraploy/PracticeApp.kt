package astraploy

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Surface
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.saveable.rememberSaveableStateHolder
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import astraploy.analysis.AnalysisScreen
import astraploy.arithmetic.ArithmeticScreen
import astraploy.focus.FocusScreen
import astraploy.platform.PracticeBackHandler
import astraploy.platform.PracticeStore
import astraploy.platform.PracticeSystemBarIcons
import astraploy.quantity.QuantityScreen
import astraploy.reasoning.ReasoningScreen
import astraploy.thinking.ThinkingScreen
import astraploy.ui.LocalHeaderColor
import astraploy.ui.LocalPracticeShare
import astraploy.ui.PracticeAction
import astraploy.ui.PracticeActionDialog
import astraploy.ui.PracticeToast
import astraploy.ui.PracticeFeedbackHost
import astraploy.ui.PracticeTheme
import astraploy.ui.practiceColors
import kotlinx.serialization.json.JsonPrimitive

internal val pkRoute = "/pages/calc/calc?pkData="

internal fun validChallenge(payload: String): Boolean = astraploy.arithmetic.Challenge.parse(payload) != null

@Composable
fun PracticeApp(storage: PracticeStore, route: String? = null, entryNotice: String? = null) {
    var challenge by rememberSaveable(route) { mutableStateOf(route?.takeIf { it.startsWith(pkRoute) }?.removePrefix(pkRoute)?.takeIf(::validChallenge)) }
    var entry by rememberSaveable(route) { mutableStateOf(route) }
    var screen by rememberSaveable(route) { mutableStateOf(practiceDestination(route)) }
    val homeState = rememberSaveableStateHolder()
    var style by remember { mutableStateOf(storage.get("home_style")?.trim('"') ?: "default") }
    val home = {
        challenge = null
        entry = null
        screen = "home"
    }
    var headerColor by remember { mutableStateOf<Color?>(null) }
    val setHeaderColor: (Color?) -> Unit = remember { { headerColor = it } }
    val shareText = remember(storage) { storage::shareText }
    CompositionLocalProvider(LocalHeaderColor provides setHeaderColor, LocalPracticeShare provides shareText) {
        PracticeTheme(style) {
            val colors = practiceColors
            val statusColor = headerColor ?: colors.surface
            PracticeSystemBarIcons(statusColor.luminance() > .179f, colors.surface.luminance() > .179f)
            Surface(Modifier.fillMaxSize(), color = colors.canvas, contentColor = colors.text) {
                Box(Modifier.fillMaxSize()) {
                    Spacer(Modifier.fillMaxWidth().windowInsetsTopHeight(WindowInsets.statusBars).background(statusColor))
                    Spacer(
                        Modifier.align(Alignment.BottomCenter).fillMaxWidth()
                            .windowInsetsBottomHeight(WindowInsets.navigationBars).background(colors.surface),
                    )
                    Box(Modifier.fillMaxSize().windowInsetsPadding(WindowInsets.safeDrawing)) {
                        PracticeFeedbackHost {
                            if (entryNotice != null) PracticeToast(entryNotice)
                            PracticeBackHandler(screen != "home", home)
                            when (screen) {
                                "arithmetic" -> ArithmeticScreen(home, storage, challenge, entry)
                                "choice", "fill" -> AnalysisScreen(home, storage, screen, entry)
                                "thinking" -> ThinkingScreen(home, storage, entry)
                                "reasoning" -> ReasoningScreen(home, storage, entry)
                                "focus" -> FocusScreen(home, storage, entry)
                                "quantity" -> QuantityScreen(entry, storage, home)
                                "archive" -> ArchivePage(entry.orEmpty(), storage, home)
                                else -> homeState.SaveableStateProvider("home") {
                                    HomeScreen(
                                        style, { style = it; storage.put("home_style", JsonPrimitive(it).toString()) },
                                        { entry = null; screen = it },
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
internal fun PracticeImportScreen(style: String, failed: Boolean, entryNotice: String?, retry: () -> Unit, exit: () -> Unit) {
    PracticeTheme(style) {
        val colors = practiceColors
        val lightBars = colors.surface.luminance() > .179f
        PracticeSystemBarIcons(lightBars, lightBars)
        Box(Modifier.fillMaxSize().background(colors.surface).windowInsetsPadding(WindowInsets.safeDrawing)) {
            PracticeFeedbackHost {
                if (entryNotice != null) PracticeToast(entryNotice)
                if (failed) PracticeActionDialog(
                    "读取旧版练习记录",
                    "暂时无法读取旧版练习记录。启用系统 WebView 并确认存储空间后可以重试。",
                    listOf(PracticeAction("退出", exit), PracticeAction("重试", retry)),
                    onCancel = {},
                )
            }
        }
    }
}
