package astraploy.quantity

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import astraploy.platform.PracticeBackHandler
import astraploy.platform.PracticeStore
import astraploy.ui.Message
import astraploy.ui.V93Page
import astraploy.ui.practiceColors

private val topics = listOf(
    "排列组合" to "排列数、组合数、排列组合的综合应用",
    "行程问题" to "速度、时间、距离关系的应用",
    "工程问题" to "工作效率与完成时间的关系",
    "容斥问题" to "集合的交并关系应用",
    "和差倍比" to "基于比例关系的应用题",
)

@Composable
internal fun QuantityScreen(route: String?, storage: PracticeStore, back: () -> Unit) {
    val direct = route?.substringBefore('?') == "/pages/quantity/permutation/index"
    var practice by remember { mutableStateOf(direct) }
    var notice by remember { mutableStateOf("") }
    var round by remember { mutableIntStateOf(0) }
    val leave = { if (direct) back() else practice = false }
    val colors = practiceColors
    PracticeBackHandler(practice, leave)
    V93Page(if (practice) "排列组合训练" else "数量关系专项", if (practice) leave else back) {
        if (!practice) {
            Column(
                Modifier.align(Alignment.TopCenter).widthIn(max = 680.dp).fillMaxWidth()
                    .verticalScroll(rememberScrollState()).padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text("数量关系专项训练", style = MaterialTheme.typography.headlineMedium, color = colors.text)
                    Text("选择题型开始练习", style = MaterialTheme.typography.bodyMedium, color = colors.secondary)
                }
                Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(colors.surface)) {
                    topics.forEachIndexed { index, (name, desc) ->
                        if (index > 0) HorizontalDivider(Modifier.padding(start = 16.dp), color = colors.line)
                        Row(
                            Modifier.fillMaxWidth().clickable(role = Role.Button) {
                                if (index == 0) { round++; practice = true } else notice = "此入口需在微信中使用"
                            }.heightIn(min = 72.dp).padding(horizontal = 16.dp, vertical = 12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                                Text(name, style = MaterialTheme.typography.titleMedium, color = colors.text)
                                Text(desc, style = MaterialTheme.typography.bodySmall, color = colors.secondary)
                            }
                            Text("›", style = MaterialTheme.typography.headlineSmall, color = colors.muted)
                        }
                    }
                }
            }
        } else key(round) {
            val questions = remember { try { QuantityGenerator().batch() } catch (_: MissingQuantityGenerator) { emptyList() } }
            var idx by remember { mutableIntStateOf(0) }
            var choice by remember { mutableIntStateOf(-1) }
            var checked by remember { mutableStateOf(false) }
            var hint by remember { mutableStateOf(false) }
            Column(
                Modifier.align(Alignment.TopCenter).widthIn(max = 680.dp).fillMaxWidth()
                    .verticalScroll(rememberScrollState()).padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                if (questions.isEmpty()) {
                    Text("页面加载失败", color = colors.text, style = MaterialTheme.typography.titleMedium)
                    QuantityButton("重新开始", Modifier.fillMaxWidth(), primary = true) { round++ }
                } else {
                    val q = questions[idx]
                    Column(
                        Modifier.fillMaxWidth().background(colors.surface, RoundedCornerShape(12.dp)).padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        Text("第 ${idx + 1} 题 / 共 ${questions.size} 题", color = colors.secondary,
                            style = MaterialTheme.typography.labelMedium)
                        Text(q.content, color = colors.text, style = MaterialTheme.typography.bodyLarge)
                        Column(Modifier.selectableGroup(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            q.options.forEachIndexed { i, option ->
                                val chosen = i == choice
                                val ink = when {
                                    !chosen -> colors.secondary
                                    !checked -> colors.actionText
                                    i == q.correctOption -> colors.success
                                    else -> colors.danger
                                }
                                val bg = when {
                                    !chosen -> colors.surface
                                    !checked -> colors.actionSoft
                                    else -> ink.copy(alpha = .12f)
                                }
                                Row(
                                    Modifier.fillMaxWidth().clip(RoundedCornerShape(8.dp)).background(bg)
                                        .border(1.dp, if (chosen) ink else colors.line, RoundedCornerShape(8.dp))
                                        .selectable(selected = chosen, enabled = !checked, role = Role.RadioButton) { choice = i }
                                        .heightIn(min = 46.dp).padding(horizontal = 12.dp, vertical = 10.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                                ) {
                                    Text("${'A' + i}", Modifier.widthIn(min = 20.dp),
                                        color = ink, style = MaterialTheme.typography.titleMedium)
                                    Text(option.toString(), color = colors.text, style = MaterialTheme.typography.bodyLarge)
                                }
                            }
                        }
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            QuantityButton("提示", Modifier.weight(1f)) { hint = true }
                            QuantityButton("提交答案", Modifier.weight(1.74f), primary = true, enabled = choice >= 0) { checked = true }
                        }
                    }
                    if (hint) Column(Modifier.fillMaxWidth().background(colors.surface, RoundedCornerShape(12.dp)).padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text("解题提示", Modifier.weight(1f), color = colors.text, style = MaterialTheme.typography.titleMedium)
                            Box(Modifier.size(44.dp).clickable(role = Role.Button) { hint = false }
                                .semantics { contentDescription = "关闭解题提示" }, contentAlignment = Alignment.Center) {
                                Text("×", color = colors.secondary, style = MaterialTheme.typography.titleLarge)
                            }
                        }
                        Text(q.hint, color = colors.secondary, style = MaterialTheme.typography.bodyMedium)
                    }
                    if (checked) Column(Modifier.fillMaxWidth().background(colors.surface, RoundedCornerShape(12.dp)).padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        val correct = choice == q.correctOption
                        val outcome = if (correct) colors.success else colors.danger
                        Text(if (correct) "回答正确！" else "回答错误", color = outcome, style = MaterialTheme.typography.titleMedium)
                        if (!correct) Text("正确答案：${'A' + q.correctOption}. ${q.options[q.correctOption]}",
                            color = colors.text, style = MaterialTheme.typography.bodyMedium)
                        Text("解析：", color = colors.text, style = MaterialTheme.typography.titleSmall)
                        Text(q.explanation, color = colors.secondary, style = MaterialTheme.typography.bodyMedium)
                        QuantityButton("下一题", Modifier.fillMaxWidth(), primary = true) {
                            if (idx + 1 == questions.size) round++ else {
                                idx++; choice = -1; checked = false; hint = false
                            }
                        }
                    }
                }
            }
        }
    }
    if (notice.isNotEmpty()) Message("提示", notice) { notice = "" }
}

@Composable
private fun QuantityButton(label: String, modifier: Modifier, primary: Boolean = false,
    enabled: Boolean = true, action: () -> Unit) {
    val colors = practiceColors
    val fill = if (enabled && primary) colors.action else colors.fill
    val ink = when { !enabled -> colors.muted; primary -> colors.onAction; else -> colors.text }
    Box(modifier.clip(RoundedCornerShape(8.dp)).background(fill)
        .clickable(enabled = enabled, role = Role.Button, onClick = action)
        .heightIn(min = 46.dp).padding(horizontal = 10.dp, vertical = 10.dp), contentAlignment = Alignment.Center) {
        Text(label, color = ink, style = MaterialTheme.typography.labelLarge, textAlign = TextAlign.Center)
    }
}
