package astraploy.reasoning

import astraploy.ui.practiceColors

import androidx.compose.foundation.*
import androidx.compose.foundation.gestures.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.*
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.*
import astraploy.platform.*
import astraploy.resources.Res
import astraploy.resources.reasoning_close
import astraploy.resources.reasoning_delete
import astraploy.resources.reasoning_scratch
import astraploy.ui.PracticeToast
import astraploy.ui.V93Page
import kotlin.math.roundToInt
import kotlinx.coroutines.delay
import kotlinx.serialization.json.*
import org.jetbrains.compose.resources.painterResource

@Composable
internal fun LegacyReasoningScreen(kind: String, store: PracticeStore, back: () -> Unit) {
    val engine = remember { LegacySequenceGenerator() }
    var q by remember(kind) { mutableStateOf(engine.next(kind)) }
    var input by remember(q) { mutableStateOf("") }
    var selected by remember(q) { mutableIntStateOf(-1) }
    var submitted by remember(q) { mutableStateOf(false) }
    var hint by remember(q) { mutableStateOf(false) }
    var message by remember { mutableStateOf("") }
    var requests by remember { mutableIntStateOf(0) }
    val pen = kind == "yinshu" || store.get("isPenMode") == "true"
    val reversed = kind != "yinshu" && store.get("isReversedKeyboard") == "true"
    val fraction = kind == "fenshu"
    val keypad = q.options.isEmpty()
    val toast: (String) -> Unit = {
        message = it
        requests++
    }
    val next = {
        q = engine.next(kind)
        input = ""
        selected = -1
        submitted = false
        hint = false
    }
    val submit: () -> Unit = {
        if (keypad) {
            val typed =
                Regex("""^[+-]?(?:\d+\.?\d*|\.\d+)""")
                    .find(input.trimStart())
                    ?.value
                    ?.toDoubleOrNull()
            toast(if (typed == q.answer.toDoubleOrNull()) "回答正确！" else "回答错误，请再试一次。")
        } else if (selected < 0) {
            if (!fraction) toast("请选择一个答案")
        } else if (!fraction || !submitted) {
            val correct = q.options[selected] == q.answer
            toast(
                if (fraction) {
                    if (correct) "回答正确！" else "回答错误"
                } else if (correct) "答对了！" else "答错了"
            )
            submitted = true
            hint = !fraction
        }
    }
    LaunchedEffect(requests) {
        if (message.isNotEmpty()) {
            delay(if (fraction || message == "请选择一个答案") 1500 else 2000)
            message = ""
        }
    }
    V93Page(
        "星策",
        back,
    ) {
        BoxWithConstraints(Modifier.fillMaxSize()) {
            CompositionLocalProvider(LocalReasoningWidth provides maxWidth) {
                when {
                    keypad ->
                        NumericLegacy(
                            q,
                            pen,
                            reversed,
                            input,
                            { input = it },
                            hint,
                            { hint = !hint },
                            submit,
                            next,
                        )
                    fraction ->
                        LegacyFraction(
                            q,
                            selected,
                            submitted,
                            hint,
                            { if (!submitted) selected = it },
                            { hint = true },
                            submit,
                            next,
                        )
                    else ->
                        LegacyMechanical(
                            q,
                            selected,
                            submitted,
                            hint,
                            { selected = it },
                            { hint = true },
                            submit,
                            next,
                        )
                }
                PracticeToast(message)
            }
        }
    }
}

@Composable
private fun BoxWithConstraintsScope.NumericLegacy(
    q: LegacySequence,
    pen: Boolean,
    reversed: Boolean,
    input: String,
    setInput: (String) -> Unit,
    hint: Boolean,
    peek: () -> Unit,
    submit: () -> Unit,
    next: () -> Unit,
) {
    val colors = practiceColors
    var paper by remember { mutableStateOf(false) }
    val w = maxWidth
    val h = maxHeight
    Column(Modifier.fillMaxWidth()) {
        RText(
            q.numbers.joinToString("，") + "，( )",
            40,
            Modifier.padding(start = w * .05f),
            colors.text,
            FontWeight.Bold,
        )
        BasicTextField(
            input,
            setInput,
            Modifier.fillMaxWidth().padding(start = w * .05f).heightIn(min = 22.dp),
            singleLine = true,
            textStyle = TextStyle(fontSize = 16.sp, color = colors.text),
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
            decorationBox = { inner ->
                Box {
                    if (input.isEmpty())
                        Text("请输入下一个数", fontSize = 16.sp, color = colors.muted)
                    inner()
                }
            },
        )
        Spacer(Modifier.height(w * .03f))
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceAround) {
            WxButton("提交", Modifier.width(w * .45f), pen, submit)
            WxButton("下一题", Modifier.width(w * .45f), pen, next)
        }
        Gap(10)
        Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
            WxButton("偷看答案" + if (hint) "  ：${q.formula}= ${q.answer}" else "", Modifier, pen, peek)
        }
    }
    Image(
        painterResource(Res.drawable.reasoning_scratch),
        "草稿纸",
        Modifier.offset(x = w * .65f)
            .size(80.rpx)
            .selectionInput(!pen) { paper = true }
            .padding(20.rpx),
    )
    val digits =
        (if (reversed) listOf("789", "456", "123") else listOf("123", "456", "789")).map {
            it.map(Char::toString)
        }
    val rows = listOf(listOf("重开", "清空", "退格")) + digits + listOf(listOf("·", "0", "-"))
    Column(Modifier.align(Alignment.BottomCenter).padding(bottom = h * .03f).fillMaxWidth()) {
        rows.forEachIndexed { i, row ->
            Row(
                Modifier.fillMaxWidth()
                    .background(colors.fill)
                    .padding(top = if (i == 1) w * .03f else 0.dp, bottom = 4.rpx),
                horizontalArrangement = Arrangement.spacedBy(2.dp, Alignment.CenterHorizontally),
            ) {
                row.forEach { k ->
                    Box(
                        Modifier.width(w * .25f)
                            .height(120.rpx)
                            .panel(10, if (i == 0 || k == "-") colors.actionSoft else colors.surface)
                            .selectionInput(!pen) {
                                when (k) {
                                    "重开" -> next()
                                    "清空" -> setInput("")
                                    "退格" -> setInput(input.dropLast(1))
                                    "-" -> setInput(if ('-' in input) input.drop(1) else "-$input")
                                    "·" -> setInput(input + ".")
                                    else -> setInput(input + k)
                                }
                            },
                        contentAlignment = Alignment.Center,
                    ) {
                        RText(k, 50, color = colors.text, line = 1.2f)
                    }
                }
            }
        }
    }
    if (paper) LegacyPaper { paper = false }
    val radius = 150.rpx
    var pos by
        remember(w, h) {
            mutableStateOf(Offset(constraints.maxWidth * .7f, constraints.maxHeight * .3f))
        }
    var dragBadge by remember { mutableStateOf(true) }
    val dragWidth = constraints.maxWidth
    val dragHeight = constraints.maxHeight
    val current by rememberUpdatedState(submit)
    Box(
        Modifier.offset { IntOffset(pos.x.roundToInt(), pos.y.roundToInt()) }
            .size(radius)
            .shadow(1.dp, CircleShape, clip = false)
            .background(colors.elevated, CircleShape)
            .semantics {
                onClick {
                    current()
                    true
                }
            }
            .pointerInput(w, h) {
                awaitEachGesture {
                    val first = awaitFirstDown()
                    dragBadge = false
                    val origin = pos
                    val start = origin + first.position
                    var moving = false
                    do {
                        val change =
                            awaitPointerEvent().changes.firstOrNull { it.id == first.id } ?: break
                        val delta = pos + change.position - start
                        if (!moving && delta.getDistance() > viewConfiguration.touchSlop)
                            moving = true
                        if (moving) {
                            val target = origin + delta
                            pos =
                                Offset(
                                    target.x.coerceIn(
                                        0f,
                                        (dragWidth - 50.dp.toPx()).coerceAtLeast(0f),
                                    ),
                                    target.y.coerceIn(
                                        0f,
                                        (dragHeight - 50.dp.toPx()).coerceAtLeast(0f),
                                    ),
                                )
                            change.consume()
                        }
                    } while (change.pressed)
                    if (!moving) {
                        pos = origin
                        current()
                    }
                }
            },
        contentAlignment = Alignment.Center,
    ) {
        Text("提交", fontSize = 16.sp, color = colors.text)
        if (dragBadge)
            Box(
                Modifier.align(Alignment.TopEnd)
                    .offset(x = (-3).rpx, y = (-17).rpx)
                    .size(34.rpx)
                    .background(colors.action, CircleShape),
                contentAlignment = Alignment.Center,
            ) {
                Text("拖", fontSize = 12.sp, color = colors.onAction, lineHeight = 13.sp)
            }
    }
}

@Composable
private fun WxButton(label: String, modifier: Modifier, pen: Boolean, click: () -> Unit) {
    val colors = practiceColors
    Box(
        modifier
            .heightIn(min = 46.dp)
            .panel(10, if (label == "提交") colors.action else colors.surface)
            .border(.7.dp, colors.line, RoundedCornerShape(5.dp))
            .selectionInput(!pen, action = click)
            .padding(horizontal = 14.dp),
        contentAlignment = Alignment.Center,
    ) {
        Text(label, color = if (label == "提交") colors.onAction else colors.text, fontSize = 18.sp, textAlign = TextAlign.Center)
    }
}

private data class PencilLine(val points: List<Offset>, val ink: Color)

@Composable
private fun BoxWithConstraintsScope.LegacyPaper(close: () -> Unit) {
    val paper = if (practiceColors.canvas.luminance() < .18f) Color.White.copy(alpha = .8f) else Color.Transparent
    val colors =
        listOf(
            "红色" to Color.Red,
            "蓝色" to Color.Blue,
            "绿色" to Color(0xff008000),
            "紫色" to Color(0xff800080),
            "橙色" to Color(0xffffa500),
            "黑色" to Color.Black,
        )
    val strokes = remember { mutableStateListOf<PencilLine>() }
    var ink by remember { mutableStateOf(Color.Black) }
    var palette by remember { mutableStateOf(false) }
    PracticeBackHandler(true, close)
    Box(Modifier.fillMaxSize()) {
        Canvas(
            Modifier.fillMaxWidth().fillMaxHeight(.85f).background(paper).border(1.dp, Color.Black).pointerInput(
                ink
            ) {
                awaitEachGesture {
                    val down = awaitFirstDown()
                    val points = mutableListOf(down.position)
                    down.consume()
                    strokes += PencilLine(points.toList(), ink)
                    do {
                        val e =
                            awaitPointerEvent().changes.firstOrNull { it.id == down.id } ?: break
                        points += e.position
                        strokes[strokes.lastIndex] = PencilLine(points.toList(), ink)
                        e.consume()
                    } while (e.pressed)
                }
            }
        ) {
            strokes.forEach { s ->
                s.points.zipWithNext { a, b -> drawLine(s.ink, a, b, 3.dp.toPx(), StrokeCap.Round) }
            }
        }
        // The positioned v93 canvasbg covers the unpositioned drawing area. Its toolbar
        // is a separate, higher stacking layer, as is the floating submit button.
        Spacer(
            Modifier.matchParentSize()
                .background(Color(0xff979797).copy(alpha = .45f))
                .pointerInput(Unit) {
                    awaitPointerEventScope {
                        while (true) awaitPointerEvent().changes.forEach { it.consume() }
                    }
                }
        )
        Box(Modifier.align(Alignment.BottomCenter).fillMaxWidth().fillMaxHeight(.15f)) {
            Box(
                Modifier.offset(x = 10.rpx, y = 10.rpx)
                    .size(100.rpx)
                    .background(ink, CircleShape)
                    .semantics { contentDescription = "选择颜色" }
                    .clickable { palette = !palette }
            )
            if (palette)
                Row(
                    Modifier.offset(x = 115.rpx, y = 16.rpx),
                    horizontalArrangement = Arrangement.spacedBy(5.rpx),
                ) {
                    colors.forEach { (label, c) ->
                        Spacer(
                            Modifier.size(100.rpx).background(c, CircleShape).semantics {
                                contentDescription = label
                            }.clickable(role = Role.Button) {
                                ink = c
                                palette = false
                            }
                        )
                    }
                }
            Image(
                painterResource(Res.drawable.reasoning_delete),
                "清除",
                Modifier.align(Alignment.TopCenter)
                    .offset(y = if (palette) 242.rpx else 10.rpx)
                    .size(100.rpx)
                    .clickable { strokes.clear() },
            )
            Image(
                painterResource(Res.drawable.reasoning_close),
                "返回",
                Modifier.align(Alignment.TopEnd)
                    .offset(x = (-15).rpx, y = if (palette) 242.rpx else 10.rpx)
                    .size(100.rpx)
                    .clickable(onClick = close),
            )
        }
    }
}

@Composable
private fun LegacyFraction(
    q: LegacySequence,
    selected: Int,
    submitted: Boolean,
    hint: Boolean,
    choose: (Int) -> Unit,
    peek: () -> Unit,
    submit: () -> Unit,
    next: () -> Unit,
) {
    val colors = practiceColors
    Column(
        Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(20.rpx),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Gap(30)
        Row(
            Modifier.fillMaxWidth(.956f)
                .heightIn(min = 168.rpx)
                .panel(10, colors.surface)
                .horizontalScroll(rememberScrollState())
                .padding(20.rpx),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.Center,
        ) {
            q.numbers.forEachIndexed { i, n ->
                if (i > 0) Text(", ", fontFamily = FontFamily.Serif, fontSize = 17.sp)
                FractionTerm(if (i == q.questionAt) "（ ）" else n, true)
            }
        }
        Gap(80)
        Column(Modifier.fillMaxWidth(.9f), verticalArrangement = Arrangement.spacedBy(20.rpx)) {
            q.options.forEachIndexed { i, opt ->
                val correct = submitted && opt == q.answer
                val wrong = submitted && !correct && i == selected
                val border =
                    when {
                        correct -> colors.success
                        wrong -> colors.danger
                        selected == i -> colors.actionText
                        else -> colors.line
                    }
                val fill =
                    when {
                        correct -> colors.success.copy(alpha = .12f)
                        wrong -> colors.danger.copy(alpha = .12f)
                        selected == i -> colors.actionSoft
                        else -> colors.surface
                    }
                Row(
                    Modifier.fillMaxWidth()
                        .height(103.rpx)
                        .panel(10, fill)
                        .border(2.rpx, border, RoundedCornerShape(10.rpx))
                        .clickable(enabled = !submitted) { choose(i) }
                        .padding(horizontal = 22.rpx),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Box(
                        Modifier.size(60.rpx).background(colors.fill, CircleShape),
                        contentAlignment = Alignment.Center,
                    ) {
                        RText(('A' + i).toString(), 32, weight = FontWeight.Bold)
                    }
                    Spacer(Modifier.width(20.rpx))
                    FractionTerm(opt, false)
                }
            }
        }
        Gap(70)
        Row(horizontalArrangement = Arrangement.spacedBy(30.rpx)) {
            listOf(
                    Triple("确认", colors.action, submit),
                    Triple("提示", colors.fill, peek),
                    Triple("下一题", colors.actionSoft, next),
                )
                .forEach { (text, fill, act) ->
                    Box(
                        Modifier.panel(10, fill)
                            .clickable(onClick = act)
                            .padding(horizontal = 40.rpx, vertical = 20.rpx),
                        contentAlignment = Alignment.Center,
                    ) {
                        RText(text, 28, color = if (text == "确认") colors.onAction else colors.text, line = 2.55f)
                    }
                }
        }
        if (submitted) {
            Gap(40)
            Column(Modifier.fillMaxWidth(.956f).panel(10, colors.surface).padding(20.rpx)) {
                RText("答案解析", 32, weight = FontWeight.Bold)
                Gap(10)
                HorizontalDivider(thickness = 2.rpx, color = colors.line)
                Gap(30)
                Column(Modifier.padding(horizontal = 10.rpx)) {
                    RText("正确答案：${q.originalAnswer}", 28, color = colors.success)
                    Gap(16)
                    RText("数列还原（未化简形式）：", 26, color = colors.secondary, weight = FontWeight.Bold)
                    Gap(8)
                    RText(
                        q.original
                            .mapIndexed { i, v -> if (i == q.questionAt) "（?）" else v }
                            .joinToString(", "),
                        26,
                        color = colors.secondary,
                    )
                    Gap(16)
                    RText("规律分析：", 26, color = colors.secondary, weight = FontWeight.Bold)
                    Gap(8)
                    RText(q.formula, 26, color = colors.secondary)
                    Gap(16)
                }
            }
        }
        if (hint) {
            Gap(20)
            RText(
                "规律提示：${q.formula}",
                28,
                Modifier.fillMaxWidth(.95f).panel(10, colors.fill).padding(20.rpx),
            )
        }
    }
}

@Composable
private fun FractionTerm(value: String, display: Boolean) {
    val colors = practiceColors
    val size = if (display) 19.sp else 13.sp
    if ('/' !in value)
        Text(
            value,
            color = colors.text,
            fontFamily = FontFamily.Serif,
            fontSize = if (display) 19.sp else 16.sp,
        )
    else
        Column(
            Modifier.width(IntrinsicSize.Max).padding(horizontal = 2.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Text(
                value.substringBefore('/'),
                color = colors.text,
                fontSize = size,
                lineHeight = size,
                fontFamily = FontFamily.Serif,
            )
            HorizontalDivider(thickness = if (display) 1.2.dp else .7.dp, color = colors.text)
            Text(
                value.substringAfter('/'),
                color = colors.text,
                fontSize = size,
                lineHeight = size,
                fontFamily = FontFamily.Serif,
            )
        }
}

@Composable
private fun LegacyMechanical(
    q: LegacySequence,
    selected: Int,
    submitted: Boolean,
    hint: Boolean,
    choose: (Int) -> Unit,
    peek: () -> Unit,
    submit: () -> Unit,
    next: () -> Unit,
) {
    val colors = practiceColors
    Column(
        Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(20.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Box(
            Modifier.fillMaxWidth().panel(16, shadowSize = 4).heightIn(min = 69.dp).padding(12.dp),
            contentAlignment = Alignment.Center,
        ) {
            RText(q.numbers.joinToString(", ") + ", ?", 32)
        }
        Spacer(Modifier.height(20.dp))
        Column(
            Modifier.padding(horizontal = 10.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            q.options.indices.chunked(2).forEach { pair ->
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    pair.forEach { i ->
                        Box(
                            Modifier.weight(1f)
                                .height(55.6.dp)
                                .panel(16, if (selected == i) colors.actionSoft else colors.surface, 4)
                                .clickable { choose(i) },
                            contentAlignment = Alignment.Center,
                        ) {
                            Text(
                                q.options[i],
                                color = if (selected == i) colors.actionText else colors.text,
                                fontSize = 16.sp,
                            )
                        }
                    }
                }
            }
        }
        Spacer(Modifier.height(20.dp))
        Row(
            Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(10.dp, Alignment.CenterHorizontally),
        ) {
            listOf(
                    Triple("确认", colors.action, submit),
                    Triple("提示", colors.fill, peek),
                    Triple("下一题", colors.actionSoft, next),
                )
                .filter { it.first != "确认" || !submitted }
                .forEach { (label, color, action) ->
                    Box(
                        Modifier.weight(1f, fill = false)
                            .width(100.dp)
                            .height(52.dp)
                            .background(color, RoundedCornerShape(20.dp))
                            .clickable(onClick = action),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(
                            label,
                            fontSize = 14.sp,
                            color = if (label == "确认") colors.onAction else colors.text,
                        )
                    }
                }
        }
        if (hint) {
            Spacer(Modifier.height(20.dp))
            Column(Modifier.fillMaxWidth().panel(16, shadowSize = 3).padding(15.dp)) {
                Text("提示：", fontWeight = FontWeight.Bold, color = colors.text)
                Spacer(Modifier.height(10.dp))
                Text(q.formula, fontSize = 13.sp, color = colors.secondary)
                if (submitted) {
                    Spacer(Modifier.height(10.dp))
                    Text(
                        "正确答案：${q.answer}",
                        color = colors.success,
                        fontWeight = FontWeight.Bold,
                    )
                }
            }
        }
    }
}
