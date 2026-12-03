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
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import astraploy.arithmetic.fixed
import astraploy.gameDestinations
import astraploy.platform.*
import astraploy.routeOptions
import astraploy.ui.*
import kotlinx.coroutines.delay
import kotlinx.serialization.json.*

private val groups =
    linkedMapOf(
        "找数能力" to listOf("舒尔特方格", "滚动舒尔特", "文字找茬"),
        "推理能力" to listOf("数独", "猜数字", "24点"),
        "工作记忆" to listOf("瞬间记忆", "闪电心算"),
        "注意力" to listOf("斯特鲁普", "图形旋转"),
    )

@Composable
internal fun ThinkingScreen(home: () -> Unit, storage: PracticeStore, route: String? = null) {
    val path = route.orEmpty().substringBefore('?').trimStart('/')
    val options = remember(route) { routeOptions(route) }
    val initial = gameDestinations[path].orEmpty()
    var game by remember { mutableStateOf(initial) }
    var level by remember {
        mutableIntStateOf(
            when (path) {
                "pages/game/game" -> options["level"]?.toIntOrNull()?.coerceIn(3, 9) ?: 5
                "pages/youxi/zhaocha/zhaocha" ->
                    options["difficulty"]?.toIntOrNull()?.coerceIn(1, 12) ?: 3
                "pages/shudu/game/game" -> options["name"]?.toIntOrNull()?.coerceIn(1, 4) ?: 4
                "pages/youxi/immediate/game/game" ->
                    options["name"]?.toIntOrNull()?.coerceIn(0, 6) ?: 0
                "pages/youxi/memory/game/game",
                "pages/guessnum/game/game",
                "pages/twentyfour/index",
                "pages/twentyfour/success" -> 0
                else -> -1
            }
        )
    }
    var twentyFourBack by remember { mutableStateOf<(() -> Unit)?>(null) }
    var twentyFourResult by remember { mutableStateOf(path == "pages/twentyfour/success") }
    var memoryUsedSeconds by remember(level, game) { mutableIntStateOf(0) }
    var round by remember { mutableIntStateOf(0) }
    val back = {
        if (game == "24点" && twentyFourBack != null) twentyFourBack?.invoke()
        else if (level >= 0 && game != "24点") level = -1
        else if (game.isNotEmpty() && game != initial) {
            level = -1
            game = ""
        } else home()
        Unit
    }
    PracticeBackHandler(true, back)
    val minimal = storage.get("home_style")?.trim('"') == "minimal"
    val shareText =
        when (game) {
            "舒尔特方格" ->
                (if (level < 0) "舒尔特方格" else "舒尔特方格训练") +
                    "\nastraploy://practice?route=%2Fpages%2Findex%2Findex"
            "24点" -> "24点\nastraploy://practice?route=%2Fpages%2Fhome%2Fhome"
            "数独",
            "瞬间记忆",
            "滚动舒尔特",
            "猜数字" -> "星策 AstraPloy\nastraploy://practice?route=%2Fpages%2Fhome%2Fhome"
            else -> "星策 AstraPloy"
        }
    Box(Modifier.fillMaxSize()) {
        val themed = level < 0 || game in listOf("图形旋转", "闪电心算", "斯特鲁普")
        val style = storage.get("home_style")?.trim('"')
        val title =
            when {
                themed && minimal && game !in listOf("数独", "猜数字") -> ""
                game.isEmpty() -> "思维能力训练"
                level >= 0 && game == "瞬间记忆" -> memoryLevels[level]
                level >= 0 && game in listOf("舒尔特方格", "数独", "文字找茬", "滚动舒尔特") -> "星策"
                game == "24点" && twentyFourResult -> "星策"
                else -> game
            }
        V93Page(title, back, shareText) {
            BoxWithConstraints(Modifier.fillMaxSize()) {
                CompositionLocalProvider(ScreenWidth provides maxWidth) {
                    if (game.isEmpty()) {
                        ThinkingGroups(style) { name ->
                            game = name
                            round = 0
                            if (name == "24点") level = 0
                        }
                    } else if (game == "斯特鲁普") StroopGame(0, storage, back)
                    else if (level < 0)
                        ThinkingChooser(game, storage) {
                            level = it
                            round = 0
                        }
                    else
                        key(game, level, round) {
                            val replay = {
                                round++
                                Unit
                            }
                            when (game) {
                                "舒尔特方格" -> Schulte(level, storage, replay, back, options["pk"])
                                "滚动舒尔特" -> Rolling(storage, replay, round > 0)
                                "文字找茬" -> Characters(level, storage, replay)
                                "瞬间记忆" ->
                                    MemoryGame(level, storage, replay, back, memoryUsedSeconds) {
                                        memoryUsedSeconds = it
                                    }
                                "猜数字" -> Guess()
                                "闪电心算" -> Lightning(level, storage, replay, back)
                                "数独" -> SudokuGame(level, replay, back)
                                "24点" ->
                                    TwentyFourGame(
                                        home,
                                        if (path == "pages/twentyfour/success")
                                            options["params"].orEmpty()
                                        else null,
                                        { twentyFourBack = it },
                                    ) {
                                        twentyFourResult = it
                                    }
                                "图形旋转" -> RotationGame(level, storage, back)
                            }
                        }
                }
            }
        }
    }
}

@Composable
private fun ThinkingGroups(style: String?, choose: (String) -> Unit) {
    val compact = smallGame
    val minimal = style == "minimal"
    val colors = practiceColors
    val fg = colors.text
    val fill = colors.canvas
    val tablet = ScreenWidth.current >= 768.dp
    Column(
        Modifier.fillMaxSize()
            .background(fill)
            .verticalScroll(rememberScrollState())
            .padding(
                horizontal = (if (compact) 32 else if (tablet) 60 else 40).r,
                vertical = (if (compact) 40 else if (tablet) 64 else 48).r,
            )
    ) {
        if (minimal) {
            HorizontalDivider(thickness = 1.r, color = colors.line)
            groups.values.flatten().forEach { name ->
                Row(
                    Modifier.fillMaxWidth()
                        .clickable { choose(name) }
                        .padding(horizontal = 40.r, vertical = 30.r),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    GameText(name, 32, colors.text)
                    GameText(">", 28, colors.muted)
                }
                HorizontalDivider(thickness = 1.r, color = colors.line)
            }
        } else {
            Spacer(Modifier.height(20.r))
            GameText("思维能力训练", if (compact) 40 else if (tablet) 52 else 44, fg, FontWeight.Medium)
            Spacer(Modifier.height(48.r))
            groups.forEach { (title, names) ->
                val titleSize = if (compact) 28 else if (tablet) 34 else 30
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Spacer(
                        Modifier.size(6.r, titleSize.r * 1.6f)
                            .background(colors.action)
                    )
                    GameText(
                        title,
                        titleSize,
                        colors.secondary,
                        FontWeight.Medium,
                        Modifier.padding(start = 16.r),
                    )
                }
                Spacer(Modifier.height(20.r))
                Row(
                    Modifier.fillMaxWidth(),
                    horizontalArrangement =
                        Arrangement.spacedBy((if (compact) 12 else if (tablet) 20 else 16).r),
                ) {
                    names.forEach { name ->
                        val size = if (compact) 26 else if (tablet) 32 else 28
                        GameTile(
                            name,
                            Modifier.weight(1f)
                                .height((if (compact) 98 else if (tablet) 124 else 109).r),
                            colors.surface,
                            fg,
                            size,
                            10,
                            weight = FontWeight.Medium,
                        ) {
                            choose(name)
                        }
                    }
                    repeat((if (tablet) 4 else 3) - names.size) { Spacer(Modifier.weight(1f)) }
                }
                Spacer(Modifier.height(40.r))
            }
            Spacer(Modifier.height(120.r))
        }
    }
}

internal fun decimalSeconds(ms: Long, places: Int): String = (ms / 1000.0).fixed(places)

private fun readPrimitive(storage: PracticeStore, key: String) =
    runCatching { Json.parseToJsonElement(storage.get(key) ?: "null") as? JsonPrimitive }
        .getOrNull()

@Composable
private fun Schulte(
    level: Int,
    store: PracticeStore,
    replay: () -> Unit,
    back: () -> Unit,
    pk: String?,
) {
    val board = remember { schulteGrid(level, GameRandom()) }
    var count by remember { mutableIntStateOf(3) }
    var current by remember { mutableIntStateOf(0) }
    var elapsed by remember { mutableLongStateOf(0) }
    var help by remember { mutableStateOf(false) }
    val key = level.toString()
    val opponent =
        remember(pk) {
            pk?.let {
                runCatching { SchulteScore.parse(Json.parseToJsonElement(it).jsonObject["score"]) }
                    .getOrNull()
            }
        }
    var score by remember { mutableStateOf(SchulteScore.load(store.get(key))) }
    val done = current == board.size
    LaunchedEffect(done) {
        if (done) return@LaunchedEffect
        repeat(3) {
            delay(1000)
            count--
        }
        val start = nowMillis()
        while (true) {
            delay(33)
            elapsed = nowMillis() - start
        }
    }
    val colors = practiceColors
    val slate = colors.text
    val panel = colors.surface
    val panelShape = RoundedCornerShape(12.r)
    val display = decimalSeconds(elapsed, 3)
    val best = astraploy.arithmetic.jsDisplay(score.best) + "s"
    val today = astraploy.arithmetic.jsDisplay(score.today) + "s"
    Box(Modifier.fillMaxSize().background(practiceColors.canvas)) {
        Column(Modifier.fillMaxSize()) {
            Row(
                Modifier.fillMaxWidth().background(panel, panelShape).padding(20.r),
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                for ((label, value) in
                    listOf("训练用时" to display, "当前进度" to "$current/${board.size}")) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        GameText(label, 24, slate)
                        Spacer(Modifier.height(4.r))
                        GameText(value, 36, slate, FontWeight.Medium)
                    }
                }
            }
            Spacer(Modifier.height(30.r))
            Box(
                Modifier.fillMaxWidth().weight(1f).background(panel, panelShape),
                contentAlignment = Alignment.Center,
            ) {
                if (count > 0)
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        GameText("训练即将开始", 32, slate)
                        Spacer(Modifier.height(20.r))
                        GameText(count.toString(), 80, slate, FontWeight.SemiBold)
                    }
                else
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        val side = listOf(150, 140, 120, 100, 90, 80, 70)[level - 3].r
                        val font = listOf(80, 80, 75, 65, 60, 50, 45)[level - 3]
                        board.chunked(level).forEach { row ->
                            Row(Modifier.padding(bottom = 10.r)) {
                                row.forEach { number ->
                                    GameTile(
                                        number.toString(),
                                        Modifier.padding(4.r).size(side),
                                        if (number == current) Color(0xff27ae60) else Color.White,
                                        if (number == current) Color.White else Color(0xff111111),
                                        font,
                                        8,
                                        2,
                                    ) {
                                        if (!done && number == current + 1) {
                                            current++
                                            if (current == board.size) {
                                                score = score.finish(elapsed / 1000.0, opponent)
                                                store.put(key, score.record())
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
            }
            Spacer(Modifier.height(10.r))
            Column(Modifier.fillMaxWidth().background(panel, panelShape).padding(20.r)) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceAround) {
                    for ((name, value) in listOf("历史最佳" to best, "今日最佳" to today)) Row(
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        GameText(name, 24, slate)
                        GameText(value, 36, slate, FontWeight.Medium)
                    }
                }
                Spacer(Modifier.height(20.r))
                HorizontalDivider(color = slate.copy(alpha = .1f), thickness = 2.r)
                Spacer(Modifier.height(20.r))
                Row(horizontalArrangement = Arrangement.spacedBy(20.r)) {
                    GameTile(
                        "训练说明",
                        Modifier.weight(1f).height(85.r),
                        colors.fill,
                        slate,
                        28,
                        8,
                        2,
                    ) {
                        help = true
                    }
                    GameTile(
                        "重新训练",
                        Modifier.weight(1f).height(85.r),
                        if (count == 0) colors.action else colors.fill,
                        if (count == 0) colors.onAction else colors.muted,
                        font = 28,
                        radius = 8,
                    ) {
                        if (count == 0) replay()
                    }
                    GameTile(
                        "结束训练",
                        Modifier.weight(1f).height(85.r),
                        colors.fill, colors.danger,
                        font = 28,
                        radius = 8,
                        click = back,
                    )
                }
            }
        }
        if (done) PracticeActionDialog(
            "训练完成", "",
            listOf(PracticeAction("再次训练", replay), PracticeAction("完成训练", back)),
            onCancel = back,
        ) {
            listOf("本次用时" to (display + "s"), "历史最佳" to best, "今日最佳" to today).forEach { (label, value) ->
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    GameText(label, 28, colors.secondary)
                    GameText(value, 32, colors.text)
                }
            }
        }
    }
    if (help) Message("训练说明", "按顺序从 1 选到 ${board.size}") { help = false }
}

@Composable
private fun Rolling(store: PracticeStore, replay: () -> Unit, restarted: Boolean) {
    var start by remember { mutableStateOf(restarted) }
    var notice by remember { mutableStateOf(if (restarted) "" else "help") }
    val toast = remember { GameFeedback() }

    val board = remember { RollingBoard(GameRandom()) }
    var score by remember { mutableIntStateOf(0) }
    var ticks by remember { mutableIntStateOf(0) }
    val best = remember { readPrimitive(store, "dian_record")?.intOrNull ?: 0 }
    LaunchedEffect(start) {
        if (!start) return@LaunchedEffect
        repeat(60) {
            delay(500)
            ticks++
        }
        notice = "finish"
        if (score > best) {
            store.put("dian_record", score.toString())
            toast.show("新纪录！")
        }
    }
    val width = ScreenWidth.current
    val compact = width < 375.dp
    val side =
        when {
            largeGame -> 200
            width >= 768.dp -> 180
            compact -> 130
            else -> 150
        }
    val font =
        when {
            largeGame -> 60
            width >= 768.dp -> 54
            compact -> 40
            else -> 46
        }
    Column(
        Modifier.fillMaxSize().background(practiceColors.canvas).padding(top = 50.r),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        val textSize = if (smallGame) 28 else if (largeGame) 36 else 32
        Row(Modifier.fillMaxWidth(.92f), horizontalArrangement = Arrangement.SpaceBetween) {
            for ((label, value, unit) in
                listOf(
                    Triple("当前得分：", score.toString(), "分"),
                    Triple("已用时：", astraploy.arithmetic.jsDisplay(ticks * .5), "秒"),
                )) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    GameText(label, textSize)
                    GameText(value, textSize, practiceColors.success, FontWeight.Bold, Modifier.width(70.r))
                    GameText(unit, textSize)
                }
            }
        }
        Spacer(Modifier.height(20.r))
        val columns = ((width * .92f) / side.r).toInt().coerceAtLeast(1)
        (0 until 16).chunked(columns).forEach { indices ->
            Row(Modifier.fillMaxWidth(.92f), horizontalArrangement = Arrangement.SpaceBetween) {
                indices.forEach { i ->
                    GameTile(
                        if (start) board.numbers[i].toString() else "",
                        Modifier.size(side.r),
                        if (start) Color(board.colors[i]) else Color(0xff1a3d2e), Color.White,
                        font = font,
                    ) {
                        if (start && ticks < 60) {
                            board.tap(i)
                            score = board.next - 1
                        }
                    }
                }
            }
            Spacer(Modifier.height((if (smallGame) 15 else 20).r))
        }
        if (best > 0 && start) GameText("最高记录：${best}分", 30, practiceColors.muted)
    }
    if (notice.isNotEmpty()) {
        val help = notice == "help"
        PracticeActionDialog(
            if (help) "玩法说明" else "时间到",
            if (help) "在30秒内按数字从小到大的顺序快速点击方格，每格得1分" else "在30秒内你完成了${score}分",
            listOf(
                PracticeAction(
                    if (help) "马上开始" else "重新开始",
                    {
                        notice = ""
                        if (help) start = true else replay()
                    },
                )
            ),
            onCancel = { notice = "" },
        )
    }
    GameToast(toast)
}

@Composable
private fun Characters(level: Int, store: PracticeStore, replay: () -> Unit) {
    val board = remember { CharacterBoard.generate(level, GameRandom()) }
    var ticks by remember { mutableIntStateOf(0) }
    var selected by remember { mutableIntStateOf(-1) }
    var found by remember { mutableStateOf(false) }
    val toast = remember { GameFeedback() }
    var hint by remember { mutableIntStateOf(0) }
    LaunchedEffect(selected) {
        if (selected < 0)
            while (true) {
                delay(100)
                ticks++
            }
    }
    LaunchedEffect(hint) {
        if (hint > 0) {
            delay(500)
            hint = 0
        }
    }
    fun choose(index: Int) {
        if (selected < 0) {
            selected = index
            found = index == board.index && hint == 0
            toast.show((if (found) "找到了！用时" else "错了，用时") + decimalSeconds(ticks * 100L, 2) + "秒")
            if (found) {
                val key = "zhaocha_record_$level"
                val best = readPrimitive(store, key)?.doubleOrNull ?: 0.0
                val time = ticks / 10.0
                if (best == 0.0 || time < best) store.put(key, time.toString())
            }
        }
    }
    val w = ScreenWidth.current
    val font =
        when {
            largeGame -> 48
            w >= 768.dp -> 40
            w < 375.dp -> 28
            else -> 32
        }
    val boardWidth =
        when {
            largeGame -> 800
            w >= 768.dp -> 700
            w < 375.dp -> 520
            else -> 600
        }
    val boardView: @Composable () -> Unit = {
        Column(
            Modifier.width(boardWidth.r)
                .shadow(3.r, RoundedCornerShape(8.r))
                .background(Color.White)
                .border(3.r, Color(0xff1a3d2e), RoundedCornerShape(8.r))
                .padding(3.r)
        ) {
            repeat(level) { row ->
                Row {
                    repeat(level) { col ->
                        val i = row * level + col
                        Box(
                            Modifier.weight(1f)
                                .border(1.r, Color(0xffe0e0e0))
                                .clickable { choose(i) }
                                .padding(vertical = font.r / 8f),
                            contentAlignment = Alignment.Center,
                        ) {
                            val marked = hint > 0 && i == board.index
                            GameText(
                                if (i == board.index) board.hidden else board.background,
                                font,
                                if (marked) Color(0xffff4c4c) else Color(0xff1a3d2e),
                                if (marked) FontWeight.Bold else FontWeight.Normal,
                            )
                        }
                    }
                }
            }
        }
    }
    val buttons: @Composable () -> Unit = {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Row(horizontalArrangement = Arrangement.spacedBy(30.r)) {
                val button =
                    Modifier.size((if (smallGame) 180 else 200).r, (if (smallGame) 70 else 80).r)
                GameTile("重来", button, practiceColors.action, font = if (smallGame) 28 else 30, click = replay)
                GameTile("提示", button, practiceColors.fill, practiceColors.text, font = if (smallGame) 28 else 30) {
                    if (selected < 0) hint++
                }
            }
            if (selected >= 0)
                GameText(
                    (if (found) "找到了！用时 " else "点错一次就失败了，用时 ") +
                        decimalSeconds(ticks * 100L, 2) +
                        " 秒",
                    32,
                    if (found) practiceColors.success else practiceColors.danger,
                    FontWeight.SemiBold,
                    Modifier.padding(top = 20.r),
                )
        }
    }
    BoxWithConstraints(
        Modifier.fillMaxSize().background(practiceColors.canvas),
        contentAlignment = Alignment.Center,
    ) {
        if (maxWidth > maxHeight)
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceAround) {
                boardView()
                buttons()
            }
        else
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Spacer(Modifier.height(20.r))
                boardView()
                Spacer(Modifier.height(30.r))
                buttons()
            }
        GameToast(toast)
    }
}

@Composable
private fun MemoryGame(
    level: Int,
    store: PracticeStore,
    replay: () -> Unit,
    back: () -> Unit,
    usedSeconds: Int,
    recordTick: (Int) -> Unit,
) {
    val toast = remember { GameFeedback() }
    val board = remember { MemoryBoard(level, GameRandom()) }
    var correct by remember { mutableIntStateOf(0) }
    var errorsLeft by remember { mutableIntStateOf(3) }
    var result by remember { mutableStateOf<Boolean?>(null) }
    var seconds by remember { mutableIntStateOf(0) }
    var reset by remember { mutableStateOf(false) }
    LaunchedEffect(result) {
        if (result == null) {
            while (seconds < 119) {
                delay(1000)
                seconds++
                recordTick(seconds)
            }
            delay(1000)
            board.timeout()
            result = board.finished
        }
    }
    fun choose(i: Int) {
        if (result == null) {
            board.tap(i)
            correct = board.correct
            errorsLeft = board.errorsLeft
            result = board.finished
            if (board.finished != null) toast.show(if (board.finished == true) "挑战成功！" else "挑战失败")
            else if (board.attempts.lastOrNull()?.correct == false)
                toast.show("错了！剩余机会：" + errorsLeft)
            if (board.finished == true) {
                val key = "immediate_record_${memoryLevels[level]}"
                val old = readPrimitive(store, key)?.intOrNull ?: 0
                if (old == 0 || usedSeconds < old) store.put(key, usedSeconds.toString())
            }
        }
    }
    val compact = smallGame
    val side = board.side
    val gap = (if (compact) 8 else 10).r
    val size = ScreenWidth.current * (if (largeGame) .7f else if (compact) .92f else .86f) + gap * 2
    val font =
        when (side) {
            3 -> if (compact) 120 else 140
            4 -> if (compact) 100 else 120
            5 -> if (compact) 70 else 90
            else -> 70
        }
    Box(Modifier.fillMaxSize().background(practiceColors.canvas).padding(top = 30.r)) {
        if (result == null)
            GameText(
                "剩余乱猜机会：$errorsLeft",
                30,
                practiceColors.muted,
                FontWeight.Medium,
                Modifier.padding(start = 20.r, top = 10.r),
            )
        Column(Modifier.fillMaxSize(), horizontalAlignment = Alignment.CenterHorizontally) {
            if (result == null) {
                Spacer(Modifier.height(80.r))
                Box(
                    Modifier.size((if (compact) 300 else 360).r, (if (compact) 70 else 90).r)
                        .background(practiceColors.surface, RoundedCornerShape(12.r)),
                    contentAlignment = Alignment.Center,
                ) {
                    GameText("数字 ${board.order[correct]}", if (compact) 48 else 60, practiceColors.text)
                }
                Spacer(Modifier.height(50.r))
            } else {
                GameText(
                    if (result == true) "挑战成功！" else "挑战失败",
                    if (compact) 40 else 48,
                    if (result == true) practiceColors.success else practiceColors.danger,
                    FontWeight.SemiBold,
                    Modifier.padding(top = 40.r, bottom = 30.r),
                )
            }
            Column(
                Modifier.size(size).background(Color(0xff1a3d2e), RoundedCornerShape(12.r)).padding(gap),
                verticalArrangement = Arrangement.spacedBy(gap),
            ) {
                repeat(side) { row ->
                    Row(Modifier.weight(1f), horizontalArrangement = Arrangement.spacedBy(gap)) {
                        repeat(side) { col ->
                            val i = row * side + col
                            val attempt = board.attempts.firstOrNull { it.index == i }
                            val shown =
                                result != null ||
                                    (correct == 0 && seconds < board.hideAt) ||
                                    board.attempts.any { it.index == i && it.correct }
                            val fill =
                                if (result == null) Color.White
                                else if (attempt?.correct == true) Color(0xffd2f3d6) else Color(0xffffe6e6)
                            Box(
                                Modifier.weight(1f)
                                    .fillMaxHeight()
                                    .background(fill, RoundedCornerShape(8.r))
                                    .clickable { choose(i) },
                                contentAlignment = Alignment.Center,
                            ) {
                                if (shown)
                                    GameText(
                                        board.board[i].toString(),
                                        if (result == null) font else if (compact) 50 else 70,
                                        Color(0xff1a3d2e),
                                        if (result == null) FontWeight.Normal
                                        else FontWeight.SemiBold,
                                    )
                                if (result != null && attempt?.correct == true)
                                    GameText(
                                        attempt.order.toString(),
                                        if (compact) 16 else 20,
                                        Color(0xff178526),
                                        modifier =
                                            Modifier.align(Alignment.BottomEnd)
                                                .padding(end = 8.r, bottom = 4.r),
                                    )
                            }
                        }
                    }
                }
            }
            val resetClick = {
                board.resetErrors()
                errorsLeft = board.errorsLeft
                reset = true
            }
            if (result == null)
                Row(
                    Modifier.fillMaxWidth(if (compact) .92f else .88f).padding(top = 35.r),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    GameText("时间消耗：" + gameTime(seconds), 30)
                    GameTile(
                        "重置",
                        Modifier.size(150.r, 60.r),
                        practiceColors.action,
                        font = 28,
                        click = resetClick,
                    )
                }
            else {
                Row(
                    Modifier.padding(top = 50.r, bottom = 30.r),
                    horizontalArrangement = Arrangement.spacedBy((if (compact) 40 else 60).r),
                ) {
                    for ((label, value) in
                        listOf("用时" to gameTime(seconds), "完成" to "$correct/${board.board.size}") +
                            if (result == false) listOf("剩余机会" to errorsLeft.toString())
                            else emptyList()) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            GameText(label, 24, practiceColors.muted)
                            Spacer(Modifier.height(8.r))
                            GameText(value, if (compact) 30 else 36, practiceColors.text, FontWeight.SemiBold)
                        }
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(30.r)) {
                    GameTile("再来一次", Modifier.size(200.r, 80.r), practiceColors.action, click = resetClick)
                    GameTile("返回选关", Modifier.size(200.r, 80.r), practiceColors.fill, practiceColors.text, click = back)
                }
            }
        }
    }
    GameToast(toast)
    if (reset) PracticeDialog("提示", "你确定需要重置吗？", "确定", replay) { reset = false }
}
