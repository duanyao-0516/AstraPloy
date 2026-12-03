package astraploy.thinking

import astraploy.ui.practiceColors

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.selection.selectable
import androidx.compose.ui.semantics.Role
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.LineHeightStyle
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import astraploy.platform.PracticeStore
import astraploy.ui.PracticeToast
import kotlinx.coroutines.delay
import kotlinx.serialization.json.*

private data class GameLevel(
    val id: Int,
    val name: String,
    val detail: String = "",
    val record: String = "",
)

private val schulteNames = listOf("基础", "进阶", "专业", "专家", "大师", "精英", "极限")
private val sudokuNames = listOf("初级", "中级", "高级", "骨灰级")
private val huntNames = listOf("入门", "简单", "中等", "困难", "地狱", "学霸", "YYDS")
private val lightningNames =
    listOf("个位数", "两位数", "三位数", "个位数+负数", "两位数+负数", "三位数+负数", "双列个位数", "双列两位数", "双列三位数")
private val rotationNames = listOf("基础判断", "旋转匹配", "大图分解", "多组配对") + List(5) { "建设中" }
private val gameInstructions =
    mapOf(
        "滚动舒尔特" to
            listOf(
                "以4×4舒尔特方格训练为基础，从小到大点击数字方格",
                "点击后的方格会自动刷新数字，在有限时间内尽可能点击更多数字",
                "与舒尔特方格一样，能够锻炼和提高注意力",
            ),
        "文字找茬" to listOf("屏幕上会显示两组相似的汉字", "需要在限定时间内找出所有不同的字", "锻炼观察力和注意力集中能力"),
        "数独" to
            listOf(
                "数独是源自18世纪瑞士的一种数学游戏，",
                "玩家需要根据9×9盘面上的已知数字，推理出所有剩余空格的数字，",
                "让每行、每列以及每宫填入数字1-9且不能重复。",
                "数独类题目在行测\"判断推理\"模块真题中曾直接出现。",
            ),
        "猜数字" to
            listOf(
                "开始后，系统会随机给出四个不重复的数字。由用户输入自己猜测的四个数字。",
                "如果数字猜对而且位置也对，就是1个A。",
                "如果数字猜对但位置不对，就是1个B。",
                "返回结果是类似\"2A1B\"这样的字串。",
            ),
        "瞬间记忆" to listOf("屏幕上会闪现一组数字，记住它们的位置和数值", "数字消失后，按照从小到大的顺序点击对应位置", "锻炼工作记忆和瞬间记忆能力"),
        "闪电心算" to listOf("屏幕上会快速闪现数字，需要快速进行心算", "根据题目要求选择正确的答案", "锻炼快速计算能力和反应速度"),
        "图形旋转" to listOf("屏幕上会显示各种几何图形", "需要判断图形是否可以通过旋转重合", "锻炼空间想象能力和图形识别能力"),
        "斯特鲁普" to listOf("屏幕上会显示带有颜色的文字", "需要忽略文字含义，根据文字颜色做出判断", "锻炼抑制干扰信息的能力和注意力控制"),
    )

private fun PracticeStore.readJson(key: String): JsonElement? =
    get(key)?.let { runCatching { Json.parseToJsonElement(it) }.getOrNull() }

private fun Double.shortNumber() =
    if (this == toLong().toDouble()) toLong().toString() else toString()

private fun memoryTime(raw: String?): String {
    val seconds = raw?.toDoubleOrNull()?.takeIf { it > 0 } ?: return ""
    val minutes = (seconds / 60).toInt()
    return "最佳：" + (if (minutes > 0) "${minutes}分" else "") + (seconds % 60).shortNumber() + "秒"
}

@Composable
internal fun ThinkingChooser(game: String, store: PracticeStore, open: (Int) -> Unit) {
    if (game == "24点") {
        LaunchedEffect(Unit) { open(0) }
        return
    }
    GameChooser(game, store, open)
}

@Composable
private fun GameChooser(game: String, store: PracticeStore, open: (Int) -> Unit) {
    val style = (store.readJson("home_style") as? JsonPrimitive)?.content
    val minimal = style == "minimal"
    val colors = practiceColors
    var selected by remember(game) { mutableIntStateOf(2) }
    var help by
        remember(game) {
            mutableStateOf(
                game == "舒尔特方格" && store.get("isFirst") in listOf(null, "null", "false", "\"\"")
            )
        }
    if (help) {
        LaunchedEffect(Unit) { store.put("isFirst", "\"true\"") }
    }
    val levels =
        when (game) {
            "舒尔特方格" -> schulteNames.mapIndexed { i, t -> GameLevel(i + 3, t, "${i + 3}×${i + 3}") }
            "数独" ->
                sudokuNames.take(if (minimal) 3 else 4).mapIndexed { i, t -> GameLevel(i + 1, t) }
            "文字找茬" ->
                huntNames.mapIndexed { i, t ->
                    val previous =
                        (store.readJson("zhaocha_record_${i + 6}") as? JsonPrimitive)?.contentOrNull
                    GameLevel(
                        i + 6,
                        t,
                        record =
                            if (previous.isNullOrEmpty() || previous == "0") "" else "${previous}秒",
                    )
                }
            "瞬间记忆" ->
                memoryLevels.mapIndexed { i, t ->
                    GameLevel(
                        i,
                        t,
                        record =
                            memoryTime(
                                (store.readJson("immediate_record_$t") as? JsonPrimitive)
                                    ?.contentOrNull
                            ),
                    )
                }
            "闪电心算",
            "图形旋转" -> {
                val lightning = game == "闪电心算"
                val data =
                    store.readJson(
                        if (lightning) "lightning_best_records" else "rotate_best_records"
                    ) as? JsonArray
                (if (lightning) lightningNames else rotationNames).mapIndexed { i, desc ->
                    val item = data?.getOrNull(i) as? JsonObject
                    val record =
                        if (lightning) (item?.get("timeDisplay") as? JsonPrimitive)?.contentOrNull
                        else
                            (item?.get("time") as? JsonPrimitive)?.doubleOrNull?.let {
                                (it / 1000).shortNumber() + "秒"
                            }
                    GameLevel(i + 1, "难度${i + 1}", desc, record.orEmpty())
                }
            }
            "滚动舒尔特" -> listOf(GameLevel(1, "开始训练"))
            "猜数字" -> listOf(GameLevel(1, if (minimal) "开始游戏" else "马上开始"))
            else -> emptyList()
        }
    var message by remember { mutableIntStateOf(0) }
    val choose: (Int) -> Unit = { if (game == "图形旋转" && it > 4) message++ else open(it) }
    val schulte = game == "舒尔特方格"
    val sudoku = game == "数独"
    val rolling = game == "滚动舒尔特"
    val narrow = smallGame && game != "图形旋转"
    val horizontal =
        when {
            minimal && (sudoku || rolling) -> 0
            schulte -> 30
            sudoku -> if (smallGame) 16 else if (largeGame) 40 else 20
            narrow -> 32
            else -> 40
        }
    val top =
        when {
            schulte || (sudoku && minimal) -> 30
            sudoku -> if (largeGame) 110 else if (ScreenWidth.current >= 768.dp) 90 else 70
            minimal && rolling -> 20
            narrow -> 40
            else -> 48
        }
    BoxWithConstraints(
        Modifier.fillMaxSize()
            .background(colors.canvas)
    ) {
        Column(
            Modifier.fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = horizontal.r)
        ) {
            CSpace(top)
            when {
                minimal -> {
                    levels.forEachIndexed { index, item ->
                        if (index == 0)
                            HorizontalDivider(thickness = 1.r, color = colors.line)
                        val fill =
                            if (game == "瞬间记忆" && index == 0) colors.fill else colors.surface
                        Row(
                            Modifier.fillMaxWidth()
                                .background(fill)
                                .clickable { choose(item.id) }
                                .padding(horizontal = 40.r, vertical = 30.r),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween,
                        ) {
                            CText(item.name + if (schulte) " ${item.detail}" else "", 32)
                            CText(">", 28, colors.muted)
                        }
                        HorizontalDivider(thickness = 1.r, color = colors.line)
                    }
                }
                schulte -> SchulteLevels(levels, choose)
                sudoku ->
                    SudokuLevels(levels, selected, { selected = it }) { choose(selected) }
                else -> StandardLevels(game, narrow, levels, choose)
            }
            CSpace(if (sudoku || schulte) 40 else 120)
        }
        if (help) {
            SchulteHelp { help = false }
        }
        if (message > 0) {
            LaunchedEffect(message) {
                delay(2000)
                message = 0
            }
        }
        PracticeToast(if (message > 0) "正在建设中，暂未开放" else "")
    }
}

@Composable private fun CSpace(amount: Int) = Spacer(Modifier.height(amount.r))

@Composable
private fun CText(
    value: String,
    size: Int,
    color: Color = practiceColors.text,
    weight: FontWeight = FontWeight.Normal,
    modifier: Modifier = Modifier,
    align: TextAlign = TextAlign.Start,
    line: Float = 1.6f,
) {
    val font = size.r.value
    Text(
        value,
        modifier,
        style =
            TextStyle(
                color = color,
                fontSize = font.sp,
                fontWeight = weight,
                textAlign = align,
                lineHeight = (font * line).sp,
                lineHeightStyle =
                    LineHeightStyle(LineHeightStyle.Alignment.Center, LineHeightStyle.Trim.None),
            ),
    )
}

@Composable
private fun SectionTitle(value: String, narrow: Boolean) {
    CText(value, if (narrow) 28 else 30, practiceColors.text, FontWeight.SemiBold)
    CSpace(20)
}

@Composable
private fun StandardLevels(
    game: String,
    narrow: Boolean,
    levels: List<GameLevel>,
    choose: (Int) -> Unit,
) {
    val guess = game == "猜数字"
    val longRules = guess || game == "滚动舒尔特"
    val colors = practiceColors
    val panel = colors.surface
    CSpace(20)
    CText(
        game,
        if (narrow) 40 else 44,
        colors.text,
        FontWeight.SemiBold,
    )
    CSpace(48)
    val sections =
        if (guess)
            listOf(
                "规则说明" to gameInstructions[game].orEmpty(),
                "示例" to
                    listOf(
                        "系统给出\"1234\"，用户输入\"1234\"，返回\"4A0B\" 代表数字和位置都猜对了",
                        "系统给出\"1234\"，用户输入\"4521\"，返回\"0A3B\"代表有3个数字正确，但位置都不对",
                    ),
            )
        else listOf("规则说明" to gameInstructions[game].orEmpty())
    sections.forEachIndexed { index, (name, lines) ->
        if (index > 0) CSpace(40)
        SectionTitle(name, narrow)
        Column(
            Modifier.fillMaxWidth()
                .background(panel, RoundedCornerShape((if (longRules) 16 else 12).r))
                .padding(24.r),
            verticalArrangement = Arrangement.spacedBy((if (longRules) 16 else 12).r),
        ) {
            lines.forEach {
                CText(
                    it,
                    if (longRules && narrow) 26 else 28,
                    colors.secondary,
                    line = if (longRules) 1.8f else 1.6f,
                )
            }
        }
    }
    if (levels.size == 1) {
        CSpace(60)
        StartTraining(levels.single().name, if (narrow) 30 else 32) {
            choose(levels.single().id)
        }
        return
    }
    val groups = if (game == "闪电心算") levels.chunked(3) else listOf(levels)
    groups.forEachIndexed { i, row ->
        CSpace(40)
        SectionTitle(
            if (groups.size > 1) listOf("基础难度", "进阶难度", "挑战难度")[i] else "选择难度",
            narrow,
        )
        LevelGrid(game, narrow, row, choose)
    }
}

@Composable
private fun LevelGrid(
    game: String,
    narrow: Boolean,
    levels: List<GameLevel>,
    choose: (Int) -> Unit,
) {
    val colors = practiceColors
    val memory = game == "瞬间记忆"
    val hunt = game == "文字找茬"
    val schulte = game == "舒尔特方格"
    val twoLines = game == "闪电心算" || game == "图形旋转"
    val width = ScreenWidth.current
    val columns =
        when {
            width >= 1440.dp -> if (memory || hunt) 6 else if (schulte) 5 else 4
            width >= 1024.dp -> if (memory || hunt) 5 else 4
            width >= 768.dp && (memory || hunt) -> 4
            else -> 3
        }
    val gap = (if (schulte) 20 else if (narrow) 12 else 16).r
    val tileHeight =
        when {
            schulte -> 140
            memory -> if (narrow) 147 else 168
            hunt -> if (narrow) 144 else 164
            narrow -> 148
            else -> 176
        }
    Column(verticalArrangement = Arrangement.spacedBy(gap)) {
        levels.chunked(columns).forEach { row ->
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(gap)) {
                row.forEach { level ->
                    val selection = memory && level.id == 0
                    val fill = if (selection) colors.actionSoft else colors.surface
                    val shape = RoundedCornerShape((if (memory || schulte) 10 else 12).r)
                    val border =
                        if (selection)
                            Modifier.border(
                                2.r,
                                colors.actionText,
                                shape,
                            )
                        else Modifier
                    Box(
                        Modifier.weight(1f)
                            .heightIn(min = tileHeight.r)
                            .background(fill, shape)
                            .then(border)
                            .clickable { choose(level.id) },
                        contentAlignment = Alignment.Center,
                    ) {
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            modifier = Modifier.padding(horizontal = 6.r),
                        ) {
                            CText(
                                level.name,
                                if (schulte || !narrow) 28 else 26,
                                colors.text,
                                FontWeight.Medium,
                            )
                            if (level.detail.isNotEmpty()) {
                                CSpace(8)
                                CText(
                                    level.detail,
                                    if (schulte) 24 else if (narrow) 20 else 22,
                                    colors.secondary,
                                    align = TextAlign.Center,
                                )
                            }
                            if (level.record.isNotEmpty() && !twoLines) {
                                CSpace(8)
                                CText(
                                    level.record,
                                    20,
                                    colors.success,
                                    modifier =
                                        Modifier.background(
                                                colors.fill,
                                                RoundedCornerShape(20.r),
                                            )
                                            .padding(horizontal = 12.r, vertical = 4.r),
                                )
                            }
                        }
                        if (level.record.isNotEmpty() && twoLines)
                            CText(
                                level.record,
                                18,
                                colors.success,
                                modifier =
                                    Modifier.align(Alignment.BottomCenter)
                                        .padding(bottom = 12.r)
                                        .background(
                                            colors.fill,
                                            RoundedCornerShape(10.r),
                                        )
                                        .padding(horizontal = 12.r, vertical = 4.r),
                            )
                    }
                }
                repeat(columns - row.size) { Spacer(Modifier.weight(1f)) }
            }
        }
    }
}

@Composable
private fun StartTraining(title: String, font: Int, click: () -> Unit) {
    Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
        Box(
            Modifier.width(
                    (if (largeGame) 700 else if (ScreenWidth.current >= 768.dp) 650 else 600).r
                )
                .height((if (largeGame) 120 else if (ScreenWidth.current >= 768.dp) 110 else 100).r)
                .background(practiceColors.action, RoundedCornerShape(8.dp))
                .clickable(onClick = click),
            contentAlignment = Alignment.Center,
        ) {
            CText(title, font, practiceColors.onAction, FontWeight.SemiBold)
        }
    }
}

@Composable
private fun SchulteLevels(levels: List<GameLevel>, choose: (Int) -> Unit) {
    val colors = practiceColors
    val fg = colors.text
    val gray = colors.secondary
    CText(
        "注意力训练",
        48,
        fg,
        FontWeight.Bold,
        Modifier.fillMaxWidth(),
        TextAlign.Center,
    )
    CSpace(10)
    CText("舒尔特方格", 32, gray, modifier = Modifier.fillMaxWidth(), align = TextAlign.Center)
    CSpace(40)
    Column(
        Modifier.fillMaxWidth()
            .background(colors.surface, RoundedCornerShape(10.r))
            .padding(30.r)
    ) {
        CText("本训练旨在提升：", 30, fg)
        CSpace(20)
        Column(verticalArrangement = Arrangement.spacedBy(12.r)) {
            listOf("注意力集中能力", "视觉搜索速度", "外周视觉感知", "大脑反应速度").forEach { CText("• $it", 28, gray) }
        }
    }
    CSpace(40)
    CText("训练难度", 36, fg, FontWeight.SemiBold, Modifier.fillMaxWidth(), TextAlign.Center)
    CSpace(24)
    LevelGrid("舒尔特方格", smallGame, levels, choose)
}

@Composable
private fun SudokuLevels(
    levels: List<GameLevel>,
    selected: Int,
    select: (Int) -> Unit,
    start: () -> Unit,
) {
    val colors = practiceColors
    val fg = colors.text
    val fill = colors.surface
    val shape = RoundedCornerShape(20.r)
    val panel =
        Modifier.fillMaxWidth()
            .shadow(4.r, shape)
            .background(fill, shape)
            .padding((if (smallGame) 24 else 30).r)
    val titleFont = if (smallGame) 32 else 36
    Column(panel) {
        CText(
            "规则介绍：",
            titleFont,
            fg,
            FontWeight.SemiBold,
            Modifier.fillMaxWidth(),
            TextAlign.Center,
        )
        CSpace(20)
        gameInstructions["数独"].orEmpty().forEachIndexed { index, text ->
            if (index == 3) {
                HorizontalDivider(thickness = 2.r, color = fg.copy(alpha = .1f))
                CSpace(16)
            }
            CText(
                text,
                if (smallGame) 26 else 28,
                if (index == 3) colors.text else colors.secondary,
                if (index == 3) FontWeight.Medium else FontWeight.Normal,
                Modifier.fillMaxWidth(),
                TextAlign.Center,
                1.7f,
            )
            CSpace(20)
        }
    }
    CSpace(40)
    Column(panel) {
        CText(
            "选择难度：",
            titleFont,
            fg,
            FontWeight.SemiBold,
            Modifier.fillMaxWidth(),
            TextAlign.Center,
        )
        CSpace(24)
        Column(
            Modifier.fillMaxWidth().padding(end = 20.r),
            verticalArrangement = Arrangement.spacedBy(20.r),
        ) {
            levels.forEach { option ->
                Row(
                    Modifier.fillMaxWidth()
                        .heightIn(min = 103.r)
                        .background(
                            if (option.id == selected) colors.actionSoft else colors.fill,
                            RoundedCornerShape(12.r),
                        )
                        .selectable(option.id == selected, role = Role.RadioButton) { select(option.id) }
                        .padding(horizontal = 20.r),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Box(
                        Modifier.offset(y = (-5).dp)
                            .size(22.dp)
                            .border(
                                1.dp,
                                if (option.id == selected) colors.actionText else colors.muted,
                                CircleShape,
                            ),
                        contentAlignment = Alignment.Center,
                    ) {
                        if (option.id == selected)
                            Spacer(Modifier.size(12.dp).background(colors.actionText, CircleShape))
                    }
                    Spacer(Modifier.width(5.dp + 16.r))
                    CText(
                        option.name,
                        if (smallGame) 28 else 30,
                        colors.text,
                    )
                }
            }
        }
        CSpace(20)
    }
    CSpace(40)
    StartTraining("马上开始", titleFont, start)
}

@Composable
private fun SchulteHelp(dismiss: () -> Unit) {
    astraploy.ui.PracticeActionDialog(
        "训练方法说明", "",
        listOf(astraploy.ui.PracticeAction("开始训练", dismiss)),
        onCancel = dismiss,
    ) {
        val gray = practiceColors.secondary
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            CText("舒尔特方格训练法", 28, gray, FontWeight.SemiBold)
            CText(
                "舒尔特方格（Schulte Grid）是一种科学的注意力训练方法，由德国心理学家沃尔特·舒尔特（Walter Schulte）开发。该方法通过系统性的视觉搜索训练来提升注意力和认知能力。",
                28,
                gray,
                modifier = Modifier.padding(top = 8.r, bottom = 16.r),
            )
            CText("训练步骤：", 28, gray, FontWeight.SemiBold, Modifier.padding(top = 16.r))
            listOf("1. 在方格中快速定位数字1", "2. 按照1-N的顺序依次寻找数字", "3. 目光保持在中心位置", "4. 尽可能快速准确地完成").forEach {
                CText(it, 28, gray)
            }
            CText("训练效果：", 28, gray, FontWeight.SemiBold, Modifier.padding(top = 16.r))
            listOf("• 提升注意力集中度", "• 增强视觉感知能力", "• 改善大脑反应速度", "• 扩大有效视野范围").forEach {
                CText(it, 28, gray)
            }
        }
    }
}
