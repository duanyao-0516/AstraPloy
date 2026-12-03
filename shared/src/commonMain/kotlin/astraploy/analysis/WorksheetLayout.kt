package astraploy.analysis

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.focusable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.key.*
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.*
import astraploy.platform.PracticeStore
import astraploy.ui.practiceColors

private fun worksheetUnit(index: Int) = when (index) {
    4, 5, 7, 10, 11, 12 -> "%"
    6 -> "个百分点"
    else -> ""
}

@Composable
internal fun WorksheetPage(
    back: () -> Unit, store: PracticeStore, random: Boolean, data: WorksheetData?,
    custom: List<String>, results: List<String>, answers: List<String>, revealed: Boolean,
    checking: Boolean, resultScore: String, collapsed: Boolean, onCollapse: () -> Unit, onMode: (String) -> Unit,
    editor: WorksheetEditor, onFormula: (String, Boolean) -> Unit, onReset: () -> Unit, onSubmit: () -> Unit,
) {
    val colors = practiceColors
    val typing = editor.activeIndex != null
    AnalysisPage("一表通算", back, store) {
        Column(Modifier.fillMaxSize().background(colors.canvas), horizontalAlignment = Alignment.CenterHorizontally) {
            Column(Modifier.widthIn(max = 680.dp).fillMaxSize()) {
                WorksheetModes(random, collapsed, typing, onCollapse, onMode)
                BoxWithConstraints(Modifier.weight(1f).fillMaxWidth()) {
                    val density = LocalDensity.current
                    val labelHeight = with(density) { 18.sp.toDp() }
                    val minimumRow = if (random && revealed) labelHeight * 3 + 8.dp else labelHeight + 30.dp
                    val sourceHeight = when { !random -> 58.dp; typing -> 42.dp; else -> 54.dp }
                    val headingHeight = if (typing) 4.dp else maxOf(26.dp, labelHeight + 8.dp)
                    val availableForRows = maxHeight - sourceHeight - headingHeight - 10.dp
                    val rowHeight = (availableForRows / 7).coerceIn(minimumRow, maxOf(minimumRow, 78.dp))
                    val scroll = key(random) { rememberScrollState() }
                    Column(Modifier.fillMaxWidth().verticalScroll(scroll).padding(horizontal = 12.dp)) {
                        WorksheetSources(random, data, custom, editor, sourceHeight)
                        if (typing) Spacer(Modifier.height(headingHeight)) else Row(Modifier.fillMaxWidth().heightIn(min = headingHeight),
                            horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            val hint = when {
                                random && data == null -> "点「刷新数据」开始"
                                random -> "允许误差 ±5%"
                                else -> "计算结果"
                            }
                            Text(if (random && revealed) resultScore else hint, color = colors.text, fontSize = 13.sp,
                                lineHeight = 18.sp, fontWeight = FontWeight.Medium)
                            Text("按住名称看公式", color = colors.secondary, fontSize = 12.sp, lineHeight = 17.sp)
                        }
                        Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(10.dp)).background(colors.surface)) {
                            for (row in worksheetFields.indices step 2) {
                                if (row > 0) HorizontalDivider(thickness = Dp.Hairline, color = colors.line)
                                Row(Modifier.fillMaxWidth().heightIn(min = rowHeight - 1.dp),
                                    verticalAlignment = Alignment.CenterVertically) {
                                    for (i in row..row + 1) {
                                        if (i >= worksheetFields.size) {
                                            Spacer(Modifier.weight(1f))
                                            continue
                                        }
                                        val label = worksheetFields[i].replace('′', '\'')
                                        val unit = worksheetUnit(i)
                                        val solution = results.getOrNull(i).orEmpty()
                                        Column(Modifier.weight(1f).padding(horizontal = 8.dp)) {
                                            WorksheetFormula(label, worksheetFormulas[i], random && i < 4, onFormula)
                                            when {
                                                !random -> WorksheetValue(if (solution.isEmpty()) "—" else solution + unit,
                                                    colors.text, bold = true)
                                                revealed -> {
                                                    WorksheetValue("正解 " + solution + unit, colors.text, bold = true)
                                                    val answer = answers[i]
                                                    val correct = worksheetCorrect(answer, solution)
                                                    WorksheetValue(when {
                                                        answer.isEmpty() -> "未作答"
                                                        correct -> "✓ 你：$answer$unit"
                                                        else -> "× 你：$answer$unit"
                                                    }, when {
                                                        answer.isEmpty() -> colors.secondary
                                                        correct -> colors.success
                                                        else -> colors.danger
                                                    })
                                                }
                                                else -> WorksheetInputField(i, label, answers[i],
                                                    if (data == null) "—" else "输入答案", editor, Modifier.fillMaxWidth(),
                                                    unit = unit, enabled = data != null && !checking, checking = checking && i < 2,
                                                    compact = typing)
                                            }
                                        }
                                    }
                                }
                            }
                        }
                        Spacer(Modifier.height(4.dp))
                    }
                }
                HorizontalDivider(thickness = Dp.Hairline, color = colors.line)
                Row(Modifier.fillMaxWidth().background(colors.surface).padding(horizontal = 12.dp, vertical = 4.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    AButton(if (random) "刷新数据" else "清空数据", Modifier.weight(1f).heightIn(min = 42.dp),
                        fill = colors.fill, action = onReset)
                    AButton(if (random) "提交答案" else "填写数据后提交", Modifier.weight(1.3f).heightIn(min = 42.dp),
                        fill = colors.action, ink = colors.onAction, border = Color.Transparent, action = onSubmit)
                }
                WorksheetNumberPad(editor)
            }
        }
    }
}

@Composable
private fun WorksheetModes(random: Boolean, collapsed: Boolean, typing: Boolean, collapse: () -> Unit, change: (String) -> Unit) {
    val colors = practiceColors
    Row(Modifier.fillMaxWidth().padding(start = 12.dp, end = 4.dp),
        verticalAlignment = Alignment.CenterVertically) {
        if (!collapsed) Row(Modifier.clip(RoundedCornerShape(8.dp)).background(colors.fill).padding(2.dp)) {
            for (tab in listOf("随机", "自定义")) {
                val active = random == (tab == "随机")
                Box(Modifier.widthIn(min = 58.dp).heightIn(min = 32.dp)
                    .clip(RoundedCornerShape(6.dp)).background(if (active) colors.surface else Color.Transparent)
                    .selectable(active, role = Role.Tab, onClick = { change(tab) }).padding(horizontal = 8.dp),
                    contentAlignment = Alignment.Center) {
                    Text(tab, color = if (active) colors.text else colors.secondary, fontSize = 14.sp,
                        lineHeight = 20.sp, fontWeight = if (active) FontWeight.SemiBold else FontWeight.Normal)
                }
            }
        }
        Box(Modifier.clickable(role = Role.Button, onClick = collapse).heightIn(min = 44.dp)
            .padding(horizontal = 10.dp), contentAlignment = Alignment.Center) {
            Text(if (collapsed) "展开" else "收起", color = colors.secondary, fontSize = 12.sp, lineHeight = 18.sp)
        }
        Spacer(Modifier.weight(1f))
        if (typing && random) Text("误差 ±5%", color = colors.secondary, fontSize = 12.sp, lineHeight = 17.sp)
        ScratchButton(page = ScratchPage.WORKSHEET)
    }
}

private val worksheetSourceLabels = listOf("现期A", "现期B", "增长率r1", "增长率r2")

@Composable
private fun WorksheetSources(random: Boolean, data: WorksheetData?, custom: List<String>,
    editor: WorksheetEditor, rowHeight: Dp) {
    val colors = practiceColors
    val numbers = remember(data) { data?.let { listOf(decimal(it.a), decimal(it.b),
        fixed(it.rate1 * 100, 1) + "%", fixed(it.rate2 * 100, 1) + "%") } }
    Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(10.dp)).background(colors.surface)
        .heightIn(min = rowHeight).padding(horizontal = 4.dp), verticalAlignment = Alignment.CenterVertically) {
        // Keep each growth rate next to the corresponding amount, in both modes.
        for (i in listOf(0, 2, 1, 3)) {
            if (i == 1) Spacer(Modifier.width(1.dp).height(32.dp).background(colors.line))
            val label = worksheetSourceLabels[i]
            Column(Modifier.weight(1f).padding(horizontal = 4.dp), verticalArrangement = Arrangement.Center) {
                Text(label, fontSize = 12.sp, lineHeight = 17.sp, color = colors.secondary)
                if (random) WorksheetValue(numbers?.get(i) ?: "—", colors.text, bold = true)
                else WorksheetInputField(i, label, custom[i], "输入", editor, Modifier.fillMaxWidth(),
                    unit = if (i >= 2) "%" else "", compact = true)
            }
        }
    }
}

@Composable
private fun WorksheetValue(text: String, color: Color, bold: Boolean = false) {
    Text(text, modifier = Modifier.horizontalScroll(rememberScrollState()), color = color,
        fontSize = if (bold) 15.sp else 12.sp, lineHeight = if (bold) 20.sp else 17.sp,
        fontWeight = if (bold) FontWeight.Medium else FontWeight.Normal, softWrap = false)
}

@Composable
private fun WorksheetFormula(label: String, formula: String, tapToggles: Boolean, show: (String, Boolean) -> Unit) {
    val currentShow by rememberUpdatedState(show)
    Box(Modifier.fillMaxWidth().semantics(mergeDescendants = true) {
        role = Role.Button
        onClick { currentShow(formula, false); true }
    }.onKeyEvent {
        if (it.key !in listOf(Key.Enter, Key.NumPadEnter, Key.Spacebar, Key.DirectionCenter)) false
        else {
            if (it.type == KeyEventType.KeyDown) currentShow(formula, false)
            else if (tapToggles) currentShow(formula, true)
            true
        }
    }.focusable().pointerInput(formula, tapToggles) {
        detectTapGestures(
            onPress = { currentShow(formula, false) },
            onLongPress = { currentShow(formula, false) },
            onTap = { if (tapToggles) currentShow(formula, true) },
        )
    }, contentAlignment = Alignment.CenterStart) {
        Text(label, color = practiceColors.secondary, fontSize = 13.sp, lineHeight = 18.sp)
    }
}
