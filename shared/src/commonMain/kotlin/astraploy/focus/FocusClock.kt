package astraploy.focus

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.foundation.text.TextAutoSize
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import astraploy.ui.V93Page
import astraploy.ui.practiceColors

@Composable
internal fun FocusClock(
    music: String, running: Boolean, completed: Boolean, type: String, name: String,
    remaining: String, progress: Float, task: String, update: (String) -> Unit,
    sounds: () -> Unit, navigate: (String) -> Unit, toggle: (String) -> Unit,
    modifier: Modifier = Modifier,
) {
    val colors = practiceColors
    Box(modifier.fillMaxWidth()) {
        V93Page("星策", {}, showBack = false) {
            BoxWithConstraints(Modifier.fillMaxSize(), contentAlignment = Alignment.TopCenter) {
                val diameter = minOf(maxWidth * .60f, maxHeight * .40f).coerceIn(104.dp, 220.dp)
                Column(
                    Modifier.widthIn(max = 560.dp).fillMaxWidth().verticalScroll(rememberScrollState())
                        .padding(horizontal = 16.dp, vertical = 16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Row(
                        Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(colors.surface)
                            .clickable(role = Role.Button, onClick = sounds)
                            .heightIn(min = 56.dp).padding(horizontal = 16.dp, vertical = 12.dp),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text("白噪声", Modifier.weight(1f), color = colors.text, style = MaterialTheme.typography.titleMedium)
                        Text(music, color = colors.secondary, style = MaterialTheme.typography.bodyMedium)
                        Text("›", color = colors.muted, fontSize = 19.sp)
                    }
                    Column(
                        Modifier.fillMaxWidth().background(colors.surface, RoundedCornerShape(16.dp)).padding(20.dp),
                        verticalArrangement = Arrangement.spacedBy(16.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                    ) {
                        if (running) Text(name + if (completed) "已完成！" else "中",
                            color = colors.text, style = MaterialTheme.typography.titleMedium, textAlign = TextAlign.Center)
                        Box(Modifier.size(diameter), contentAlignment = Alignment.Center) {
                            Canvas(Modifier.fillMaxSize()) {
                                val width = 5.dp.toPx()
                                val origin = Offset(width / 2, width / 2)
                                val arc = Size(size.width - width, size.height - width)
                                val stroke = Stroke(width, cap = StrokeCap.Round)
                                drawArc(colors.fill, -90f, 360f, false, origin, arc, style = stroke)
                                drawArc(colors.actionText, -90f, 360f * progress, false, origin, arc, style = stroke)
                            }
                            val display = if (completed) "✓" else remaining
                            val fontSize = when {
                                display.length > 5 -> (diameter.value * .15f).coerceAtMost(32f)
                                else -> (diameter.value * .22f).coerceAtMost(44f)
                            }
                            BasicText(display, Modifier.fillMaxWidth().padding(horizontal = 8.dp),
                                style = TextStyle(color = colors.text, fontWeight = FontWeight.SemiBold,
                                    textAlign = TextAlign.Center, fontFeatureSettings = "tnum"),
                                maxLines = 1, softWrap = false,
                                autoSize = TextAutoSize.StepBased(9.sp, fontSize.sp, 1.sp))
                        }
                        OutlinedTextField(task, update, Modifier.fillMaxWidth(), singleLine = true,
                            placeholder = { Text("自定义任务名") }, shape = RoundedCornerShape(8.dp))
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            if (running) FocusAction("退出", Modifier.weight(1f), false) { toggle(type) }
                            else {
                                FocusAction("学习", Modifier.weight(1f), true) { toggle("work") }
                                FocusAction("休息", Modifier.weight(1f), false) { toggle("rest") }
                            }
                        }
                    }
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        FocusAction("记录", Modifier.weight(1f), false) { navigate("任务记录") }
                        FocusAction("设置", Modifier.weight(1f), false) { navigate("设置") }
                    }
                }
            }
        }
    }
}

@Composable
internal fun FocusAction(label: String, modifier: Modifier, primary: Boolean, onClick: () -> Unit) {
    val colors = practiceColors
    Box(
        modifier.clip(RoundedCornerShape(8.dp)).background(if (primary) colors.action else colors.fill)
            .clickable(role = Role.Button, onClick = onClick).heightIn(min = 48.dp)
            .padding(horizontal = 12.dp, vertical = 10.dp),
        contentAlignment = Alignment.Center,
    ) {
        Text(label, color = if (primary) colors.onAction else colors.text,
            style = MaterialTheme.typography.labelLarge, textAlign = TextAlign.Center)
    }
}
