package astraploy.analysis

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import astraploy.platform.PracticeStore
import astraploy.ui.MenuItem
import astraploy.ui.V93Page
import astraploy.ui.practiceColors

private val menuShape = RoundedCornerShape(10.dp)
private val amountOptions = listOf("5题", "10题", "15题", "20题", "25题", "自定义")
private val displayOptions = listOf("生成文字图表", "直接显示公式")
private val fillGroups = listOf(
    "综合" to listOf("一表通算"),
    "增长相关" to listOf("估算前期量", "估算增长量", "百化分计算", "增量比大小", "基期比大小", "年均增长率"),
    "比重相关" to listOf("分数计算（分子＜分母）", "分数计算（分子＞分母）", "基期比重", "分数比大小", "年平均量"),
    "记录查看" to listOf("练习历史"),
)

@Composable
private fun MenuColumn(modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) {
    Column(
        modifier.widthIn(max = 640.dp).fillMaxWidth().verticalScroll(rememberScrollState()).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp), content = content,
    )
}

@Composable
internal fun AnalysisMenu(back: () -> Unit, fill: () -> Unit, choice: () -> Unit) {
    V93Page("资料分析专项", back) {
        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.TopCenter) {
            MenuColumn {
                MenuItem("填空题", "根据公式填入答案", fill)
                MenuItem("实战题", "根据题目选择答案", choice)
            }
        }
    }
}

@Composable
internal fun ChoiceSetup(
    store: PracticeStore, back: () -> Unit, type: String, difficulty: String,
    count: Int, formulaMode: Boolean, onClick: (String) -> Unit,
) {
    AnalysisPage("星策", back, store, shareText = "快来使用行测小助手助你一臂之力") {
        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.TopCenter) {
            MenuColumn {
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    MenuHeading("选择题型")
                    MenuItem("当前题型：$type") { onClick("选择题型") }
                }
                ChoiceGroup("选择难度", difficulties, difficulty, 3, onClick)
                ChoiceGroup("选择题量", amountOptions,
                    if ("${count}题" in amountOptions) "${count}题" else "自定义", 3, onClick)
                ChoiceGroup("题目呈现方式", displayOptions, displayOptions[if (formulaMode) 1 else 0], 2, onClick)
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    val colors = practiceColors
                    AButton("开始答题", Modifier.fillMaxWidth().heightIn(min = 48.dp),
                        fill = colors.action, ink = colors.onAction, border = colors.action, onRelease = true) { onClick("开始答题") }
                    AButton("练习历史", Modifier.fillMaxWidth().heightIn(min = 48.dp)) { onClick("练习历史") }
                }
            }
        }
    }
}

@Composable
private fun MenuHeading(title: String) {
    Text(title, Modifier.semantics { heading() }.padding(horizontal = 16.dp),
        style = MaterialTheme.typography.titleMedium, color = practiceColors.text)
}

@Composable
private fun ChoiceGroup(title: String, options: List<String>, selected: String, maxColumns: Int, choose: (String) -> Unit) {
    val colors = practiceColors
    val style = MaterialTheme.typography.labelLarge
    val measurer = rememberTextMeasurer()
    val density = LocalDensity.current
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        MenuHeading(title)
        BoxWithConstraints(Modifier.fillMaxWidth()) {
            val gap = 8.dp
            val longest = options.maxOf { measurer.measure(it, style, softWrap = false).size.width }
            val cellWidth = maxOf(48.dp, with(density) { longest.toDp() } + 20.dp)
            val columns = ((maxWidth + gap) / (cellWidth + gap)).toInt().coerceIn(1, maxColumns)
            Column(Modifier.selectableGroup(), verticalArrangement = Arrangement.spacedBy(gap)) {
                options.chunked(columns).forEach { row ->
                    Row(Modifier.fillMaxWidth().height(IntrinsicSize.Min), horizontalArrangement = Arrangement.spacedBy(gap)) {
                        row.forEach { label ->
                            val active = selected == label
                            Box(Modifier.weight(1f).fillMaxHeight().heightIn(min = 48.dp).clip(menuShape)
                                .background(if (active) colors.actionSoft else colors.surface)
                                .selectable(active, role = Role.RadioButton) { choose(label) }
                                .padding(horizontal = 10.dp, vertical = 8.dp), contentAlignment = Alignment.Center) {
                                Text(label, style = style, color = if (active) colors.actionText else colors.text,
                                    textAlign = TextAlign.Center)
                            }
                        }
                        repeat(columns - row.size) { Spacer(Modifier.weight(1f)) }
                    }
                }
            }
        }
    }
}

@Composable
internal fun FillSetup(store: PracticeStore, back: () -> Unit, checked: (String) -> Boolean,
    toggle: (String) -> Unit, help: (String) -> Unit, practice: (String) -> Unit) {
    val minimal = store.get("home_style")?.trim('"') == "minimal"
    AnalysisPage("资料分析填空题", back, store) {
        Column(Modifier.fillMaxSize(), horizontalAlignment = Alignment.CenterHorizontally) {
            MenuColumn(Modifier.weight(1f)) {
                Column(Modifier.fillMaxWidth().clip(menuShape).background(practiceColors.surface)) {
                    FillSetting("键盘布局", "isReversedKeyboard", checked, toggle, help)
                    HorizontalDivider(Modifier.padding(horizontal = 16.dp), color = practiceColors.line)
                    FillSetting("触控笔模式", "isPenMode", checked, toggle, help)
                    if (minimal) {
                        HorizontalDivider(Modifier.padding(horizontal = 16.dp), color = practiceColors.line)
                        FillSetting("快速反馈", "isQuickFeedback", checked, toggle, help)
                    }
                }
                fillGroups.forEach { (title, options) ->
                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        MenuHeading(title)
                        for (option in options) MenuItem(option) { practice(option) }
                    }
                }
            }
            if (!minimal) {
                HorizontalDivider(Modifier.widthIn(max = 640.dp), color = practiceColors.line)
                Box(Modifier.widthIn(max = 640.dp).fillMaxWidth().background(practiceColors.surface)
                    .padding(horizontal = 16.dp)) {
                    FillSetting("快速反馈", "isQuickFeedback", checked, toggle, help)
                }
            }
        }
    }
}

@Composable
private fun FillSetting(label: String, key: String, checked: (String) -> Boolean,
    toggle: (String) -> Unit, help: (String) -> Unit) {
    val colors = practiceColors
    val active = checked(key)
    val state = if (key == "isReversedKeyboard") (if (active) "倒序" else "正序") else (if (active) "开启" else "关闭")
    Row(Modifier.fillMaxWidth().padding(start = 16.dp, end = 4.dp), verticalAlignment = Alignment.CenterVertically) {
        Row(Modifier.weight(1f).heightIn(min = 52.dp).toggleable(active, role = Role.Switch) { toggle(key) }
            .semantics { stateDescription = state }.padding(vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Column(Modifier.weight(1f)) {
                Text(label, style = MaterialTheme.typography.bodyLarge, color = colors.text)
                Text(state, style = MaterialTheme.typography.bodySmall, color = colors.secondary)
            }
            Switch(checked = active, onCheckedChange = null)
        }
        Box(Modifier.size(48.dp).clickable(role = Role.Button) { help(key) }
            .semantics { contentDescription = "${label}说明" }, contentAlignment = Alignment.Center) {
            Text("ⓘ", modifier = Modifier.clearAndSetSemantics {}, color = colors.secondary,
                style = MaterialTheme.typography.titleMedium)
        }
    }
}
