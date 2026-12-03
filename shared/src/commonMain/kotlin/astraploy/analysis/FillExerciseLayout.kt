package astraploy.analysis

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.relocation.BringIntoViewRequester
import androidx.compose.foundation.relocation.bringIntoViewRequester
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.unit.*
import astraploy.platform.PracticeStore
import astraploy.ui.practiceColors
import kotlinx.coroutines.launch
import kotlin.math.ceil

@Composable
internal fun FillExerciseLayout(
    question: FillQuestion, number: Int, elapsed: Int, input: String, keyboard: List<Int>,
    quick: Boolean, store: PracticeStore, back: () -> Unit, keysOnRelease: Boolean,
    scratchOnRelease: Boolean, press: (String) -> Unit,
) {
    val type = question.type
    val colors = practiceColors
    val keypad = remember { BringIntoViewRequester() }
    val scope = rememberCoroutineScope()
    val fractionCondition = when (type) {
        FillType.SMALL_FRACTION -> "分子＜分母"
        FillType.LARGE_FRACTION -> "分子＞分母"
        else -> null
    }
    val title = when {
        fractionCondition != null -> "分数计算"
        type.isComparison || type.subtype != null -> type.historyTitle
        else -> "星策"
    }
    AnalysisPage(title, back, store) {
        BoxWithConstraints(Modifier.fillMaxSize(), contentAlignment = Alignment.TopCenter) {
            val wide = maxWidth >= 600.dp && maxWidth > maxHeight * 1.24f
            val keyHeight = maxOf(48.dp, with(LocalDensity.current) { 27.sp.toDp() } + 4.dp)
            val keyRows = if (type.isComparison) 2 else 5
            val dockHeight = 24.dp + keyHeight * keyRows + 6.dp * (keyRows - 1)
            val pad: @Composable () -> Unit = {
                Column(Modifier.fillMaxWidth().background(colors.surface).padding(12.dp)
                    .bringIntoViewRequester(keypad), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    FillKeyboard(type, number, input, keyboard, quick, keysOnRelease, press)
                }
            }
            val questionBody: @Composable () -> Unit = {
                Column(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 8.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp),
                        verticalAlignment = Alignment.CenterVertically) {
                        Text("$number/${type.total}", Modifier.weight(1f), color = colors.secondary,
                            style = MaterialTheme.typography.bodyMedium)
                        Text(clock(elapsed), color = colors.secondary, style = MaterialTheme.typography.bodyMedium)
                        ScratchButton(page = if (type.isComparison || type.subtype != null) ScratchPage.FRACTION else ScratchPage.BASIC,
                            onRelease = scratchOnRelease)
                    }
                    Column(Modifier.fillMaxWidth().background(colors.surface, RoundedCornerShape(12.dp)).padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        if (fractionCondition != null) Text(fractionCondition, color = colors.secondary,
                            style = MaterialTheme.typography.labelLarge)
                        FillPrompt(question, input)
                        if (!type.isComparison) FillAnswer(question, input, wide) {
                            scope.launch { keypad.bringIntoView() }
                        }
                    }
                    FillHints(type)
                    if (type == FillType.TO_PERCENT || type == FillType.TO_FRACTION) {
                        AButton("反向练习", Modifier.fillMaxWidth().heightIn(min = 48.dp)) { press("switch") }
                    }
                }
            }
            when {
                wide -> Row(Modifier.widthIn(max = 1080.dp).fillMaxWidth()) {
                    Column(Modifier.weight(1f).verticalScroll(rememberScrollState())) { questionBody() }
                    Column(Modifier.weight(1f).verticalScroll(rememberScrollState())) { pad() }
                }
                // On short displays let the whole page scroll, so neither the question nor
                // the last keypad row can be squeezed out by a fixed-height dock.
                maxHeight < dockHeight + 158.dp ->
                    Column(Modifier.widthIn(max = 600.dp).fillMaxSize().verticalScroll(rememberScrollState())) {
                        questionBody()
                        pad()
                    }
                else -> Column(Modifier.widthIn(max = 600.dp).fillMaxSize()) {
                    Column(Modifier.weight(1f).verticalScroll(rememberScrollState())) { questionBody() }
                    HorizontalDivider(color = colors.line)
                    pad()
                }
            }
        }
    }
}

@Composable
private fun FillPrompt(q: FillQuestion, input: String) {
    val v = q.values
    when (q.type) {
        FillType.YEAR_RATE, FillType.AVG -> {
            FillVolumeChart(q)
            Text(q.formula, color = practiceColors.text, style = MaterialTheme.typography.titleMedium)
        }
        FillType.INCREASE -> Text(q.formula, style = MaterialTheme.typography.titleMedium)
        else -> {
            val formula = when (q.type) {
                FillType.TO_PERCENT -> "\\frac{${decimal(v[0])}}{${decimal(v[1])}} ≈ ${input.ifEmpty { "?" }}%"
                FillType.TO_FRACTION -> "${decimal(v[1])}% ≈ \\frac{1}{${input.ifEmpty { "?" }}}"
                FillType.SMALL_FRACTION, FillType.LARGE_FRACTION, FillType.PAST_SHARE -> q.formula + " ≈"
                else -> if (q.type.isComparison) q.formula.replace("  ?  ", "   $input   ") else q.formula
            }
            AnalysisFormula(formula, 23f, startAligned = true)
        }
    }
    val detail = when (q.type) {
        FillType.BASE -> "现期：${decimal(v[0])}，增长率：${fixed(v[2],1)}%"
        FillType.PAST_SHARE -> "A：${decimal(v[0])}，${fixed((v[3]-1)*100,1)}%　B：${decimal(v[1])}，${fixed((v[2]-1)*100,1)}%"
        else -> null
    }
    if (detail != null) Text(detail, color = practiceColors.secondary, style = MaterialTheme.typography.bodyMedium)
}

@Composable
private fun FillAnswer(q: FillQuestion, input: String, sideKeyboard: Boolean, showKeys: () -> Unit) {
    val colors = practiceColors
    val shape = RoundedCornerShape(8.dp)
    val label = when (q.type) {
        FillType.TO_FRACTION -> "分母"
        FillType.INCREASE -> "求增长量"
        else -> "答案"
    }
    val suffix = when (q.type) {
        FillType.TO_PERCENT, FillType.YEAR_RATE -> "%"
        FillType.AVG -> "万"
        else -> ""
    }
    val negative = q.type == FillType.INCREASE && q.values[2] < 0
    Text(label, style = MaterialTheme.typography.labelLarge, color = colors.secondary)
    Row(Modifier.fillMaxWidth().heightIn(min = 48.dp).background(colors.fill, shape)
        .border(1.dp, colors.line, shape).clickable(role = Role.Button, onClickLabel = "使用答题键盘", onClick = showKeys)
        .padding(horizontal = 12.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
        if (negative) Text("−", Modifier.padding(end = 4.dp))
        if (input.isEmpty()) Text(if (sideKeyboard) "用右侧按键作答" else "用下方按键作答", Modifier.weight(1f), color = colors.secondary,
            style = MaterialTheme.typography.bodyMedium)
        else {
            val scroll = rememberScrollState()
            LaunchedEffect(input, scroll.maxValue) { scroll.scrollTo(scroll.maxValue) }
            Text(input, Modifier.weight(1f).horizontalScroll(scroll), color = colors.text,
                style = MaterialTheme.typography.titleLarge, softWrap = false)
        }
        if (suffix.isNotEmpty()) Text(suffix, Modifier.padding(start = 8.dp), color = colors.secondary)
    }
}

@Composable
private fun FillHints(type: FillType) {
    if (type.isComparison) return
    val hint = when (type) {
        FillType.SMALL_FRACTION, FillType.LARGE_FRACTION -> "建议写到小数点后2~3位"
        FillType.TO_PERCENT -> "写到小数点后一位即可"
        FillType.INCREASE -> "需要负号时会自动生成"
        else -> null
    }
    val tolerance = when (type) {
        FillType.AVG -> "±1%"
        FillType.TO_FRACTION, FillType.TO_PERCENT, FillType.SMALL_FRACTION, FillType.LARGE_FRACTION -> "±2%"
        FillType.YEAR_RATE -> "±3% (不往前推）"
        else -> "±3%"
    }
    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
        if (hint != null) Text(hint, style = MaterialTheme.typography.bodySmall, color = practiceColors.secondary)
        Text("允许误差范围：$tolerance", style = MaterialTheme.typography.bodySmall, color = practiceColors.secondary)
    }
}

@Composable
private fun FillKeyboard(type: FillType, number: Int, input: String, keys: List<Int>, quick: Boolean,
    onRelease: Boolean, press: (String) -> Unit) {
    val colors = practiceColors
    val enter = if (type.subtype != null || number == type.total) "提交" else "确定"
    val rows = if (type.isComparison) listOf(listOf("dayu","xiaoyu"),
        if (quick) listOf("reback") else listOf("reback","enter")) else numericKeyRows
    for (row in rows) Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        for (key in row) {
            val selected = key == "dayu" && input == ">" || key == "xiaoyu" && input == "<"
            val label = when (key) {
                "reback" -> "重开"
                "clear" -> "清空"
                "delete" -> "退格"
                "enter" -> enter
                "dayu" -> "＞ 大于"
                "xiaoyu" -> "＜ 小于"
                "." -> "·"
                "0" -> key
                else -> keys[key.toInt()-1].toString()
            }
            val actionKey = key == "enter"
            val modifier = Modifier.weight(1f).heightIn(min = 48.dp).then(
                if (key == "dayu" || key == "xiaoyu") Modifier.semantics { this.selected = selected } else Modifier)
            AButton(if (selected) "✓ $label" else label, modifier,
                fill = when { actionKey -> colors.action; selected -> colors.actionSoft; else -> colors.fill },
                ink = when { actionKey -> colors.onAction; selected -> colors.actionText; else -> colors.text },
                size = if (key.length == 1) 19f else 15f, onRelease = onRelease) { press(key) }
        }
    }
}

private val numericKeyRows = listOf(listOf("reback","clear","delete"), listOf("1","2","3"),
    listOf("4","5","6"), listOf("7","8","9"), listOf(".","0","enter"))

@Composable
private fun FillVolumeChart(question: FillQuestion) {
    val values = question.values
    val max = values.max()
    val step = when { max >= 1000 -> 100.0; max >= 100 -> 10.0; max >= 10 -> 5.0; else -> 1.0 }
    val top = ceil(max / step) * step
    val tickLabels = (0..5).map { decimal(top * it / 5) + "万" }
    val barLabels = values.map { (if (question.type == FillType.YEAR_RATE) fixed(it, 2) else decimal(it)) + "万" }
    val style = MaterialTheme.typography.bodySmall
    val density = LocalDensity.current
    val measurer = rememberTextMeasurer()
    fun width(labels: List<String>) = with(density) { labels.maxOf { measurer.measure(it, style).size.width }.toDp() }
    val axis = width(tickLabels) + 6.dp
    val column = width(barLabels + "2012") + 8.dp
    val line = with(density) { style.lineHeight.toDp() }
    val plot = maxOf(116.dp, line * 6)
    val colors = practiceColors
    BoxWithConstraints(Modifier.fillMaxWidth()) {
        val full = maxOf(maxWidth, axis + column * values.size)
        Box(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState())) {
            Column(Modifier.width(full)) {
                Box(Modifier.fillMaxWidth().height(plot + line * 2)) {
                    for (i in 0..5) {
                        val y = line + plot * (1f - i / 5f)
                        Text(tickLabels[i], Modifier.offset(y = y - line / 2), style = style, color = colors.secondary)
                        HorizontalDivider(Modifier.padding(start = axis).offset(y = y), color = colors.line)
                    }
                    Row(Modifier.fillMaxWidth().padding(start = axis).align(Alignment.BottomStart)) {
                        values.forEachIndexed { i, value ->
                            val height = plot * (value / top).toFloat()
                            Column(Modifier.weight(1f), horizontalAlignment = Alignment.CenterHorizontally) {
                                Box(Modifier.fillMaxWidth().height(plot + line), contentAlignment = Alignment.BottomCenter) {
                                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                        Text(barLabels[i], style = style, color = colors.text, softWrap = false)
                                        Spacer(Modifier.width(16.dp).height(height).background(colors.actionText))
                                    }
                                }
                                Text((2012 + i).toString(), style = style, color = colors.secondary, softWrap = false)
                            }
                        }
                    }
                }
                Text("成交量", Modifier.padding(start = axis, top = 4.dp), style = style, color = colors.secondary)
            }
        }
    }
}
