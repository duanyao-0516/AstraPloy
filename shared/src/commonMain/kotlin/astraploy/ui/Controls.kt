package astraploy.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp

internal val LocalPracticeShare = staticCompositionLocalOf<(String) -> Unit> { {} }

internal val LocalHeaderColor = staticCompositionLocalOf<(Color?) -> Unit> { {} }

@Composable
internal fun V93Page(
    title: String,
    back: () -> Unit,
    shareText: String = "星策 AstraPloy",
    headerColor: Color = practiceColors.surface,
    ink: Color = practiceColors.text,
    background: Color = practiceColors.canvas,
    showBack: Boolean = true,
    content: @Composable BoxScope.() -> Unit,
) {
    val barLight = headerColor.luminance()
    val inkLight = ink.luminance()
    val contrast = (maxOf(barLight, inkLight) + .05f) / (minOf(barLight, inkLight) + .05f)
    val label = when {
        contrast >= 4.5f -> ink
        barLight > .179f -> Color.Black
        else -> Color.White
    }
    val share = LocalPracticeShare.current
    val statusColor = LocalHeaderColor.current
    DisposableEffect(headerColor, statusColor) {
        statusColor(headerColor)
        onDispose { statusColor(null) }
    }
    Column(Modifier.fillMaxSize().background(background)) {
        Box(Modifier.fillMaxWidth().height(44.dp).background(headerColor)) {
            if (showBack) {
                Box(
                    Modifier.align(Alignment.CenterStart).size(44.dp)
                        .clickable(role = Role.Button, onClick = back)
                        .semantics { contentDescription = "返回" },
                    contentAlignment = Alignment.Center,
                ) {
                    Canvas(Modifier.size(10.dp, 16.dp)) {
                        val tip = Offset(1.dp.toPx(), size.height / 2)
                        val stroke = 2.dp.toPx()
                        drawLine(label, Offset(size.width - stroke, stroke), tip, stroke, StrokeCap.Round)
                        drawLine(label, tip, Offset(size.width - stroke, size.height - stroke), stroke, StrokeCap.Round)
                    }
                }
            }
            if (title.isNotEmpty()) {
                Text(
                    title, Modifier.align(Alignment.Center).fillMaxWidth().padding(horizontal = 48.dp),
                    color = label, textAlign = TextAlign.Center, maxLines = 1,
                    overflow = TextOverflow.Ellipsis, style = MaterialTheme.typography.titleMedium,
                )
            }
            Box(
                Modifier.align(Alignment.CenterEnd).size(44.dp)
                    .clickable(role = Role.Button) { share(shareText) }
                    .semantics { contentDescription = "分享星策" },
                contentAlignment = Alignment.Center,
            ) {
                Canvas(Modifier.size(20.dp)) {
                    val left = Offset(size.width * .19f, size.height * .5f)
                    val top = Offset(size.width * .76f, size.height * .19f)
                    val bottom = Offset(size.width * .76f, size.height * .81f)
                    val stroke = 1.7.dp.toPx()
                    drawLine(label, left, top, stroke)
                    drawLine(label, left, bottom, stroke)
                    val radius = 2.6.dp.toPx()
                    drawCircle(label, radius, left)
                    drawCircle(label, radius, top)
                    drawCircle(label, radius, bottom)
                }
            }
        }
        Box(Modifier.fillMaxSize(), content = content)
    }
}

@Composable
internal fun PracticePage(
    title: String,
    onBack: () -> Unit,
    shareText: String = "星策 AstraPloy",
    content: @Composable ColumnScope.() -> Unit,
) {
    V93Page(title, onBack, shareText, background = MaterialTheme.colorScheme.background) {
        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
            content = content,
        )
    }
}

@Composable
internal fun MenuItem(title: String, sub: String = "", onClick: () -> Unit) {
    val colors = practiceColors
    Row(
        Modifier.fillMaxWidth().heightIn(min = 52.dp).clip(RoundedCornerShape(8.dp))
            .background(colors.surface).clickable(role = Role.Button, onClick = onClick)
            .padding(horizontal = 16.dp, vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(title, style = MaterialTheme.typography.titleMedium, color = colors.text)
            if (sub.isNotEmpty()) Text(sub, style = MaterialTheme.typography.bodySmall, color = colors.secondary)
        }
        Canvas(Modifier.size(8.dp, 12.dp)) {
            val tip = Offset(size.width - 1.dp.toPx(), size.height / 2)
            val stroke = 1.5.dp.toPx()
            drawLine(colors.muted, Offset(stroke, stroke), tip, stroke, StrokeCap.Round)
            drawLine(colors.muted, tip, Offset(stroke, size.height - stroke), stroke, StrokeCap.Round)
        }
    }
}

@Composable
internal fun Message(title: String, text: String, action: String = "确定", onClose: () -> Unit) {
    PracticeDialog(title, text, action, onClose)
}

@Composable
internal fun PracticeDialog(
    title: String,
    text: String,
    action: String,
    onConfirm: () -> Unit,
    cancel: (() -> Unit)? = null,
) {
    PracticeActionDialog(
        title, text,
        listOfNotNull(cancel?.let { PracticeAction("取消",it) }, PracticeAction(action,onConfirm)),
        onCancel = cancel ?: onConfirm,
    )
}
