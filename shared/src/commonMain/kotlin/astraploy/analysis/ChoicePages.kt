package astraploy.analysis

import astraploy.ui.ChoicePanel
import astraploy.ui.practiceColors
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.Role
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.*
import astraploy.platform.PracticeStore
import kotlinx.coroutines.launch
import kotlinx.serialization.json.*

@Composable internal fun ChoicePracticeView(
    type: String, difficulty: String, questions: List<AnalysisQuestion>, elapsed: List<Int>, answers: List<String?>,
    formula: Boolean, store: PracticeStore, back: () -> Unit, pageChanged: (Int) -> Unit,
    shownFormula: String?, dismissFormula: () -> Unit, pick: (Int, String) -> Unit, action: (String) -> Unit,
) {
    val pager = rememberPagerState { questions.size }
    val scope = rememberCoroutineScope()
    val colors = practiceColors
    var revealedPage by remember { mutableStateOf<Int?>(null) }
    var offerHide by remember { mutableStateOf(false) }
    LaunchedEffect(pager.currentPage) { revealedPage = null; pageChanged(pager.currentPage) }
    val buttons = buildList<Pair<String, () -> Unit>> {
        if (formula || !offerHide) add("偷看答案" to { revealedPage = pager.currentPage; offerHide = true })
        if (formula || offerHide) add("隐藏答案" to { revealedPage = null; offerHide = false })
        if (!formula) add("查看公式" to { action("formula") })
        add("提交练习" to { action("submit") })
        add("重新开始" to { action("restart") })
    }
    AnalysisPage("${type}练习", back, store) {
        BoxWithConstraints(Modifier.fillMaxSize()) {
            // In a short split-screen window the action rows must scroll with the question.
            val inlineActions = maxHeight < 240.dp * LocalDensity.current.fontScale
            Column(Modifier.fillMaxSize()) {
                Row(Modifier.fillMaxWidth().height(8.dp).padding(vertical = 2.dp)) {
                    repeat(questions.size) { i ->
                        Spacer(Modifier.weight(1f).fillMaxHeight().padding(end = 1.dp)
                            .background(if (i <= pager.currentPage) colors.action else colors.line))
                    }
                }
                Box(Modifier.fillMaxWidth().weight(1f)) {
                    HorizontalPager(pager, Modifier.fillMaxSize().then(
                        if (shownFormula == null) Modifier else Modifier.clearAndSetSemantics {}
                    ), userScrollEnabled = shownFormula == null, verticalAlignment = Alignment.Top) { i ->
                        val q = questions[i]
                        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState())) {
                            Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                                Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                                    Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                        FlowRow(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                            AText("第${i + 1}题/共${questions.size}题", 16f, bold = true)
                                            AText(clock(elapsed.sum()), 16f, ink = colors.secondary)
                                        }
                                        FlowRow(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                            AText("难度：$difficulty", 14f, ink = colors.secondary)
                                            AText("本题用时${elapsed[i]}秒", 14f, ink = colors.secondary)
                                        }
                                    }
                                    ScratchButton(page = ScratchPage.CHOICE)
                                }
                                if (formula) AnalysisFormula(q.formula, 25f, startAligned = true)
                                else {
                                    val table = q.table
                                    if (table == null) AText(q.material, 16f, line = 1.55f)
                                    else ChoiceTable(listOf(listOf("年份","产值(万元)","增长率(%)")) +
                                        table.map { listOf("${it.year}", "${it.amount}", it.rate) })
                                    AText("问：${q.prompt}", 16f, bold = true, line = 1.5f)
                                }
                                val options = q.answers.choices.map { it + choiceUnit(q.name) }
                                ChoiceGrid(options, 2, 16f, 48.dp) { index, cell ->
                                    val choice = q.answers.choices[index]
                                    val selected = answers[i] == choice
                                    Row(cell.heightIn(min = 48.dp).selectable(selected, role = Role.RadioButton) {
                                        if (!pager.isScrollInProgress) {
                                            pick(i, choice)
                                            if (i == questions.lastIndex) action("submit")
                                            else scope.launch { pager.animateScrollToPage(i + 1) }
                                        }
                                    }.padding(vertical = 4.dp), verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        RadioButton(selected, onClick = null, colors = RadioButtonDefaults.colors(
                                            selectedColor = colors.actionText, unselectedColor = colors.secondary))
                                        AText(options[index], 16f)
                                    }
                                }
                                if (revealedPage == i) AText(q.answers.choices[q.answers.correctIndex], 16f, ink = colors.success)
                            }
                            if (inlineActions) ChoiceActions(buttons)
                        }
                    }
                    if (shownFormula != null) ChoiceFormulaSheet(shownFormula, dismissFormula)
                }
                if (!inlineActions) ChoiceActions(buttons)
            }
        }
    }
}

@Composable private fun ChoiceActions(buttons: List<Pair<String, () -> Unit>>) {
    val colors = practiceColors
    Column(Modifier.fillMaxWidth().background(colors.surface)) {
        HorizontalDivider(color = colors.line, thickness = Dp.Hairline)
        ChoiceGrid(buttons.map { it.first }, 4, 14f, 16.dp, Modifier.padding(horizontal = 12.dp, vertical = 8.dp)) { index, cell ->
            val (label, click) = buttons[index]
            AButton(label, cell.heightIn(min = 48.dp), fill = colors.surface, size = 14f, action = click)
        }
    }
}

/** Pick whole columns using the actual labels and system font size. Every item keeps its full width. */
@Composable private fun ChoiceGrid(
    labels: List<String>, maxColumns: Int, size: Float, reserved: Dp, modifier: Modifier = Modifier,
    item: @Composable (Int, Modifier) -> Unit,
) {
    val measurer = rememberTextMeasurer()
    val density = LocalDensity.current
    val minimum = remember(labels, size, measurer, density, reserved) {
        val textWidth = labels.maxOfOrNull { measurer.measure(it, style = TextStyle(fontSize = size.sp),
            softWrap = false).size.width } ?: 0
        with(density) { textWidth.toDp() } + reserved
    }
    BoxWithConstraints(modifier.fillMaxWidth()) {
        val gap = 8.dp
        val columns = when {
            maxColumns == 4 && maxWidth >= minimum * 4 + gap * 3 -> 4
            labels.size >= 2 && maxColumns >= 2 && maxWidth >= minimum * 2 + gap -> 2
            else -> 1
        }
        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
            for (start in labels.indices step columns) Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(gap)) {
                repeat(columns) { offset ->
                    if (start + offset < labels.size) item(start + offset, Modifier.weight(1f))
                    else Spacer(Modifier.weight(1f))
                }
            }
        }
    }
}

@Composable private fun ChoiceTable(rows: List<List<String>>) {
    val colors = practiceColors
    val measurer = rememberTextMeasurer()
    val density = LocalDensity.current
    val headings = rows.first()
    val splitHeadings = headings.map { it.replace("(", "\n(") }
    fun widthsFor(headers: List<String>): List<Dp> = headers.mapIndexed { col, header ->
        val style = TextStyle(fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
        val headerWidth = measurer.measure(header, style = style, softWrap = false).size.width
        val width = rows.drop(1).fold(headerWidth) { width, values ->
            maxOf(width, measurer.measure(values[col], style = style, softWrap = false).size.width)
        }
        with(density) { width.toDp() } + 16.dp
    }
    val natural = remember(rows, measurer, density) { widthsFor(headings) }
    val compact = remember(rows, measurer, density) { widthsFor(splitHeadings) }
    BoxWithConstraints(Modifier.fillMaxWidth()) {
        val split = natural.reduce(Dp::plus) > maxWidth
        val widths = if (split) compact else natural
        val extra = (maxWidth - widths.reduce(Dp::plus)).coerceAtLeast(0.dp) / widths.size
        Column(Modifier.horizontalScroll(rememberScrollState())) {
            rows.forEachIndexed { index, values ->
                Row(Modifier.background(if (index == 0) colors.fill else colors.surface), verticalAlignment = Alignment.CenterVertically) {
                    values.forEachIndexed { col, text ->
                        AText(if (index == 0 && split) splitHeadings[col] else text, 14f,
                            Modifier.width(widths[col] + extra).padding(horizontal = 8.dp, vertical = 6.dp),
                            bold = index == 0, center = true)
                    }
                }
            }
        }
    }
}

@Composable internal fun ChoiceResultView(record: JsonObject, detail: Boolean, store: PracticeStore, back: () -> Unit) {
    val colors = practiceColors
    val questions = remember(record) { record.records("list") }
    AnalysisPage(if (detail) "答题详情" else "行测小助手", back, store,
        shareText = if (detail) "星策 AstraPloy" else choiceResultShare(record.integer("time"), record.integer("correct"))) {
        LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)) {
            item {
                if (detail) Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    AText(record.string("date"), 14f, ink = colors.secondary)
                    AText("${record.string("tixing")}练习 (${record.string("nandu")}难度)", 17f, bold = true)
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        AText("答对：${record.integer("correct")}/${record.integer("allCount")}", 15f)
                        AText("用时：${record.integer("time")}秒", 15f)
                    }
                } else AText("${questions.firstOrNull()?.string("nandu").orEmpty()}共${record.integer("allCount")}题,答对${record.integer("correct")}题,总用时${record.integer("time")}秒", 18f, bold = true)
            }
            itemsIndexed(questions) { i, q ->
                val right = q.rightChoice().orEmpty()
                val chosen = q.string("chooseAnswer")
                val ok = (q["isCorrect"] as? JsonPrimitive)?.booleanOrNull ?: (chosen == right && "chooseAnswer" in q)
                val tint = if (ok) colors.success else colors.danger
                val units = choiceResultUnits(q.string("name"))
                Column(Modifier.fillMaxWidth().background(colors.surface, RoundedCornerShape(12.dp)).padding(12.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                        FlowRow(Modifier.weight(1f), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            AText("第${i + 1}题", 16f, bold = true)
                            if (detail) AText(if (ok) "正确" else "错误", 15f, ink = tint)
                            else AText("${q.string("name")} ${q.string("nandu")}", 15f, ink = colors.secondary)
                        }
                        ScratchButton(page = ScratchPage.CHOICE)
                    }
                    if (!detail) AText("本题用时${q.integer("time")}秒", 14f, ink = colors.secondary)
                    if (q.integer("tishow") == 1) AnalysisFormula(q.string("formulaLatex").ifEmpty { q.string("timu") }, 23f, startAligned = true)
                    else {
                        AText(q.string("timu"), 15f)
                        AText("问：${q.string("wenti")}", 15f)
                    }
                    val options = q.choices().map { it + if (detail) "" else units.option }
                    ChoiceGrid(options, if (detail) 1 else 2, 14f, 4.dp) { index, cell ->
                        AText(options[index], 14f, cell)
                    }
                    if (detail) {
                        fun letter(option: String) = q.choices().indexOf(option).takeIf { it >= 0 }?.let { ('A' + it).toString() }.orEmpty()
                        FlowRow(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                            AText("正确答案：${letter(right)}", 14f, ink = colors.secondary)
                            AText("你的选择：${letter(chosen)}", 14f, ink = colors.secondary)
                            AText("用时：${q.integer("time")}秒", 14f, ink = colors.secondary)
                        }
                    } else {
                        AText(if (ok) "回答正确√" else "回答错误×", 15f, ink = tint)
                        AText("你的选择 $chosen${units.chosen}", 15f)
                        AText("正确选项 $right${units.correct}", 15f)
                    }
                }
            }
        }
    }
}

internal data class ChoiceResultUnits(val option: String, val chosen: String, val correct: String)

internal fun choiceResultUnits(type: String): ChoiceResultUnits {
    // The result template has separate conditions for these three fields in v93.
    return when (type) {
        "两期比重差" -> ChoiceResultUnits("个百分点", "个百分点", "个百分点")
        "拉动增长" -> ChoiceResultUnits("个百分点", "个百分点", "%")
        "差值增长率" -> ChoiceResultUnits("%", "", "")
        "两期比重差逆向" -> ChoiceResultUnits("", "%", "%")
        else -> choiceUnit(type).let { ChoiceResultUnits(it, it, it) }
    }
}

internal fun choiceResultShare(seconds: Int, correct: Int) =
    "${seconds}秒答对${correct}题，快来试试吧！\nastraploy://practice?route=%2Fpages%2Fhome%2Fhome"

@Composable internal fun ChoiceTypeSheet(items:List<String>,selected:String,close:()->Unit,systemPicker:Boolean=false,choose:(String)->Unit) {
    ChoicePanel(if (systemPicker) "筛选题型" else "选择题型", items, items.indexOf(selected),
        close, reselect = { choose(selected) }) { index -> choose(items[index]) }
}

@Composable internal fun ChoiceHistoryView(records: List<JsonObject>, filter: String, store: PracticeStore, back: () -> Unit,
    choose: () -> Unit, clear: () -> Unit, open: (JsonObject) -> Unit) {
    val colors = practiceColors
    val shown = records.filter { filter == "全部" || it.string("tixing") == filter }
    AnalysisPage("星策", back, store) {
        LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)) {
            item {
                val actions = if (shown.isEmpty()) listOf(filter) else listOf(filter, "清除记录")
                ChoiceGrid(actions, 2, 14f, 16.dp) { i, cell ->
                    AButton(actions[i], cell.heightIn(min = 48.dp),
                        ink = if (i == 0) colors.text else colors.danger,
                        action = if (i == 0) choose else clear)
                }
            }
            item {
                val total = records.sumOf { it.integer("allCount") }
                val correct = records.sumOf { it.integer("correct") }
                val avg = if (total > 0) fixed(records.sumOf { it.integer("time") }.toDouble() / total, 1) else "NaN"
                AText(if (records.isEmpty()) "快去答题吧！" else "累计${total}题，答对${correct}题，平均每题用时${avg}秒", 16f)
            }
            item { ResultPie(shown.sumOf { it.integer("allCount") }, shown.sumOf { it.integer("correct") }) }
            itemsIndexed(shown) { i, item ->
                Column(Modifier.fillMaxWidth().background(colors.surface, RoundedCornerShape(12.dp)).padding(12.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    AText("${i + 1}. ${item.string("tixing")}练习", 16f, bold = true)
                    AText(item.string("date"), 14f, ink = colors.secondary)
                    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        FlowRow(Modifier.weight(1f), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            AText("答题情况：${item.integer("correct")}/${item.integer("allCount")}", 14f, ink = colors.secondary)
                            AText("${item.string("nandu")}难度", 14f, ink = colors.secondary)
                            AText("用时：${item.integer("time")}秒", 14f, ink = colors.secondary)
                        }
                        AButton("详情", Modifier.widthIn(min = 56.dp).heightIn(min = 48.dp), fill = colors.fill,
                            ink = colors.actionText, size = 14f) { open(item) }
                    }
                }
            }
        }
    }
}
