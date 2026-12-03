package astraploy

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.*
import astraploy.platform.rememberPracticeBackGate
import astraploy.ui.ChoicePanel
import astraploy.ui.PracticeModal
import astraploy.ui.PracticeTabs
import astraploy.ui.V93Page
import astraploy.ui.practiceColors

private val homeCards =
    listOf(
        Triple("基础计算练习", "训练最基本的加减乘除，打好数资基础", "arithmetic"),
        Triple("资料分析专项", "提供实际做题中常用公式的专项练习", "analysis"),
        Triple("思维能力训练", "在潜移默化中提升思维能力或反应能力", "thinking"),
        Triple("数字推理训练", "通过大量训练提高数字推理的敏感性", "reasoning"),
    )

private val versionNotes =
    listOf(
        "1. UI优化：增加极简风格/夜间模式（右下角圆形按钮），界面布局更适配平板和鸿蒙系统",
        "  ✅️ 基础计算训练",
        "  ✅️ 资料分析实战题",
        "  □ 思维能力训练（完成一半）",
        "  □ 资料分析填空题（完成一半）",
        "  □ 数字推理训练（待完成）",
        "2. 缓存优化：修复历史记录过多导致不再增加新记录的问题（没有开通云服务，数据都是存在本地），旧记录会被清理",
        "3. 内容优化：基础训练增加\"自定义\"题型，增加乱序键盘模式；资料分析分数类题目转为使用公式渲染",
    )

private val analysisModes = listOf(
    Triple("填空题", "根据公式填入答案", "fill"),
    Triple("实战题", "根据题目选择答案", "choice"),
)
private val homeStyles = listOf("default", "minimal", "night")
private val styleLabels = listOf("默认风格", "极简风格", "夜间模式")

@Composable
internal fun HomeScreen(style: String, setStyle: (String) -> Unit, navigate: (String) -> Unit) {
    val colors = practiceColors
    val minimal = style == "minimal"
    var expanded by rememberSaveable { mutableStateOf(false) }
    var popup by rememberSaveable { mutableStateOf("") }
    val registerBack = rememberPracticeBackGate()
    val dismiss = { popup = ""; registerBack(null) }
    fun open(target: String) {
        // Back can arrive before recomposition after a tap, including from a hardware key.
        registerBack(dismiss)
        popup = target
    }
    DisposableEffect(popup, registerBack) {
        registerBack(if (popup.isEmpty()) null else dismiss)
        onDispose { registerBack(null) }
    }
    V93Page(
        title = if (minimal) "" else "星策", back = {},
        headerColor = colors.surface, ink = colors.text,
        background = if (minimal) colors.surface else colors.canvas, showBack = false,
    ) {
        Column(Modifier.fillMaxSize(), horizontalAlignment = Alignment.CenterHorizontally) {
            Column(
                Modifier.weight(1f).widthIn(max = 720.dp).fillMaxWidth()
                    .verticalScroll(rememberScrollState())
                    .padding(horizontal = if (minimal) 0.dp else 16.dp, vertical = if (minimal) 0.dp else 16.dp),
            ) {
                Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(if (minimal) 0.dp else 12.dp))
                    .background(colors.surface)) {
                    homeCards.forEachIndexed { index, (name, tip, route) ->
                        val expandable = route == "analysis"
                        HomeRow(
                            title = name, subtitle = if (minimal) "" else tip,
                            expanded = if (expandable) expanded else null,
                            onClick = { if (expandable) expanded = !expanded else navigate(route) },
                        )
                        if (expandable && expanded) {
                            Column(Modifier.fillMaxWidth().background(if (minimal) colors.surface else colors.fill)) {
                                analysisModes.forEachIndexed { childIndex, (label, desc, dest) ->
                                    if (childIndex > 0) HomeDivider(32.dp)
                                    HomeRow(label, if (minimal) "" else desc, nested = true) { navigate(dest) }
                                }
                            }
                        }
                        if (index < homeCards.lastIndex) HomeDivider(16.dp)
                    }
                }
            }
            HomeFooter({ open("version") }, { open("style") })
            PracticeTabs(false, {}, { navigate("focus") })
        }
    }
    when (popup) {
        "style" -> ChoicePanel("选择界面风格", styleLabels, homeStyles.indexOf(style), dismiss,
            reselect = { setStyle(style); dismiss() }) { index ->
            setStyle(homeStyles[index])
            dismiss()
        }
        "version" -> HomeVersion(dismiss)
    }
}

@Composable
private fun HomeDivider(indent: Dp) {
    HorizontalDivider(Modifier.padding(start = indent), thickness = Dp.Hairline, color = practiceColors.line)
}

@Composable
private fun HomeRow(
    title: String, subtitle: String, expanded: Boolean? = null, nested: Boolean = false, onClick: () -> Unit,
) {
    val colors = practiceColors
    Row(
        Modifier.fillMaxWidth().heightIn(min = if (nested || subtitle.isEmpty()) 52.dp else 72.dp)
            .clickable(role = Role.Button, onClick = onClick)
            .then(if (expanded == null) Modifier else Modifier.semantics {
                stateDescription = if (expanded) "已展开" else "已收起"
            })
            .padding(start = if (nested) 32.dp else 16.dp, end = 16.dp, top = 12.dp, bottom = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
            Text(title, color = colors.text, fontSize = if (nested) 15.sp else 17.sp,
                lineHeight = if (nested) 21.sp else 24.sp, fontWeight = if (nested) FontWeight.Normal else FontWeight.Medium)
            if (subtitle.isNotEmpty()) Text(subtitle, color = colors.secondary, fontSize = 13.sp, lineHeight = 19.sp)
        }
        Spacer(Modifier.width(12.dp))
        HomeArrow(expanded, colors.muted)
    }
}

@Composable
private fun HomeArrow(expanded: Boolean?, ink: Color) {
    Canvas(Modifier.size(14.dp)) {
        val points = when (expanded) {
            true -> listOf(Offset(.20f,.65f), Offset(.50f,.35f), Offset(.80f,.65f))
            false -> listOf(Offset(.20f,.35f), Offset(.50f,.65f), Offset(.80f,.35f))
            null -> listOf(Offset(.36f,.18f), Offset(.68f,.50f), Offset(.36f,.82f))
        }.map { Offset(it.x * size.width, it.y * size.height) }
        drawLine(ink, points[0], points[1], 1.8.dp.toPx(), StrokeCap.Round)
        drawLine(ink, points[1], points[2], 1.8.dp.toPx(), StrokeCap.Round)
    }
}

@Composable
private fun HomeFooter(version: () -> Unit, changeStyle: () -> Unit) {
    val colors = practiceColors
    val fontScale = LocalDensity.current.fontScale
    BoxWithConstraints(Modifier.widthIn(max = 720.dp).fillMaxWidth().padding(horizontal = 16.dp)) {
        val stacked = maxWidth < 220.dp * fontScale
        Row(
            Modifier.fillMaxWidth().padding(vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Column(Modifier.weight(1f)) {
                Row(
                    Modifier.heightIn(min = 48.dp).clip(RoundedCornerShape(8.dp))
                        .clickable(role = Role.Button, onClick = version).padding(horizontal = 8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text("V1.0.9更新", color = colors.actionText, fontSize = 14.sp, lineHeight = 20.sp,
                        fontWeight = FontWeight.Medium)
                }
                if (stacked) Text("By网友红领巾", Modifier.padding(start = 8.dp),
                    color = colors.secondary, fontSize = 12.sp, lineHeight = 17.sp)
            }
            if (!stacked) Text("By网友红领巾", color = colors.secondary, fontSize = 12.sp, lineHeight = 17.sp)
            Box(
                Modifier.size(48.dp).clip(CircleShape).clickable(role = Role.Button, onClick = changeStyle)
                    .semantics { contentDescription = "选择界面风格" },
                contentAlignment = Alignment.Center,
            ) {
                Canvas(Modifier.size(32.dp).background(colors.fill, CircleShape).padding(7.dp)) {
                    drawCircle(colors.text, radius = size.minDimension*.43f, style = Stroke(1.6.dp.toPx()))
                    val radius = size.minDimension*.43f
                    drawArc(colors.text, 90f, 180f, useCenter = true,
                        topLeft = Offset(center.x-radius,center.y-radius), size = androidx.compose.ui.geometry.Size(radius*2,radius*2))
                }
            }
        }
    }
}

@Composable
private fun HomeVersion(dismiss: () -> Unit) {
    PracticeModal("版本 1.0.9", dismiss, dismissOutside = true) { initialFocus ->
        val colors = practiceColors
        BoxWithConstraints(Modifier.fillMaxWidth()) {
            val compact = maxHeight < 180.dp * LocalDensity.current.fontScale
            val scroll = rememberScrollState()
            Column(
                Modifier.fillMaxWidth().then(if (compact) Modifier.verticalScroll(scroll) else Modifier).padding(20.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Text("版本 1.0.9", Modifier.semantics { heading() }, color = colors.text,
                    fontSize = 18.sp, lineHeight = 25.sp, fontWeight = FontWeight.SemiBold)
                Column(
                    if (compact) Modifier.fillMaxWidth()
                    else Modifier.weight(1f, fill = false).fillMaxWidth().verticalScroll(scroll),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    versionNotes.forEach { line ->
                        Text(line, color = colors.text, fontSize = 15.sp, lineHeight = 22.sp)
                    }
                }
                Box(Modifier.align(Alignment.End).heightIn(min = 48.dp).clip(RoundedCornerShape(8.dp))
                    .background(colors.action).focusRequester(initialFocus)
                    .clickable(role = Role.Button, onClick = dismiss).padding(horizontal = 20.dp, vertical = 10.dp),
                    contentAlignment = Alignment.Center) {
                    Text("关闭", color = colors.onAction, fontSize = 15.sp, lineHeight = 21.sp,
                        fontWeight = FontWeight.Medium)
                }
            }
        }
    }
}
