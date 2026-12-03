package astraploy.analysis

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import astraploy.platform.PracticeStore
import astraploy.ui.practiceColors
import kotlinx.serialization.json.JsonObject

@Composable
internal fun FillResultView(type: FillType, seconds: Int, records: List<JsonObject>, store: PracticeStore,
    back: () -> Unit, restart: () -> Unit) {
    val specialized = type.isComparison || type.subtype != null
    val minimal = specialized && store.get("home_style")?.trim('"') == "minimal"
    val penMode = store.get("isPenMode") == "true"
    val colors = practiceColors
    AnalysisPage(if (specialized) type.title else "星策", back, if (specialized) store else null) {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    if (specialized || type == FillType.AVG) {
                        AText("练习完成", 21f, ink = colors.text, bold = true)
                        AText("用时：" + clock(seconds), 15f, ink = colors.secondary)
                    } else AText("本次练习用时" + clock(seconds), 17f, ink = colors.text, bold = true)
                }
                ScratchButton(page = if (specialized) ScratchPage.FRACTION else ScratchPage.BASIC,
                    onRelease = (specialized || type == FillType.YEAR_RATE) && !penMode)
            }
            records.forEachIndexed { i, q ->
                val verdictColor = if (q.integer("p") == 1) colors.success else colors.danger
                Column(Modifier.fillMaxWidth().background(colors.surface, RoundedCornerShape(8.dp)).padding(12.dp),
                    verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    val a = q.string("a")
                    val b = q.string("b")
                    val d = q.string("d")
                    val f = q.string("f")
                    val title = when {
                        type.isComparison -> "$a/$b " + q.string("c1") + " " + q.string("a1") + "/" + q.string("b1")
                        type == FillType.PAST_SHARE -> "$a/$b × " + q.string("r") + "/" + q.string("s")
                        specialized -> "$a÷$b"
                        type == FillType.YEAR_RATE -> "基期：$a"
                        type == FillType.INCREASE -> "现期：$a"
                        type == FillType.AVG -> "2012年：${a}万"
                        type == FillType.TO_FRACTION -> "$b%"
                        else -> "$a/$f$b"
                    }
                    AText("${i + 1}. $title", 16f, ink = colors.text, bold = true)
                    when {
                        specialized -> {
                            if (!type.isComparison) AText((if (minimal) "答案：" else "正确答案：") + d, 15f, ink = colors.success)
                            AText((if (minimal) "回答：" else "你的回答：") + q.string("c"), 15f, ink = colors.text)
                            AText("结果：" + q.string("e"), 15f, ink = verdictColor)
                        }
                        type == FillType.AVG -> {
                            listOf("b", "c", "d", "e").forEachIndexed { year, key ->
                                AText("${2013 + year}年：" + q.string(key) + "万", 15f, ink = colors.text)
                            }
                            val answered = q.truthy("f")
                            AText("你的答案：" + if (answered) f + q.string("h") else "未作答", 15f,
                                ink = if (answered) verdictColor else colors.text)
                            AText("正确答案：" + q.string("g"), 15f, ink = colors.text)
                        }
                        else -> {
                            when (type) {
                                FillType.YEAR_RATE -> {
                                    AText("末期：$b", 15f, ink = colors.text)
                                    AText("年数：$f", 15f, ink = colors.text)
                                    AText("年均增速：$d%", 15f, ink = colors.text)
                                }
                                FillType.INCREASE -> {
                                    AText("增长率：$f$b%", 15f, ink = colors.text)
                                    AText("正确增量：$d", 15f, ink = colors.text)
                                }
                                FillType.TO_PERCENT -> AText("正确答案：$d%", 15f, ink = colors.text)
                                else -> AText("正确答案：$d", 15f, ink = colors.text)
                            }
                            val raw = q.string("c")
                            val actual = when {
                                !q.truthy("c") || raw == "NaN" -> "未作答"
                                type == FillType.TO_PERCENT -> "$raw%"
                                type == FillType.TO_FRACTION -> "1/$raw"
                                else -> raw
                            }
                            AText("你的答案：" + actual + q.string("e"), 15f, ink = verdictColor)
                        }
                    }
                }
            }
            val primary = when { specialized -> "重新练习"; type == FillType.AVG -> "重新开始"; else -> "重来" }
            val onRelease = when { specialized -> !penMode; type == FillType.AVG -> false; else -> type != FillType.YEAR_RATE || !penMode }
            val actions = if (specialized) listOf("返回" to back, primary to restart) else listOf(primary to restart, "返回" to back)
            BoxWithConstraints(Modifier.fillMaxWidth()) {
                @Composable fun Action(label: String, action: () -> Unit, modifier: Modifier) {
                    val main = label == primary
                    AButton(label, modifier.heightIn(min = 48.dp),
                        fill = if (main) colors.action else colors.fill,
                        ink = if (main) colors.onAction else colors.text,
                        border = Color.Transparent, onRelease = onRelease, action = action)
                }
                if (maxWidth / LocalDensity.current.fontScale < 180.dp) {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        actions.forEach { (label, action) -> Action(label, action, Modifier.fillMaxWidth()) }
                    }
                } else Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    actions.forEach { (label, action) -> Action(label, action, Modifier.weight(1f)) }
                }
            }
        }
    }
}
