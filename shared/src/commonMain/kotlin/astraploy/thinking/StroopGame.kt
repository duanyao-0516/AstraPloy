package astraploy.thinking

import astraploy.ui.practiceColors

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
import androidx.compose.ui.draw.scale
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.LineHeightStyle
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import astraploy.platform.PracticeStore
import astraploy.platform.nowMillis
import astraploy.ui.PracticeToast
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.serialization.json.*

private val inks =
    listOf(
        Color.Red,
        Color.Blue,
        Color.Green,
        Color(0xffffe135),
        Color(0xff800080),
        Color(0xffffa500),
    )

internal class StroopRecords(private val store: PracticeStore) {
    private val slots =
        (store
                .get("stroop_best_records")
                ?.let { runCatching { Json.parseToJsonElement(it) as? JsonArray }.getOrNull() }
                ?.toMutableList() ?: MutableList(9) { JsonNull })
            .toMutableList()

    fun best(level: Int): Long? {
        val old = slots.getOrNull(level - 1) as? JsonObject ?: return null
        return time(old).takeIf { accuracy(old) == 100.0 }
    }

    private fun accuracy(old: JsonObject) =
        (old["accuracy"] as? JsonPrimitive)?.doubleOrNull ?: Double.NaN

    private fun time(old: JsonObject) = (old["time"] as? JsonPrimitive)?.longOrNull

    fun submit(level: Int, score: Int, streak: Int, rate: Int, elapsed: Long): Boolean {
        if (level == 9 && rate != 100) return false
        val previous = slots.getOrNull(level - 1) as? JsonObject
        val betterTime = previous?.let(::time)?.let { elapsed < it } == true
        if (
            previous != null &&
                !(when (level) {
                    8,
                    9 -> betterTime
                    else ->
                        rate > accuracy(previous) ||
                            rate.toDouble() == accuracy(previous) && betterTime
                })
        )
            return false
        while (slots.size < level) slots.add(JsonNull)
        slots[level - 1] = buildJsonObject {
            if (level == 9) {
                put("time", elapsed)
                put("accuracy", rate)
            } else {
                put("accuracy", rate)
                put("time", elapsed)
                if (level == 8) put("score", score) else put("streak", streak)
            }
        }
        // The memory result writes a separate key, while the selection page reads the underscored
        // key.
        store.put(
            if (level == 9) "stroopBestRecords" else "stroop_best_records",
            JsonArray(slots).toString(),
        )
        return true
    }
}

private enum class StroopPhase {
    LEVELS,
    INSTRUCTIONS,
    PLAY,
    MEMORIZE,
    RECALL,
    RESULT,
}

@Composable
internal fun StroopGame(level: Int, store: PracticeStore, back: () -> Unit) {
    val style = store.get("home_style")?.trim('"')
    val colors = practiceColors
    // Preserve the backdrop for color-discrimination stimuli alongside the original word inks.
    val stimulus = when (style) {
        "minimal" -> Color(0xfff5f5f5)
        "night" -> Color(0xff1a1a1a)
        else -> Color(0xffd2f3d6)
    }
    val generator = remember { StroopGenerator() }
    val records = remember { StroopRecords(store) }
    val scope = rememberCoroutineScope()
    var currentLevel by remember { mutableIntStateOf(level) }
    var phase by remember { mutableStateOf(StroopPhase.LEVELS) }
    var question by remember { mutableStateOf<StroopQuestion?>(null) }
    var memory by remember { mutableStateOf<StroopMemory?>(null) }
    var index by remember { mutableIntStateOf(0) }
    var progress by remember { mutableFloatStateOf(1f) }
    var memoryScore by remember { mutableIntStateOf(0) }
    val answers = remember { mutableStateListOf<String>() }
    var start by remember { mutableLongStateOf(0L) }
    var counts by remember { mutableStateOf(StroopScore()) }
    var millis by remember { mutableLongStateOf(0L) }
    var rate by remember { mutableIntStateOf(0) }
    var locked by remember { mutableStateOf(false) }
    var feedback by remember { mutableStateOf("") }
    var notification by remember { mutableIntStateOf(0) }
    var toastDuration by remember { mutableLongStateOf(300L) }
    fun notify(text: String, duration: Long = 300L) {
        toastDuration = duration
        feedback = text
        notification++
    }
    LaunchedEffect(notification) {
        if (feedback.isNotEmpty()) {
            delay(toastDuration)
            feedback = ""
        }
    }
    var picked by remember { mutableIntStateOf(-1) }
    val eliminated = remember { mutableStateListOf<Int>() }

    fun begin(chosen: Int) {
        currentLevel = chosen
        locked = false
        feedback = ""
        if (chosen == 9) {
            phase = StroopPhase.INSTRUCTIONS
            return
        }
        start = nowMillis()
        counts = counts.start(chosen)
        if (chosen == 8) {
            picked = -1
            eliminated.clear()
        }
        question = generator.question(chosen)
        phase = StroopPhase.PLAY
    }

    fun finish() {
        if (phase == StroopPhase.RESULT) return
        millis = nowMillis() - start
        rate =
            when (currentLevel) {
                8 -> 100
                9 -> memoryScore * 20
                else -> counts.score * 10
            }
        if (records.submit(currentLevel, counts.score, counts.bestStreak, rate, millis))
            notify("新纪录！", 1500L)
        phase = StroopPhase.RESULT
        locked = false
    }

    fun submit(choice: String) {
        if (locked || phase != StroopPhase.PLAY) return
        val correct = choice == question?.answer
        locked = true
        counts = counts.answer(correct)
        notify(if (correct) "正确！" else "错误！")
        if (counts.total >= 10) finish()
        else
            scope.launch {
                delay(300)
                question = generator.question(currentLevel)
                locked = false
                feedback = ""
            }
    }

    fun pair(index: Int) {
        val words = question?.words ?: return
        if (phase != StroopPhase.PLAY || index in eliminated) return
        if (picked == -1) {
            picked = index
            return
        }
        val first = picked
        picked = -1
        if (first == index) return
        if (!words[first].pairs(words[index])) {
            notify("配对失败")
            return
        }
        eliminated.add(first)
        eliminated.add(index)
        counts = counts.copy(score = counts.score + 1)
        notify("配对成功！")
        scope.launch {
            delay(300)
            if (phase == StroopPhase.PLAY && currentLevel == 8) {
                val left = words.indices.filterNot(eliminated::contains)
                if (
                    left.indices.none { i ->
                        ((i + 1)..left.lastIndex).any { j -> words[left[i]].pairs(words[left[j]]) }
                    }
                )
                    finish()
            }
        }
    }

    LaunchedEffect(level) { if (level in 1..9) begin(level) }
    LaunchedEffect(phase) {
        if (phase == StroopPhase.MEMORIZE) {
            for (i in 0..4) {
                index = i
                progress = 1f
                val deadline = nowMillis() + 2000
                while (true) {
                    val remaining = deadline - nowMillis()
                    if (remaining <= 0) break
                    delay(minOf(40L, remaining))
                    progress = ((deadline - nowMillis()).coerceAtLeast(0L) / 2000f).coerceAtMost(1f)
                }
            }
            index = 0
            start = nowMillis()
            phase = StroopPhase.RECALL
        }
    }
    fun memoryAnswer(choice: String) {
        val game = memory ?: return
        if (locked) return
        locked = true
        answers.add(choice)
        if (choice == game.questions[index].answer) {
            memoryScore++
            notify("答对了！")
        } else notify("答错了")
        if (index == 4) {
            millis = nowMillis() - start
            rate = memoryScore * 20
            records.submit(9, counts.score, counts.bestStreak, rate, millis)
        }
        scope.launch {
            delay(300)
            if (index == 4) phase = StroopPhase.RESULT else index++
            feedback = ""
            locked = false
        }
    }
    BoxWithConstraints(Modifier.fillMaxSize()) {
        val palette = StroopPaint(colors.surface, colors.text, colors.canvas, colors.secondary, colors.fill)
        val h = maxHeight
        CompositionLocalProvider(StroopWidth provides maxWidth, StroopPalette provides palette) {
            key(phase) {
                Column(
                    Modifier.fillMaxSize()
                        .background(palette.base)
                        .verticalScroll(rememberScrollState())
                        .padding(vertical = 20.sr),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    when (phase) {
                        StroopPhase.LEVELS -> StroopLevels(records, style == "minimal", ::begin)
                        StroopPhase.INSTRUCTIONS ->
                            MemoryInstructions {
                                memory = generator.memory()
                                index = 0
                                memoryScore = 0
                                answers.clear()
                                phase = StroopPhase.MEMORIZE
                            }
                        StroopPhase.PLAY ->
                            question?.let { q ->
                                ScoreBoard(currentLevel, counts)
                                if (currentLevel <= 6) {
                                    WordPanel(currentLevel, q, if (style == "minimal") Color.White else stimulus)
                                    if (q.choices.size == 2)
                                        BinaryAnswers("一致", "不一致", !locked) { submit(it) }
                                    else {
                                        Column(
                                            Modifier.fillMaxWidth().padding(20.sr),
                                            verticalArrangement = Arrangement.spacedBy(20.sr),
                                        ) {
                                            q.choices.chunked(3).forEach { row ->
                                                Row(
                                                    horizontalArrangement =
                                                        Arrangement.spacedBy(20.sr)
                                                ) {
                                                    row.forEach { c ->
                                                        StroopButton(
                                                            c,
                                                            Modifier.weight(1f).height(90.sr),
                                                            enabled = !locked,
                                                            size = 32,
                                                        ) {
                                                            submit(c)
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                    }
                                } else {
                                    SText(
                                        q.prompt,
                                        32,
                                        Modifier.fillMaxWidth().padding(horizontal = 54.sr),
                                        align = TextAlign.Center,
                                        line = 1.5f,
                                    )
                                    SG(if (currentLevel == 8) 40 else 30)
                                    val matching = currentLevel == 8
                                    val cols = if (matching) 8 else 3
                                    val w = StroopWidth.current
                                    val gridWidth =
                                        if (matching) w * .98f else minOf(w * .932f, 700.sr)
                                    val pad = if (matching) 24.sr else 30.sr
                                    val gap = if (matching) 12.sr else 30.sr
                                    val cell = (gridWidth - pad * 2 - gap * (cols - 1)) / cols
                                    Column(
                                        Modifier.offset(
                                                x =
                                                    if (matching) 20.sr - (w - gridWidth) / 2
                                                    else 0.dp
                                            )
                                            .width(gridWidth)
                                            .background(
                                                if (matching) palette.secondary
                                                else Color.Transparent,
                                                RoundedCornerShape(24.sr),
                                            )
                                            .padding(pad),
                                        verticalArrangement = Arrangement.spacedBy(gap),
                                    ) {
                                        q.words.indices.chunked(cols).forEach { row ->
                                            Row(horizontalArrangement = Arrangement.spacedBy(gap)) {
                                                row.forEach { i ->
                                                    val gone = i in eliminated
                                                    Box(
                                                        Modifier.size(cell)
                                                            .scale(if (i == picked) .92f else 1f)
                                                            .then(
                                                                if (!gone)
                                                                    Modifier.shadow(
                                                                        2.sr,
                                                                        RoundedCornerShape(16.sr),
                                                                    )
                                                                else Modifier
                                                            )
                                                            .background(
                                                                when {
                                                                    gone -> Color.Transparent
                                                                    else -> stimulus
                                                                },
                                                                RoundedCornerShape(16.sr),
                                                            )
                                                            .then(
                                                                if (i == picked)
                                                                    Modifier.border(
                                                                        6.sr,
                                                                        if (style == "night")
                                                                            Color.White
                                                                        else if (style == "minimal")
                                                                            Color.Black
                                                                        else Color(0xff3cc51f),
                                                                        RoundedCornerShape(16.sr),
                                                                    )
                                                                else Modifier
                                                            )
                                                            .clickable(enabled = !gone) {
                                                                if (matching) pair(i)
                                                                else submit(i.toString())
                                                            },
                                                        contentAlignment = Alignment.Center,
                                                    ) {
                                                        if (!gone)
                                                            SText(
                                                                stroopColors[q.words[i].text],
                                                                if (matching) 28 else 48,
                                                                fg = inks[q.words[i].color],
                                                                weight =
                                                                    if (matching) FontWeight.Normal
                                                                    else FontWeight.Bold,
                                                            )
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        StroopPhase.MEMORIZE,
                        StroopPhase.RECALL ->
                            memory?.let { game ->
                                ScoreBoard(9, counts)
                                if (phase == StroopPhase.MEMORIZE) {
                                    Column(
                                        Modifier.height(h * .6f),
                                        verticalArrangement = Arrangement.Center,
                                        horizontalAlignment = Alignment.CenterHorizontally,
                                    ) {
                                        SText("第 ${index+1}/5 个词", 24, fg = palette.subtle)
                                        SG(80)
                                        SText(
                                            stroopColors[game.words[index].text],
                                            80,
                                            fg = inks[game.words[index].color],
                                            weight = FontWeight.Bold,
                                        )
                                        SG(40)
                                        Box(
                                            Modifier.width(96.sr)
                                                .height(10.sr)
                                                .background(
                                                    palette.secondary,
                                                    RoundedCornerShape(6.sr),
                                                )
                                        ) {
                                            Spacer(
                                                Modifier.fillMaxWidth(progress)
                                                    .fillMaxHeight()
                                                    .background(practiceColors.actionText)
                                            )
                                        }
                                    }
                                } else
                                    Column(
                                        Modifier.fillMaxWidth()
                                            .padding(horizontal = 60.sr, vertical = 40.sr),
                                        horizontalAlignment = Alignment.CenterHorizontally,
                                    ) {
                                        SText("第 ${index+1}/5 题", 24, fg = palette.subtle)
                                        SG(50)
                                        Box(
                                            Modifier.fillMaxWidth()
                                                .heightIn(min = 168.sr)
                                                .background(palette.face, RoundedCornerShape(16.sr))
                                                .padding(28.sr),
                                            contentAlignment = Alignment.Center,
                                        ) {
                                            SText(
                                                game.questions[index].prompt,
                                                32,
                                                align = TextAlign.Start,
                                                line = 1.5f,
                                            )
                                        }
                                        SG(40)
                                        SText("提示：回忆之前显示的词语颜色和含义", 24, fg = palette.subtle)
                                        SG(20)
                                        BinaryAnswers("正确", "错误", !locked, false, ::memoryAnswer)
                                        SG(40)
                                        SText("当前得分: $memoryScore/5", 32)
                                    }
                            }
                        StroopPhase.RESULT -> {
                            Column(
                                Modifier.fillMaxWidth()
                                    .padding(horizontal = 60.sr, vertical = 40.sr)
                                    .background(palette.face, RoundedCornerShape(16.sr))
                                    .padding(40.sr)
                            ) {
                                SText(
                                    "训练结果",
                                    40,
                                    Modifier.fillMaxWidth(),
                                    weight = FontWeight.Bold,
                                    align = TextAlign.Center,
                                )
                                SG(40)
                                if (currentLevel == 9)
                                    memory?.let { MemoryReview(it, answers.toList(), rate, millis) }
                                else {
                                    if (currentLevel == 8) SText("配对数: ${counts.score}对", 32)
                                    else SText("正确率: ${rate}.0%", 32)
                                    SText("用时: ${decimalSeconds(millis,1)}秒", 32)
                                    if (currentLevel < 8) SText("最大连续正确: ${counts.bestStreak}", 32)
                                }
                                SG(40)
                                StroopButton(
                                    "返回选择难度",
                                    Modifier.fillMaxWidth().height(80.sr),
                                    dark = true,
                                ) {
                                    if (level == 0) phase = StroopPhase.LEVELS else back()
                                }
                            }
                        }
                    }
                }
            }
        }
        PracticeToast(feedback)
    }
}

private data class StroopPaint(
    val face: Color,
    val ink: Color,
    val base: Color,
    val subtle: Color,
    val secondary: Color,
)

private val StroopWidth = staticCompositionLocalOf { 375.dp }
private val StroopPalette = staticCompositionLocalOf {
    StroopPaint(Color.White, Color.Black, Color.White, Color.Gray, Color.LightGray)
}
private val Int.sr: Dp
    @Composable get() = StroopWidth.current * (this / 750f)

@Composable
private fun SG(n: Int) {
    Spacer(Modifier.height(n.sr))
}

@Composable
private fun SText(
    text: String,
    size: Int,
    modifier: Modifier = Modifier,
    fg: Color = StroopPalette.current.ink,
    weight: FontWeight = FontWeight.Normal,
    align: TextAlign = TextAlign.Start,
    line: Float = 1.6f,
) {
    val f = size.sr.value
    Text(
        text,
        modifier,
        color = fg,
        textAlign = align,
        style =
            TextStyle(
                fontSize = f.sp,
                fontWeight = weight,
                lineHeight = (f * line).sp,
                lineHeightStyle =
                    LineHeightStyle(LineHeightStyle.Alignment.Center, LineHeightStyle.Trim.None),
            ),
    )
}

@Composable
private fun StroopButton(
    text: String,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    dark: Boolean = false,
    size: Int = 37,
    click: () -> Unit,
) {
    val p = StroopPalette.current
    Box(
        modifier
            .background(if (dark) practiceColors.action else p.face, RoundedCornerShape(16.sr))
            .clickable(enabled = enabled, onClick = click),
        contentAlignment = Alignment.Center,
    ) {
        SText(text, size, fg = if (dark) practiceColors.onAction else p.ink)
    }
}

@Composable
private fun BinaryAnswers(
    yes: String,
    no: String,
    enabled: Boolean,
    inset: Boolean = true,
    click: (String) -> Unit,
) {
    Row(
        Modifier.fillMaxWidth().padding(horizontal = if (inset) 20.sr else 0.dp),
        horizontalArrangement = Arrangement.SpaceAround,
    ) {
        val w = StroopWidth.current * (if (inset) .426f else .378f)
        StroopButton(yes, Modifier.width(w).height(100.sr), enabled) { click("true") }
        StroopButton(no, Modifier.width(w).height(100.sr), enabled) { click("false") }
    }
}

@Composable
private fun ScoreBoard(level: Int, counts: StroopScore) {
    val p = StroopPalette.current
    Row(
        Modifier.fillMaxWidth().background(p.face, RoundedCornerShape(16.sr)).padding(20.sr),
        horizontalArrangement = Arrangement.SpaceBetween,
    ) {
        if (level == 8) Text("已消除: ${counts.score}对", color = p.ink, fontSize = 16.sp)
        else {
            Text("得分: ${counts.score}/${counts.total}", color = p.ink, fontSize = 16.sp)
            Text("连续正确: ${counts.streak}", color = p.ink, fontSize = 16.sp)
        }
    }
    SG(40)
}

@Composable
private fun WordPanel(level: Int, q: StroopQuestion, stimulus: Color) {
    val p = StroopPalette.current
    Box(
        Modifier.fillMaxWidth()
            .padding(horizontal = 20.sr)
            .height(400.sr)
            .shadow(2.sr, RoundedCornerShape(16.sr))
            .background(
                stimulus,
                RoundedCornerShape(16.sr),
            )
            .then(
                if (stimulus == Color.White)
                    Modifier.border(2.sr, practiceColors.line, RoundedCornerShape(16.sr))
                else Modifier
            ),
        contentAlignment = Alignment.Center,
    ) {
        Column(Modifier.offset(y = (-8).sr), horizontalAlignment = Alignment.CenterHorizontally) {
            val pair = q.words.size > 1
            Row(
                Modifier.fillMaxWidth().padding(horizontal = 40.sr),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = if (pair) Arrangement.SpaceBetween else Arrangement.Center,
            ) {
                q.words.forEach { word ->
                    val framed = word.frame >= 0
                    val size = if (level in listOf(1, 2, 4, 5)) 120 else 80
                    val modifier =
                        when {
                            !framed && pair -> Modifier.weight(1f)
                            !framed -> Modifier
                            level == 6 ->
                                Modifier.width(StroopWidth.current * .336f)
                                    .height(212.sr)
                                    .border(12.sr, inks[word.frame], RoundedCornerShape(16.sr))
                            else ->
                                Modifier.width(if (level == 4) 306.sr else 243.sr)
                                    .height(267.sr)
                                    .border(8.sr, inks[word.frame], RoundedCornerShape(16.sr))
                        }
                    Box(modifier, contentAlignment = Alignment.Center) {
                        SText(
                            stroopColors[word.text],
                            size,
                            fg = inks[word.color],
                            weight = FontWeight.Bold,
                            line = 1.3f,
                        )
                    }
                }
            }
            if (level !in 4..5) SG(if (pair) 30 else 40)
            SText(
                q.prompt,
                32,
                Modifier.fillMaxWidth().padding(horizontal = 40.sr),
                align = TextAlign.Center,
                line = 1.5f,
            )
        }
    }
    SG(40)
}

@Composable
private fun StroopLevels(records: StroopRecords, minimal: Boolean, select: (Int) -> Unit) {
    val p = StroopPalette.current
    val descriptions =
        listOf(
            "颜色一致性判断",
            "颜色与含义判断",
            "双文字关系判断",
            "三重关系判断",
            "带框颜色选择",
            "带框双文字判断",
            "九宫格颜色匹配",
            "配对消除",
            "记忆匹配",
        )
    Column(Modifier.fillMaxWidth().padding(horizontal = 40.sr)) {
        if (minimal) {
            SG(20)
            HorizontalDivider(thickness = 1.sr, color = practiceColors.line)
            (1..9).forEach { lv ->
                Row(
                    Modifier.fillMaxWidth()
                        .clickable { select(lv) }
                        .padding(horizontal = 40.sr, vertical = 30.sr),
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    SText("难度$lv", 32)
                    SText(">", 28, fg = p.subtle)
                }
                HorizontalDivider(thickness = 1.sr, color = practiceColors.line)
            }
        } else {
            SG(40)
            SText("斯特鲁普测试", 44, fg = practiceColors.text, weight = FontWeight.Bold)
            SG(52)
            StroopHeading("规则说明")
            SG(20)
            Column(
                Modifier.fillMaxWidth()
                    .background(p.face, RoundedCornerShape(12.sr))
                    .padding(24.sr),
                verticalArrangement = Arrangement.spacedBy(12.sr),
            ) {
                listOf("屏幕上会显示带有颜色的文字", "需要忽略文字含义，根据文字颜色做出判断", "锻炼抑制干扰信息的能力和注意力控制").forEach {
                    SText(
                        it,
                        28,
                        fg = practiceColors.secondary,
                    )
                }
            }
            SG(80)
            StroopHeading("选择难度")
            SG(20)
            Column(
                Modifier.fillMaxWidth().padding(24.sr),
                verticalArrangement = Arrangement.spacedBy(24.sr),
            ) {
                (1..9).chunked(3).forEach { row ->
                    Row(horizontalArrangement = Arrangement.spacedBy(24.sr)) {
                        row.forEach { lv ->
                            Box(
                                Modifier.weight(1f)
                                    .aspectRatio(1f)
                                    .shadow(3.sr, RoundedCornerShape(20.sr))
                                    .background(p.face, RoundedCornerShape(20.sr))
                                    .clickable { select(lv) },
                                contentAlignment = Alignment.Center,
                            ) {
                                Column(
                                    Modifier.padding(horizontal = 15.sr),
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                ) {
                                    SText("难度$lv", 32, weight = FontWeight.SemiBold, line = 1.4f)
                                    SG(6)
                                    SText(
                                        descriptions[lv - 1],
                                        24,
                                        fg = p.subtle,
                                        align = TextAlign.Center,
                                    )
                                }
                                records.best(lv)?.let { ms ->
                                    SText(
                                        "记录:${(ms/1000.0).toString().removeSuffix(".0")}秒",
                                        18,
                                        Modifier.align(Alignment.BottomCenter)
                                            .padding(bottom = 15.sr)
                                            .background(
                                                practiceColors.fill,
                                                RoundedCornerShape(10.sr),
                                            )
                                            .padding(horizontal = 10.sr, vertical = 4.sr),
                                        practiceColors.success,
                                        line = 1.2f,
                                    )
                                }
                            }
                        }
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(24.sr)) {
                    repeat(2) {
                        Spacer(
                            Modifier.weight(1f)
                                .aspectRatio(1f)
                                .background(
                                    Color.Transparent,
                                    RoundedCornerShape(20.sr),
                                )
                        )
                    }
                    Spacer(Modifier.weight(1f))
                }
            }
        }
    }
}

@Composable
private fun StroopHeading(label: String) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Spacer(Modifier.width(5.sr).height(38.sr).background(practiceColors.actionText))
        Spacer(Modifier.width(11.sr))
        SText(label, 36, fg = practiceColors.text, weight = FontWeight.Bold)
    }
}

@Composable
private fun MemoryInstructions(start: () -> Unit) {
    val p = StroopPalette.current
    Column(
        Modifier.fillMaxWidth().padding(horizontal = 60.sr, vertical = 40.sr),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        SText("记忆连锁判断 - 训练说明", 40, weight = FontWeight.Bold)
        SG(40)
        Column(
            Modifier.fillMaxWidth().background(p.face, RoundedCornerShape(16.sr)).padding(30.sr)
        ) {
            val sections =
                listOf(
                    "训练流程：" to
                        listOf(
                            "1. 屏幕将依次显示5个彩色文字，每个显示2秒",
                            "2. 请记住每个文字的颜色和含义",
                            "3. 之后将出现5道判断题",
                            "4. 判断题将随机考察文字之间的颜色和含义关系",
                        ),
                    "判断类型：" to listOf("• 某个文字的颜色是否与另一个文字的含义一致", "• 某个文字的含义是否与另一个文字的颜色一致"),
                    "评分标准：" to listOf("• 需要全部答对才能创造最佳记录", "• 答题速度越快分数越高"),
                )
            sections.forEach { (heading, items) ->
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Spacer(Modifier.width(6.sr).height(42.sr).background(practiceColors.actionText))
                    Spacer(Modifier.width(10.sr))
                    SText(heading, 32, weight = FontWeight.Bold)
                }
                SG(20)
                items.forEachIndexed { index, it ->
                    SText(it, 28, Modifier.padding(start = 20.sr), p.subtle)
                    if (index != items.lastIndex) SG(10)
                }
                SG(30)
            }
        }
        SG(60)
        Box(
            Modifier.fillMaxWidth(.8f)
                .height(88.sr)
                .shadow(4.sr, RoundedCornerShape(44.sr))
                .background(practiceColors.action, RoundedCornerShape(8.dp))
                .clickable(onClick = start),
            contentAlignment = Alignment.Center,
        ) {
            SText("开始测试", 32, fg = practiceColors.onAction, weight = FontWeight.Bold)
        }
    }
}

@Composable
private fun MemoryReview(game: StroopMemory, answers: List<String>, rate: Int, millis: Long) {
    val p = StroopPalette.current
    Column(
        Modifier.fillMaxWidth()
            .shadow(4.sr, RoundedCornerShape(16.sr))
            .background(p.secondary, RoundedCornerShape(16.sr))
            .padding(30.sr),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        SG(10)
        SText(
            "正确率: ${rate}%",
            36,
            fg = p.ink,
            weight = FontWeight.Bold,
        )
        SG(10)
        SText(
            "用时: ${decimalSeconds(millis,1)}秒",
            36,
            fg = p.ink,
            weight = FontWeight.Bold,
        )
        SG(10)
    }
    SG(30)
    Column(Modifier.fillMaxWidth().background(p.face, RoundedCornerShape(16.sr)).padding(20.sr)) {
        ReviewHeader("记忆内容：")
        Column(verticalArrangement = Arrangement.spacedBy(16.sr)) {
            game.words.forEachIndexed { i, w ->
                Row(
                    Modifier.fillMaxWidth()
                        .background(p.base, RoundedCornerShape(8.sr))
                        .padding(16.sr),
                    horizontalArrangement = Arrangement.spacedBy(16.sr),
                ) {
                    SText("第${i+1}个词：", 28, fg = p.subtle)
                    SText(stroopColors[w.text], 28, fg = inks[w.color])
                    SText("（颜色：${stroopColors[w.color]}）", 28, fg = p.subtle)
                }
            }
        }
        SG(30)
        ReviewHeader("判断题目：")
        Column(verticalArrangement = Arrangement.spacedBy(20.sr)) {
            game.questions.forEachIndexed { i, q ->
                val correct = answers[i] == q.answer
                val accent = if (correct) practiceColors.success else practiceColors.danger
                val fill = accent.copy(alpha = .12f)
                Row(
                    Modifier.fillMaxWidth()
                        .height(IntrinsicSize.Min)
                        .background(fill, RoundedCornerShape(8.sr))
                ) {
                    Spacer(
                        Modifier.width(8.sr)
                            .fillMaxHeight()
                            .background(
                                accent,
                                RoundedCornerShape(topStart = 8.sr, bottomStart = 8.sr),
                            )
                    )
                    Column(Modifier.weight(1f).padding(20.sr)) {
                        SText("第${i+1}题：", 24, fg = p.subtle)
                        SG(8)
                        SText(q.prompt, 28)
                        SG(16)
                        HorizontalDivider(thickness = 2.sr, color = p.ink.copy(alpha = .05f))
                        SG(12)
                        Row(
                            Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                        ) {
                            SText("正确答案：${if(q.answer=="true") "一致" else "不一致"}", 24, fg = p.subtle)
                            SText(
                                "你的答案：${if(answers[i]=="true") "一致" else "不一致"}",
                                24,
                                fg = p.subtle,
                            )
                        }
                    }
                }
            }
        }
        SG(30)
    }
    SG(30)
}

@Composable
private fun ReviewHeader(title: String) {
    SText(title, 32, weight = FontWeight.Bold)
    SG(10)
    HorizontalDivider(thickness = 2.sr, color = StroopPalette.current.secondary)
    SG(20)
}
