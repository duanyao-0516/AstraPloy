package astraploy.thinking

import astraploy.ui.practiceColors

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import astraploy.arithmetic.fixed
import astraploy.arithmetic.jsDisplay
import astraploy.platform.*
import astraploy.resources.Res
import astraploy.resources.icon_fail
import astraploy.resources.icon_success
import astraploy.ui.Message
import astraploy.ui.PracticeAction
import astraploy.ui.PracticeActionDialog
import astraploy.ui.PracticeToast
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.*
import org.jetbrains.compose.resources.painterResource

@Composable
internal fun SudokuGame(level: Int, replay: () -> Unit, back: () -> Unit) {
    val puzzle by
        produceState<Sudoku?>(null, level) {
            value = withContext(Dispatchers.Default) { Sudoku.generate(level, GameRandom()) }
        }
    val current = puzzle
    if (current == null) {
        PracticeToast("题目生成中...")
        return
    }
    val session = remember(current) { SudokuBoard(current) }
    var board by remember(current) { mutableStateOf(session.values.toList()) }
    var selected by remember(current) { mutableIntStateOf(session.selected) }
    var result by remember { mutableStateOf<Boolean?>(null) }
    var seconds by remember { mutableIntStateOf(0) }
    var reset by remember { mutableIntStateOf(0) }
    LaunchedEffect(reset) {
        seconds = 0
        while (true) {
            delay(1000)
            seconds++
        }
    }
    val warning = remember(current) { GameFeedback() }
    LaunchedEffect(current) { if (current.attempts >= 250) warning.show("提示：当前可能存在多解，可以返回重新开始") }
    GameToast(warning)
    val colors = practiceColors
    val gridInk = Color(0xff178526)
    val rule = Color(0xffb6b1a3)
    Box(Modifier.fillMaxSize().background(practiceColors.canvas)) {
        Column(
            Modifier.fillMaxWidth().padding(top = 30.r),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Column(
                Modifier.width(ScreenWidth.current * .88f + 8.r).border(4.r, Color(0xff1a3d2e)).padding(4.r)
            ) {
                repeat(9) { row ->
                    Row(Modifier.fillMaxWidth()) {
                        repeat(9) { col ->
                            val i = row * 9 + col
                            val given = session.clues[i] != 0
                            Box(
                                Modifier.weight(1f)
                                    .height(70.r)
                                    .background(
                                        when {
                                            given -> Color(0xffe9f7eb)
                                            i == selected -> Color(0xfff5b4b4)
                                            else -> Color.White
                                        }
                                    )
                                    .clickable(enabled = !given) {
                                        session.select(i)
                                        selected = session.selected
                                    },
                                contentAlignment = Alignment.Center,
                            ) {
                                if (board[i] != 0)
                                    Text(
                                        board[i].toString(),
                                        style =
                                            TextStyle(
                                                fontSize = 16.sp,
                                                color =
                                                    if (given) Color(0xff0e090a)
                                                    else Color(0xff239c16),
                                                fontWeight =
                                                    if (given) FontWeight.Normal
                                                    else FontWeight.Bold,
                                            ),
                                    )
                                if (col != 8)
                                    Spacer(
                                        Modifier.align(Alignment.CenterEnd)
                                            .fillMaxHeight()
                                            .width(if (col % 3 == 2) 4.r else 1.dp)
                                            .background(if (col % 3 == 2) gridInk else rule)
                                    )
                            }
                        }
                    }
                    HorizontalDivider(
                        thickness = if (row == 2 || row == 5) 4.r else 1.dp,
                        color = if (row == 2 || row == 5) gridInk else rule,
                    )
                }
            }
            Row(Modifier.fillMaxWidth(.88f).padding(vertical = 50.r)) {
                listOf("查看答案", "完成", "重置本局", "换一组").forEachIndexed { k, label ->
                    GameTile(
                        label,
                        Modifier.weight(1f).padding(horizontal = 10.r).height(70.r),
                        if (k == 1) colors.action else colors.surface,
                        if (k == 1) colors.onAction else colors.text,
                        font = 28,
                        radius = 8,
                    ) {
                        when (k) {
                            0 -> {
                                session.reveal()
                                board = session.values.toList()
                            }
                            1 -> result = session.isSolved()
                            2 -> {
                                session.reset()
                                board = session.values.toList()
                                reset++
                            }
                            3 -> replay()
                        }
                    }
                }
            }
            GameText(
                gameTime(seconds),
                28,
                colors.muted,
                modifier = Modifier.padding(vertical = 10.r),
            )
        }
        Column(
            Modifier.align(Alignment.BottomCenter)
                .fillMaxWidth()
                .background(colors.line)
                .padding(top = 1.dp, start = 1.dp)
        ) {
            for (row in 0..1) Row {
                repeat(5) { col ->
                    val digit = (row * 5 + col + 1) % 10
                    GameTile(
                        if (digit == 0) "清空" else digit.toString(),
                        Modifier.weight(1f).padding(end = 1.dp, bottom = 1.dp).height(120.r),
                        colors.surface,
                        colors.text,
                        font = 33,
                        radius = 0,
                    ) {
                        session.input(digit)
                        board = session.values.toList()
                    }
                }
            }
        }
        result?.let { won ->
            val resume = {
                result = null
                if (won) replay()
            }
            PracticeActionDialog(
                if (won) "回答正确!" else "错了错了", "",
                listOf(PracticeAction("继续挑战", resume), PracticeAction("返回", back)),
                onCancel = back,
            ) {
                Image(painterResource(if (won) Res.drawable.icon_success else Res.drawable.icon_fail),
                    null, Modifier.fillMaxWidth().heightIn(max = 128.dp))
            }
        }
    }
}

@Composable
internal fun Guess() {
    val colors = practiceColors
    var secret by remember { mutableStateOf(guessSecret(GameRandom())) }
    val history = remember { mutableStateListOf<Pair<String, String>>() }
    var input by remember { mutableStateOf("") }
    var reveal by remember { mutableStateOf(false) }
    var message by remember { mutableStateOf("") }
    val toast = remember { GameFeedback() }
    fun resetGame() {
        secret = guessSecret(GameRandom())
        history.clear()
        input = ""
        reveal = false
        message = ""
    }
    fun keyPress(i: Int) {
        when (i) {
            11 -> input = ""
            10 ->
                if (input.length == 4) {
                    if (history.size >= 14) message = "次数已达最大限制了"
                    else {
                        val result = guessResult(secret, input)
                        history.add(input to result)
                        input = ""
                        if (result == "4A0B") {
                            toast.show("回答正确！")
                            message = "猜了${history.size}次，回答正确!"
                        }
                    }
                }
            else -> {
                val digit = ((i + 1) % 10).digitToChar()
                if (digit in input) toast.show("不能重复输入") else if (input.length < 4) input += digit
            }
        }
    }
    BoxWithConstraints(Modifier.fillMaxSize().background(practiceColors.canvas)) {
        val keyHeight =
            when {
                largeGame -> 140
                maxWidth >= 768.dp -> 125
                else -> 110
            }
        val square =
            when {
                largeGame -> 150
                maxWidth >= 768.dp -> 140
                else -> 125
            }
        Column(
            Modifier.fillMaxWidth().padding(top = 40.r),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Row(horizontalArrangement = Arrangement.spacedBy(20.r)) {
                Box(
                    Modifier.size(
                            (if (smallGame) 260 else if (largeGame) 400 else 300).r + 4.r,
                            60.r + 4.r,
                        )
                        .background(colors.surface, RoundedCornerShape(12.r))
                        .border(2.r, practiceColors.text, RoundedCornerShape(12.r)),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        input,
                        style =
                            TextStyle(
                                fontSize = (if (smallGame) 32 else 36).r.value.sp,
                                fontWeight = FontWeight.SemiBold,
                                letterSpacing = 5.r.value.sp,
                                color = practiceColors.text,
                            ),
                    )
                }
                val button =
                    Modifier.size((if (smallGame) 140 else if (largeGame) 200 else 160).r, 60.r)
                GameTile("重开一局", button, colors.action, font = if (smallGame) 24 else 26) {
                    resetGame()
                    toast.show("已重置")
                }
                GameTile("任性看答案", button, colors.fill, colors.text, font = if (smallGame) 24 else 26) {
                    reveal = !reveal
                }
            }
            if (reveal)
                Box(Modifier.height(80.r), contentAlignment = Alignment.Center) {
                    GameText(secret, 36, practiceColors.danger, FontWeight.Bold)
                }
            val perRow = ((750 - 20) / (square + 20)).coerceAtLeast(1)
            Column(
                Modifier.width(((minOf(perRow, history.size) * (square + 20)) + 20).r)
                    .heightIn(max = this@BoxWithConstraints.maxHeight * .5f)
                    .verticalScroll(rememberScrollState())
                    .padding(start = 20.r, top = 40.r)
            ) {
                history.chunked(perRow).forEach { group ->
                    Row(horizontalArrangement = Arrangement.spacedBy(20.r)) {
                        group.forEach { (digits, rel) ->
                            Column(
                                Modifier.padding(bottom = 20.r)
                                    .size(square.r)
                                    .background(colors.surface, RoundedCornerShape(12.r)),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.Center,
                            ) {
                                GameText(rel, 32, practiceColors.success, FontWeight.SemiBold)
                                Spacer(Modifier.height(10.r))
                                GameText(digits, 28)
                            }
                        }
                    }
                }
            }
        }
        Column(
            Modifier.align(Alignment.BottomCenter)
                .padding(bottom = (maxHeight * .10f - 30.r).coerceAtLeast(0.dp))
                .background(colors.line)
                .padding(top = 1.dp)
        ) {
            listOf("1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "猜一次", "清空")
                .chunked(6)
                .forEachIndexed { row, keys ->
                    Row {
                        keys.forEachIndexed { col, label ->
                            val i = row * 6 + col
                            GameTile(
                                label,
                                Modifier.weight(1f)
                                    .padding(end = 1.dp, bottom = 1.dp)
                                    .height(keyHeight.r),
                                colors.surface,
                                if (i == 10) colors.actionText else if (i == 11) practiceColors.danger else practiceColors.text,
                                32,
                                0,
                                weight = if (i >= 10) FontWeight.SemiBold else FontWeight.Normal,
                            ) {
                                keyPress(i)
                            }
                        }
                    }
                }
        }
    }
    GameToast(toast)
    if (message.isNotEmpty())
        PracticeActionDialog(
            if (history.lastOrNull()?.second == "4A0B") "恭喜您" else "提示",
            message,
            listOf(
                PracticeAction(
                    "确定",
                    {
                        message = ""
                        if (history.lastOrNull()?.second == "4A0B") resetGame()
                    },
                )
            ),
            { message = "" },
        )
}

@Composable
internal fun Lightning(level: Int, store: PracticeStore, replay: () -> Unit, back: () -> Unit) {
    val round = remember { LightningRound(level, GameRandom()) }
    val start = remember { nowMillis() }
    var request by remember { mutableIntStateOf(1) }
    var shown by remember { mutableIntStateOf(0) }
    var input by remember { mutableStateOf("") }
    var right by remember { mutableStateOf("") }
    var typing by remember { mutableStateOf(false) }
    var result by remember { mutableStateOf<Boolean?>(null) }
    var displayTime by remember { mutableStateOf("") }
    LaunchedEffect(request) {
        delay(300)
        round.draw()
        shown = round.left.size
    }
    var field by remember { mutableStateOf("") }
    var feedback by remember { mutableStateOf(false) }
    val dual = level >= 7
    val style = store.get("home_style")?.trim('"')
    val minimal = style == "minimal"
    val colors = practiceColors
    val bg = colors.canvas
    val tile = colors.surface
    val ink = colors.text
    val muted = colors.muted
    val keyColor = colors.fill
    val specialKey = colors.actionSoft
    val progressColor = colors.actionText
    val tileShape = RoundedCornerShape(20.r)
    val tileEdge = if (minimal) Modifier.border(2.r, colors.line, tileShape) else Modifier
    val toast = remember { GameFeedback() }
    fun next() {
        if (shown == request && !typing) {
            if (shown == 10) typing = true else request++
        }
    }
    fun submit() {
        val time = nowMillis() - start
        val minutes = time / 60000
        displayTime =
            (if (minutes > 0) "${minutes}分" else "") + decimalSeconds(time % 60000, 1) + "秒"
        result = round.check(input, right)
        if (result == true) {
            val key = "lightning_best_records"
            val records =
                runCatching {
                        Json.parseToJsonElement(store.get(key) ?: "[]").jsonArray.toMutableList()
                    }
                    .getOrElse { mutableListOf() }
            while (records.size < 9) records += JsonNull
            val old = (records[level - 1] as? JsonObject)?.get("time")?.jsonPrimitive?.longOrNull
            if (old == null || time < old) {
                records[level - 1] = buildJsonObject {
                    put("level", level)
                    put("time", time)
                    put("timeDisplay", displayTime)
                }
                store.put(key, JsonArray(records).toString())
            }
        }
        field = ""
        if (result == true) toast.show("答对了！") else feedback = true
    }
    Box(Modifier.fillMaxSize().background(bg)) {
        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(top = 40.r),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            if (result == null) {
                Box(
                    Modifier.fillMaxWidth(.732f).height(46.r),
                    contentAlignment = Alignment.TopCenter,
                ) {
                    GameText("$shown / 10", 28, ink, FontWeight.Medium)
                    Box(
                        Modifier.align(Alignment.BottomCenter)
                            .fillMaxWidth()
                            .height(6.r)
                            .background(ink.copy(alpha = .1f))
                    ) {
                        Spacer(
                            Modifier.fillMaxHeight()
                                .fillMaxWidth(shown / 10f)
                                .background(progressColor)
                        )
                    }
                }
                Spacer(Modifier.height(60.r))
                if (!typing) {
                    val size = (if (smallGame) 320 else 400).r
                    if (!dual)
                        GameTile(
                            if (shown == request) round.left.last().toString() else "",
                            Modifier.size(size).then(tileEdge),
                            tile,
                            ink,
                            if (smallGame) 80 else 100,
                            20,
                            4,
                            FontWeight.SemiBold,
                            ::next,
                        )
                    else
                        Row(
                            Modifier.fillMaxWidth(if (smallGame) .915f else .8f).height(size),
                            horizontalArrangement =
                                Arrangement.spacedBy((if (smallGame) 20 else 40).r),
                        ) {
                            for (numbers in listOf(round.left, round.right)) GameTile(
                                if (shown == request) numbers.last().toString() else "",
                                Modifier.weight(1f).fillMaxHeight().then(tileEdge),
                                tile,
                                ink,
                                if (smallGame) 80 else 100,
                                20,
                                4,
                                FontWeight.SemiBold,
                                ::next,
                            )
                        }
                } else
                    Box(
                        Modifier.size(400.r)
                            .then(tileEdge)
                            .background(tile, RoundedCornerShape(20.r)),
                        contentAlignment = Alignment.Center,
                    ) {
                        GameText(
                            if (dual) "分别输入左右两边的总和" else "请输入10个数的总和",
                            36,
                            ink,
                            FontWeight.Medium,
                        )
                    }
                Spacer(Modifier.height(60.r))
            } else {
                Spacer(Modifier.height(40.r))
                Column(
                    Modifier.fillMaxWidth(.97f)
                        .background(tile, RoundedCornerShape(24.r))
                        .padding((if (smallGame) 24 else 32).r),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    val summary: @Composable () -> Unit = {
                        GameText("⏱ $displayTime", 38, muted)
                        GameText(
                            if (dual) "左: ${round.left.sum()} | 右: ${round.right.sum()}"
                            else "答案: ${round.left.sum()}",
                            38,
                            ink,
                            FontWeight.SemiBold,
                        )
                    }
                    val summaryMod =
                        Modifier.fillMaxWidth()
                            .background(
                                colors.fill,
                                RoundedCornerShape(12.r),
                            )
                            .padding(16.r)
                    if (smallGame)
                        Column(
                            summaryMod,
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(12.r),
                        ) {
                            summary()
                        }
                    else
                        Row(summaryMod, horizontalArrangement = Arrangement.SpaceEvenly) {
                            summary()
                        }
                    Spacer(Modifier.height(20.r))
                    if (!dual)
                        round.left.chunked(5).forEachIndexed { row, nums ->
                            if (row > 0) Spacer(Modifier.height(16.r))
                            Row(horizontalArrangement = Arrangement.spacedBy(16.r)) {
                                nums.forEachIndexed { i, num ->
                                    Box(
                                        Modifier.size((if (smallGame) 80 else 90).r)
                                            .background(keyColor, RoundedCornerShape(12.r)),
                                        contentAlignment = Alignment.Center,
                                    ) {
                                        GameText(
                                            num.toString(),
                                            if (smallGame) 28 else 32,
                                            ink,
                                            FontWeight.SemiBold,
                                        )
                                        GameText(
                                            (row * 5 + i + 1).toString(),
                                            18,
                                            muted,
                                            modifier = Modifier.align(Alignment.BottomCenter),
                                        )
                                    }
                                }
                            }
                        }
                    else {
                        val stack: @Composable (List<Int>) -> Unit = { nums ->
                            Column(
                                Modifier.width(200.r),
                                verticalArrangement = Arrangement.spacedBy(8.r),
                            ) {
                                nums.forEach { n ->
                                    Box(
                                        Modifier.fillMaxWidth()
                                            .height(64.r)
                                            .background(keyColor, RoundedCornerShape(10.r)),
                                        contentAlignment = Alignment.Center,
                                    ) {
                                        GameText(n.toString(), 32, ink)
                                    }
                                }
                            }
                        }
                        if (smallGame)
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                stack(round.left)
                                Spacer(Modifier.height(8.r))
                                stack(round.right)
                            }
                        else
                            Row(horizontalArrangement = Arrangement.spacedBy(24.r)) {
                                stack(round.left)
                                stack(round.right)
                            }
                    }
                }
            }
            if (typing) {
                Row(
                    Modifier.fillMaxWidth(.808f),
                    horizontalArrangement = Arrangement.spacedBy(30.r),
                ) {
                    for ((i, value) in
                        (if (dual) listOf(input, right) else listOf(input)).withIndex()) {
                        val passed =
                            if (i == 0) input.toIntOrNull() == round.left.sum()
                            else right.toIntOrNull() == round.right.sum()
                        val answerColor =
                            if (result == null) tile
                            else if (passed) colors.success.copy(alpha = .12f) else colors.danger.copy(alpha = .12f)
                        val outline =
                            if (result == null) if (minimal) colors.line else Color.Transparent
                            else if (passed) colors.success else colors.danger
                        val prefix = if (result == null) "" else if (passed) "✓ " else "✗ "
                        GameTile(
                            prefix +
                                value.ifEmpty {
                                    if (!dual) "点击输入答案" else if (i == 0) "点击输入左边" else "点击输入右边"
                                },
                            Modifier.weight(1f)
                                .height(120.r)
                                .border(2.r, outline, RoundedCornerShape(16.r)),
                            answerColor,
                            if (result != null && !passed) colors.danger else ink,
                            36,
                            16,
                            2,
                        ) {
                            if (result == null) field = if (i == 0) "left" else "right"
                        }
                    }
                }
            }
            if (result != null)
                Row(
                    Modifier.padding(top = 100.r),
                    horizontalArrangement = Arrangement.spacedBy(30.r),
                ) {
                    GameTile(
                        "重新开始",
                        Modifier.size(210.r, 100.r),
                        colors.action,
                        colors.onAction,
                        font = 32,
                        radius = 50,
                        click = replay,
                    )
                    GameTile(
                        "返回选择",
                        Modifier.size(210.r, 100.r).border(2.r, ink, RoundedCornerShape(50.r)),
                        tile,
                        ink,
                        32,
                        50,
                        click = back,
                    )
                }
        }
        if (field.isNotEmpty() && result == null) {
            Box(
                Modifier.fillMaxSize().background(colors.scrim).clickable {
                    field = ""
                }
            )
            Column(
                Modifier.align(Alignment.BottomCenter)
                    .fillMaxWidth()
                    .background(tile, RoundedCornerShape(topStart = 24.r, topEnd = 24.r))
                    .padding(30.r)
            ) {
                val value = if (field == "right") right else input
                val label = if (!dual) "当前输入" else if (field == "right") "当前输入右列" else "当前输入左列"
                Row(
                    Modifier.fillMaxWidth()
                        .height(117.r)
                        .background(
                            keyColor,
                            RoundedCornerShape(16.r),
                        ),
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    GameText(label + "：", 28, muted)
                    GameText(
                        value.ifEmpty { "0" },
                        48,
                        if (value.isEmpty()) muted else ink,
                        FontWeight.Bold,
                        Modifier.widthIn(min = 100.r),
                    )
                }
                Spacer(Modifier.height(24.r))
                listOf("123", "456", "789", "±0←").forEach { keys ->
                    Row(horizontalArrangement = Arrangement.spacedBy(20.r)) {
                        for (digit in keys) {
                            val special = digit == '±' || digit == '←'
                            GameTile(
                                digit.toString(),
                                Modifier.weight(1f).height(100.r),
                                if (special) specialKey else keyColor,
                                ink,
                                if (special) 32 else 40,
                                16,
                            ) {
                                val updated =
                                    when (digit) {
                                        '←' -> value.dropLast(1)
                                        '±' ->
                                            if (value.startsWith('-')) value.drop(1)
                                            else "-" + value
                                        else -> value + digit
                                    }
                                if (field == "right") right = updated else input = updated
                            }
                        }
                    }
                    Spacer(Modifier.height(20.r))
                }
                GameTile(
                    "提交答案",
                    Modifier.fillMaxWidth().height(100.r),
                    colors.action,
                    colors.onAction,
                    font = 32,
                    radius = 16,
                    click = ::submit,
                )
            }
        }
        if (feedback && result == false)
            Message(
                "答错了",
                (if (dual) "正确答案是：\n左边：${round.left.sum()}\n右边：${round.right.sum()}"
                else "正确答案是：${round.left.sum()}") + "\n用时：$displayTime",
            ) {
                feedback = false
            }
        GameToast(toast)
    }
}

private sealed interface TwentyFourPage {
    class Board : TwentyFourPage {
        private val random = GameRandom()
        var state by
            mutableStateOf(TwentyFourRound(nowMillis(), false, TwentyFour.generate(false, random)))
        var ticks by mutableIntStateOf(0)
        var clockRunning by mutableStateOf(true)
        var clockGeneration by mutableIntStateOf(0)
        var nextQuestion: Job? = null
        val feedback = GameFeedback()

        fun changeMode(hard: Boolean) {
            val started = nowMillis()
            state =
                state
                    .copy(started = started, hard = hard, progress = 0)
                    .clearBoard(TwentyFour.generate(hard, random))
            ticks = 0
            clockRunning = true
            clockGeneration++
        }

        fun advance() {
            state = state.clearBoard(TwentyFour.generate(state.hard, random))
        }
    }

    class Success(val payload: JsonObject?) : TwentyFourPage
}

@Composable
internal fun TwentyFourGame(
    home: () -> Unit,
    resultParams: String?,
    registerBack: ((() -> Unit)?) -> Unit,
    resultVisible: (Boolean) -> Unit,
) {
    val colors = practiceColors
    val pages =
        remember(resultParams) {
            mutableStateListOf<TwentyFourPage>().apply {
                if (resultParams == null) add(TwentyFourPage.Board())
                else {
                    val result =
                        runCatching { Json.parseToJsonElement(resultParams).jsonObject }.getOrNull()
                    add(TwentyFourPage.Success(result))
                }
            }
        }
    val backRegistration by rememberUpdatedState(registerBack)
    DisposableEffect(pages, pages.size > 1) {
        if (pages.size > 1)
            backRegistration {
                (pages.removeAt(pages.lastIndex) as? TwentyFourPage.Board)?.nextQuestion?.cancel()
            }
        else backRegistration(null)
        onDispose { backRegistration(null) }
    }
    val scope = rememberCoroutineScope()
    val page = pages.last()
    LaunchedEffect(page) { resultVisible(page is TwentyFourPage.Success) }
    if (page is TwentyFourPage.Success) {
        val formatted =
            page.payload?.let { payload ->
                val value = payload["timecost"]
                val milliseconds =
                    when (value) {
                        JsonNull -> 0.0
                        is JsonPrimitive -> value.doubleOrNull ?: Double.NaN
                        else -> Double.NaN
                    }
                (milliseconds / 1000).fixed(1)
            } ?: "0"
        BoxWithConstraints(Modifier.fillMaxSize().background(practiceColors.canvas)) {
            Box(
                Modifier.fillMaxWidth().offset(y = maxHeight * .15f + maxWidth * .085f),
                contentAlignment = Alignment.TopCenter,
            ) {
                GameText("本次24点您用时" + formatted + "秒。", 40, colors.text)
            }
            Column(
                Modifier.fillMaxWidth().offset(y = maxHeight * .6f),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(20.r),
            ) {
                GameTile(
                    "再来一次",
                    Modifier.size(200.r, 60.r),
                    colors.action,
                    colors.onAction,
                    33,
                    12,
                ) {
                    pages += TwentyFourPage.Board()
                }
                GameTile(
                    "返回首页",
                    Modifier.size(200.r, 60.r),
                    colors.action,
                    colors.onAction,
                    33,
                    12,
                    click = home,
                )
            }
        }
        return
    }
    val board = page as TwentyFourPage.Board
    val round = board.state
    var dialog by remember(board) { mutableStateOf("") }
    LaunchedEffect(board, board.clockGeneration, board.clockRunning) {
        if (board.clockRunning) {
            delay((board.state.started + 1000L - nowMillis()).coerceAtLeast(0L))
            while (true) {
                board.ticks++
                delay(1000)
            }
        }
    }
    fun tap(index: Int) {
        val previous = board.state
        val next = previous.selectNumber(index)
        board.state = next
        if (next.progress != previous.progress) {
            if (next.progress == 5) {
                board.clockRunning = false
                val result = next.result(nowMillis())
                pages +=
                    TwentyFourPage.Success(
                        buildJsonObject {
                            put("gameMode", result.gameMode)
                            put("timecost", result.timecost)
                            if (result.avgcost % 1 == 0.0) put("avgcost", result.avgcost.toLong())
                            else put("avgcost", result.avgcost)
                        }
                    )
            } else {
                board.feedback.show("回答正确")
                board.nextQuestion?.cancel()
                board.nextQuestion =
                    scope.launch {
                        delay(400)
                        board.advance()
                    }
            }
        }
    }
    BoxWithConstraints(Modifier.fillMaxSize().background(practiceColors.canvas)) {
        val w = maxWidth
        val h = maxHeight
        val tablet = w >= 768.dp
        val numberHeight = (if (largeGame) 280 else if (tablet) 240 else 200).r
        val operatorHeight = (if (largeGame) 200 else if (tablet) 170 else 140).r
        val controlHeight = (if (largeGame) 140 else if (tablet) 120 else 100).r
        val insets = WindowInsets.systemBars.asPaddingValues()
        val deviceHeight =
            h + 44.dp + insets.calculateTopPadding() + insets.calculateBottomPadding()
        val extraTop =
            when {
                largeGame -> w * .1f
                tablet -> w * .08f
                deviceHeight / w > 2f -> 0.dp
                else -> w * .05f
            }
        val shape = RoundedCornerShape((if (smallGame) 12 else 16).r)
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState())) {
            Row(
                Modifier.padding(start = w * .22f + 2.dp, top = 12.dp, bottom = 12.dp),
                horizontalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                repeat(5) { i ->
                    Spacer(
                        Modifier.size(w * .1f, 10.dp)
                            .background(
                                if (i < round.progress) colors.actionText else colors.line,
                                RoundedCornerShape(5.dp),
                            )
                    )
                }
            }
            val ticks = board.ticks
            Box(
                Modifier.height(25.6.dp).padding(start = 10.dp),
                contentAlignment = Alignment.CenterStart,
            ) {
                Text(
                    if (ticks == 0) "" else "${ticks/3600}:${ticks/60%60}:${ticks%60}",
                    style =
                        TextStyle(fontSize = 16.sp, color = practiceColors.text, fontWeight = FontWeight.Medium),
                )
            }
            Column(
                Modifier.fillMaxWidth()
                    .heightIn(min = h + extraTop)
                    .padding(horizontal = w * .03f)
                    .padding(top = extraTop)
            ) {
                repeat(2) { row ->
                    Spacer(Modifier.height(20.r))
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        repeat(2) { col ->
                            val i = row * 2 + col
                            val value = round.values[i]
                            val mod = Modifier.width(w * .94f * .49f).height(numberHeight)
                            if (value == null) Spacer(mod)
                            else {
                                val selected = i == round.selected
                                Box(
                                    mod.shadow(4.r, shape)
                                        .clip(shape)
                                        .background(if (selected) colors.actionSoft else colors.surface)
                                        .clickable { tap(i) }
                                        .padding(bottom = 15.r),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    val disp = roundExpression(value)
                                    val font =
                                        when {
                                            value > 10000 ||
                                                disp.substringAfter('.', "").length > 2 -> 32
                                            value > 100 -> 48
                                            else -> 64
                                        }
                                    Text(
                                        disp,
                                        style =
                                            TextStyle(
                                                fontSize = font.sp,
                                                color = if (selected) colors.actionText else colors.text,
                                                fontWeight = FontWeight.SemiBold,
                                            ),
                                    )
                                }
                            }
                        }
                    }
                }
                Spacer(Modifier.height(50.r))
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    for (op in "+-×÷") {
                        val selected = op == round.operator
                        Box(
                            Modifier.width(w * .94f * .2f)
                                .height(operatorHeight)
                                .shadow(4.r, shape)
                                .clip(shape)
                                .background(if (selected) colors.actionSoft else colors.surface)
                                .clickable { board.state = board.state.selectOperator(op) }
                                .padding(bottom = 15.r),
                            contentAlignment = Alignment.Center,
                        ) {
                            GameText(
                                op.toString(),
                                if (smallGame) 70 else 83,
                                if (selected) colors.actionText else colors.text,
                            )
                        }
                    }
                }
                Spacer(Modifier.height(30.r))
                for (row in listOf(listOf("模式", "重置"), listOf("提示", "玩法"))) {
                    Spacer(Modifier.height(10.dp))
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        for (label in row) Box(
                            Modifier.width(w * .94f * .49f)
                                .height(controlHeight)
                                .shadow(3.r, shape)
                                .clip(shape)
                                .background(colors.surface)
                                .clickable {
                                    if (label == "重置") board.state = board.state.clearBoard()
                                    else dialog = label
                                }
                                .padding(bottom = 15.r),
                            contentAlignment = Alignment.Center,
                        ) {
                            Text(
                                label,
                                style =
                                    TextStyle(
                                        fontSize = 16.sp,
                                        color = practiceColors.text,
                                        fontWeight = FontWeight.Medium,
                                    ),
                            )
                        }
                    }
                }
            }
            if (dialog == "模式")
                Column(
                    Modifier.fillMaxWidth().padding(top = 20.dp, start = 10.dp),
                    verticalArrangement = Arrangement.spacedBy(15.dp),
                ) {
                    for ((i, label) in listOf("正常模式", "挑战模式").withIndex()) Row(
                        Modifier.clickable {
                            if (board.state.hard != (i == 1)) board.changeMode(i == 1)
                            dialog = ""
                        },
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(if (board.state.hard == (i == 1)) "◉" else "○", color = colors.actionText)
                        Text(label, style = TextStyle(fontSize = 16.sp, color = practiceColors.text))
                        Text(
                            if (i == 0) "4个数字均小于10" else "至少有一个数字不小于10",
                            style = TextStyle(fontSize = 12.sp, color = practiceColors.text),
                        )
                    }
                }
        }
        GameToast(board.feedback)
    }
    when (dialog) {
        "玩法" ->
            Message(
                "帮助",
                "把4个整数通过加减乘除运算，使最后的计算结果得到24，每个数字都必须用到且只能用一次。不需连续计算，选中状态再点一下或者直接点别的数字即可取消。",
            ) {
                dialog = ""
            }
        "提示" ->
            PracticeActionDialog(
                "解题提示",
                round.question.hint,
                listOf(PracticeAction("我知道了", { dialog = "" }, colors.actionText)),
                { dialog = "" },
            )
    }
}

private fun roundExpression(value: Double): String {
    val raw = jsDisplay(value)
    val fraction = raw.substringAfter('.', "")
    return when {
        fraction.length <= 2 -> raw
        fraction.startsWith("000") -> raw.substringBefore('.')
        else -> value.fixed(3)
    }
}
