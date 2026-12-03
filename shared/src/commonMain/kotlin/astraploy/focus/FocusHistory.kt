package astraploy.focus

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.dp
import astraploy.ui.PracticeDialog
import astraploy.ui.PracticeToast
import astraploy.ui.V93Page
import astraploy.ui.practiceColors
import kotlinx.coroutines.delay
import kotlinx.serialization.json.*

@Composable
internal fun FocusHistory(entries: JsonArray, back: () -> Unit, erase: () -> Unit) {
    var confirm by remember { mutableStateOf(false) }
    var cleared by remember { mutableStateOf(false) }
    LaunchedEffect(cleared) { if (cleared) { delay(1500); cleared = false } }
    val colors = practiceColors
    val rows = remember(entries) { entries.filterIsInstance<JsonObject>() }
    val workCount = remember(rows) { rows.count { it["type"]?.jsonPrimitive?.content == "work" } }
    val restCount = remember(rows) { rows.count { it["type"]?.jsonPrimitive?.content == "rest" } }
    V93Page("任务记录", back) {
        if (entries.isEmpty()) {
            Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                Text("暂无专注记录", color = colors.secondary, style = MaterialTheme.typography.bodyMedium)
            }
        } else Column(Modifier.align(Alignment.TopCenter).widthIn(max = 650.dp).fillMaxSize()) {
            LazyColumn(Modifier.weight(1f).fillMaxWidth(), contentPadding = PaddingValues(16.dp)) {
                item {
                    Row(
                        Modifier.fillMaxWidth().background(colors.surface, RoundedCornerShape(12.dp)).padding(20.dp),
                        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(24.dp),
                    ) {
                        Box(Modifier.size(86.dp), contentAlignment = Alignment.Center) {
                            Canvas(Modifier.size(70.dp)) {
                                val angle = 360f * workCount / (workCount + restCount).coerceAtLeast(1)
                                val stroke = Stroke(8.dp.toPx())
                                drawArc(colors.actionText, -45f, angle, false, style = stroke)
                                drawArc(colors.success, angle - 45f, 360f - angle, false, style = stroke)
                            }
                            Text(if (rows.size % 2 == 0) (rows.size / 2).toString() else (rows.size / 2.0).toString(),
                                color = colors.text, style = MaterialTheme.typography.titleMedium)
                        }
                        Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                            Text("专注次数", color = colors.text, style = MaterialTheme.typography.headlineSmall)
                            Text("学习记录 $workCount 条", color = colors.actionText, style = MaterialTheme.typography.bodySmall)
                            Text("休息记录 $restCount 条", color = colors.success, style = MaterialTheme.typography.bodySmall)
                        }
                    }
                    Spacer(Modifier.height(12.dp))
                }
                items(rows) { row ->
                    val action = row["action"]?.jsonPrimitive?.content.orEmpty()
                    val name = row["name"]?.jsonPrimitive?.content.orEmpty()
                    Column(Modifier.fillMaxWidth().background(colors.surface).padding(horizontal = 16.dp, vertical = 12.dp)) {
                        Text("$action · $name", color = colors.text, style = MaterialTheme.typography.titleSmall)
                        Text(row["startTimeShow"]?.jsonPrimitive?.content.orEmpty(), color = colors.secondary,
                            style = MaterialTheme.typography.bodySmall)
                    }
                    HorizontalDivider(color = colors.line)
                }
            }
            TextButton(onClick = { confirm = true }, modifier = Modifier.align(Alignment.CenterHorizontally).heightIn(min = 48.dp)) {
                Text("清除记录", color = colors.danger, style = MaterialTheme.typography.labelLarge)
            }
        }
    }
    if (confirm) PracticeDialog("清除所有记录？", "", "确定", onConfirm = {
        confirm = false
        erase()
        cleared = true
    }, cancel = { confirm = false })
    PracticeToast(if (cleared) "已清空" else "")
}
