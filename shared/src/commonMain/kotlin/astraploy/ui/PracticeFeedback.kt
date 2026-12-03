package astraploy.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.focusGroup
import androidx.compose.foundation.focusable
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.*
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.compositeOver
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.input.key.*
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.*
import astraploy.platform.PracticeBackHandler
import kotlinx.coroutines.launch

internal val LocalDialogEscapeHandler = staticCompositionLocalOf<((() -> Unit)?) -> Unit> { {} }

internal data class PracticeAction(
    val label: String,
    val onClick: () -> Unit,
    val color: Color? = null,
)

private data class Modal(
    val title: String,
    val cancel: () -> Unit,
    val dismissOutside: Boolean,
    val outside: () -> Unit,
    val bottom: Boolean,
    val content: @Composable (FocusRequester) -> Unit,
)

private class Feedback {
    val modals = mutableStateListOf<State<Modal>>()
    val notifications = mutableStateListOf<State<String>>()
}

private val LocalFeedback =
    staticCompositionLocalOf<Feedback> { error("A practice page requires PracticeFeedbackHost") }

@Composable
internal fun PracticeModal(
    title: String,
    onCancel: () -> Unit,
    dismissOutside: Boolean,
    bottom: Boolean = false,
    onOutside: () -> Unit = onCancel,
    content: @Composable (FocusRequester) -> Unit,
) {
    val host = LocalFeedback.current
    PracticeBackHandler(true, onCancel)
    val modal = rememberUpdatedState(Modal(title, onCancel, dismissOutside, onOutside, bottom, content))
    DisposableEffect(host) {
        host.modals.add(modal)
        onDispose { host.modals.remove(modal) }
    }
}

@Composable
internal fun PracticeActionDialog(
    title: String,
    text: String,
    actions: List<PracticeAction>,
    onCancel: () -> Unit,
    body: (@Composable () -> Unit)? = null,
) {
    PracticeActionWindow(title, text, actions, onCancel, dismissOutside = false, body = body)
}

@Composable
internal fun PracticeActionWindow(
    title: String, text: String, actions: List<PracticeAction>, onCancel: () -> Unit,
    dismissOutside: Boolean, onOutside: () -> Unit = onCancel, body: (@Composable () -> Unit)? = null,
) {
    var handling by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    fun act(callback: () -> Unit) {
        if (handling) return
        handling = true
        try {
            callback()
        } finally {
            // Some workflows intentionally retain the dialog. Accept their next action after
            // the host has committed this transition and discarded any obsolete callbacks.
            scope.launch { withFrameNanos { }; handling = false }
        }
    }
    PracticeModal(title, { act(onCancel) }, dismissOutside = dismissOutside, onOutside = { act(onOutside) }) { initialFocus ->
        val colors = practiceColors
        BoxWithConstraints(Modifier.fillMaxWidth()) {
            val compact = maxHeight < 180.dp * LocalDensity.current.fontScale
            val documentScroll = rememberScrollState()
            Column(
                Modifier.fillMaxWidth()
                    .then(if (compact) Modifier.verticalScroll(documentScroll) else Modifier)
                    .padding(20.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                if (title.isNotEmpty()) Text(
                    title, Modifier.semantics { heading() }, color = colors.text,
                    fontSize = 18.sp, lineHeight = 25.sp, fontWeight = FontWeight.SemiBold,
                )
                if (text.isNotEmpty() || body != null) Column(
                    if (compact) Modifier.fillMaxWidth()
                    else Modifier.fillMaxWidth().weight(1f, fill = false).verticalScroll(documentScroll),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    if (text.isNotEmpty()) Text(text, color = colors.text, fontSize = 15.sp, lineHeight = 22.sp)
                    body?.invoke()
                }
                if (actions.isEmpty()) {
                    Spacer(Modifier.size(1.dp).focusRequester(initialFocus).focusable())
                } else {
                    FlowRow(
                        Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.End),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        actions.forEachIndexed { index, action ->
                            val primary = index == actions.lastIndex
                            val background = if (primary) colors.action else colors.fill
                            val preferred = action.color
                            val ink = if (preferred != null && readableOn(preferred, background)) {
                                preferred
                            } else if (primary) colors.onAction else colors.text
                            Box(
                                Modifier.heightIn(min = 48.dp).clip(RoundedCornerShape(8.dp))
                                    .background(background)
                                    .then(if (primary) Modifier.focusRequester(initialFocus) else Modifier)
                                    .clickable(role = Role.Button) { act(action.onClick) }
                                    .padding(horizontal = 16.dp, vertical = 10.dp),
                                contentAlignment = Alignment.Center,
                            ) {
                                Text(action.label, color = ink, fontSize = 15.sp, lineHeight = 21.sp,
                                    fontWeight = FontWeight.Medium, textAlign = TextAlign.Center)
                            }
                        }
                    }
                }
            }
        }
    }
}

private fun readableOn(color: Color, background: Color): Boolean {
    val foreground = color.compositeOver(background).luminance()
    val surface = background.luminance()
    return (maxOf(foreground, surface) + .05f) / (minOf(foreground, surface) + .05f) >= 4.5f
}

@Composable
internal fun PracticeToast(text: String) {
    if (text.isEmpty()) return
    val host = LocalFeedback.current
    val value = rememberUpdatedState(text)
    DisposableEffect(host) {
        host.notifications.add(value)
        onDispose { host.notifications.remove(value) }
    }
}

@Composable
internal fun PracticeFeedbackHost(content: @Composable () -> Unit) {
    val host = remember { Feedback() }
    CompositionLocalProvider(LocalFeedback provides host) {
        BoxWithConstraints(Modifier.fillMaxSize()) {
            val entry = host.modals.lastOrNull()
            val pageFocus = remember { FocusRequester() }
            val modalFocus = remember { FocusRequester() }
            var restoreFocus by remember { mutableStateOf(false) }
            LaunchedEffect(entry) {
                if (entry == null && restoreFocus) {
                    pageFocus.restoreFocusedChild()
                    restoreFocus = false
                }
            }
            Box(
                Modifier.fillMaxSize().focusRequester(pageFocus).focusGroup()
                    .then(if (entry == null) Modifier else Modifier.clearAndSetSemantics {})
            ) { content() }

            if (entry != null) key(entry) {
                val modal = entry.value
                var needsFocus by remember { mutableStateOf(true) }
                val colors = practiceColors
                PracticeBackHandler(true, modal.cancel)
                val registerEscape = LocalDialogEscapeHandler.current
                val cancel = rememberUpdatedState(modal.cancel)
                DisposableEffect(registerEscape) {
                    registerEscape { cancel.value() }
                    onDispose { registerEscape(null) }
                }
                val backdrop = if (modal.dismissOutside) {
                    Modifier.clickable(interactionSource = null, indication = null) { modal.outside() }
                } else {
                    Modifier.pointerInput(Unit) {
                        awaitEachGesture {
                            do {
                                val event = awaitPointerEvent()
                                event.changes.forEach { it.consume() }
                            } while (event.changes.any { it.pressed })
                        }
                    }
                }
                Box(Modifier.fillMaxSize().background(colors.scrim).then(backdrop).clearAndSetSemantics {})
                val shape = if (modal.bottom) RoundedCornerShape(topStart = 20.dp, topEnd = 20.dp)
                    else RoundedCornerShape(16.dp)
                val availableHeight = maxHeight
                val sizing = if (modal.bottom) Modifier.widthIn(max = 600.dp)
                    else Modifier.padding(horizontal = 24.dp).widthIn(max = 360.dp)
                Box(
                    Modifier.align(if (modal.bottom) Alignment.BottomCenter else Alignment.Center)
                        .then(sizing).fillMaxWidth()
                        .heightIn(max = if (modal.bottom) (availableHeight - 8.dp).coerceAtLeast(1.dp)
                            else availableHeight * .9f)
                        .clip(shape).background(colors.elevated)
                        .onGloballyPositioned {
                            if (needsFocus) {
                                if (pageFocus.saveFocusedChild()) restoreFocus = true
                                needsFocus = false
                                modalFocus.requestFocus()
                            }
                        }
                        // Register this surface for hit testing even in its unoccupied padding.
                        .pointerInput(Unit) { awaitPointerEventScope { while (true) awaitPointerEvent() } }
                        .focusProperties { onExit = { cancelFocusChange() } }.focusGroup()
                        .onPreviewKeyEvent { key ->
                            if (key.key != Key.Escape) false else {
                                if (key.type == KeyEventType.KeyDown) modal.cancel()
                                true
                            }
                        }
                        .semantics { paneTitle = modal.title },
                ) { modal.content(modalFocus) }
            }

            host.notifications.lastOrNull()?.value?.takeIf { it.isNotEmpty() }?.let { text ->
                val colors = practiceColors
                val style = TextStyle(fontSize = 14.sp, lineHeight = 20.sp, textAlign = TextAlign.Center)
                val density = LocalDensity.current
                val textWidth = (minOf(maxWidth - 32.dp, 280.dp) - 32.dp).coerceAtLeast(1.dp)
                val measured = rememberTextMeasurer().measure(text, style,
                    constraints = Constraints(maxWidth = with(density) { textWidth.roundToPx() }))
                val needsScroll = with(density) { measured.size.height.toDp() + 20.dp > maxHeight }
                Box(
                    Modifier.align(Alignment.Center).padding(horizontal = 16.dp)
                        .widthIn(max = 280.dp).heightIn(max = maxHeight)
                        .clip(RoundedCornerShape(22.dp)).background(colors.toast)
                        .then(if (needsScroll) Modifier.verticalScroll(rememberScrollState()) else Modifier)
                        .padding(horizontal = 16.dp, vertical = 10.dp)
                        .semantics { liveRegion = LiveRegionMode.Polite },
                    contentAlignment = Alignment.Center,
                ) {
                    Text(text, color = colors.onToast, style = style)
                }
            }
        }
    }
}
