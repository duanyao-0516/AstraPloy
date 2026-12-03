package astraploy.analysis

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.material3.*
import androidx.compose.ui.text.TextStyle

private sealed interface MathPart {
    data class Literal(val value: String) : MathPart
    data class Fraction(val top: List<MathPart>, val bottom: List<MathPart>) : MathPart
    data class Root(val degree: String, val radicand: List<MathPart>) : MathPart
}

private class FormulaParser(private val text: String) {
    private var offset = 0
    fun read(group: Boolean = false): List<MathPart> = buildList {
        val plain = StringBuilder()
        fun flush() { if (plain.isNotEmpty()) { add(MathPart.Literal(plain.toString())); plain.clear() } }
        while (offset < text.length) {
            when {
                group && text[offset] == '}' -> { offset++; break }
                text.startsWith("\\frac{", offset) -> {
                    flush(); offset += 6
                    val top = read(true)
                    if (text.getOrNull(offset) == '{') offset++
                    add(MathPart.Fraction(top, read(true)))
                }
                text.startsWith("\\sqrt[", offset) -> {
                    flush(); offset += 6
                    val end = text.indexOf(']', offset)
                    if (end < 0) { plain.append("√"); continue }
                    val degree = text.substring(offset, end)
                    offset = end + 1
                    if (text.getOrNull(offset) == '{') offset++
                    add(MathPart.Root(degree, read(true)))
                }
                text.startsWith("\\times",offset) -> { plain.append(" × "); offset += 6 }
                text.startsWith("\\left",offset) -> offset += 5
                text.startsWith("\\right",offset) -> offset += 6
                text.startsWith("\\%",offset) -> { plain.append('%'); offset += 2 }
                else -> plain.append(text[offset++])
            }
        }
        flush()
    }
}
@Composable internal fun AnalysisFormula(text: String, size: Float = 20f, startAligned: Boolean = false) {
    Box(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), contentAlignment = if (startAligned) Alignment.CenterStart else Alignment.Center) {
        ProvideTextStyle(TextStyle(fontFamily=FontFamily.Serif,fontSize=size.sp,lineHeight=(size*1.03f).sp)) {
            FormulaParts(remember(text) { FormulaParser(text).read() })
        }
    }
}
@Composable private fun FormulaParts(parts: List<MathPart>) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        parts.forEach { part ->
            when (part) {
                is MathPart.Literal -> Text(part.value, softWrap = false)
                is MathPart.Fraction -> Column(Modifier.padding(horizontal = 3.dp).width(IntrinsicSize.Max), horizontalAlignment = Alignment.CenterHorizontally) {
                    FormulaParts(part.top); HorizontalDivider(color=LocalContentColor.current); FormulaParts(part.bottom)
                }
                is MathPart.Root -> {
                    Text(part.degree + "√"); Column(Modifier.width(IntrinsicSize.Max)) { HorizontalDivider(); FormulaParts(part.radicand) }
                }
            }
        }
    }
}
