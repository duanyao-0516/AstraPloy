package astraploy.reasoning

import astraploy.ui.practiceColors

import androidx.compose.foundation.*
import androidx.compose.foundation.gestures.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.*
import astraploy.platform.*
import astraploy.ui.PracticeToast
import astraploy.ui.V93Page
import kotlin.math.floor
import kotlinx.coroutines.delay
import kotlinx.serialization.json.*

internal data class ReasoningStats(
    val total: Int = 0,
    val correct: Int = 0,
    val rate: String = "",
) {
    fun submitted(isCorrect: Boolean): ReasoningStats {
        val newTotal = total + 1
        val newCorrect = correct + if (isCorrect) 1 else 0
        return ReasoningStats(
            newTotal,
            newCorrect,
            " ${floor(100.0 * newCorrect / newTotal + .5).toInt()}%",
        )
    }

    fun encode(time: Long): String =
        buildJsonObject {
                put("totalCount", total)
                put("correctCount", correct)
                put("accuracyRate", rate)
                put("lastUpdate", time)
            }
            .toString()

    companion object {
        fun read(raw: String?): ReasoningStats {
            val record =
                raw?.let { runCatching { Json.parseToJsonElement(it) as? JsonObject }.getOrNull() }
                    ?: return ReasoningStats()
            return ReasoningStats(
                (record["totalCount"] as? JsonPrimitive)?.intOrNull ?: 0,
                (record["correctCount"] as? JsonPrimitive)?.intOrNull ?: 0,
                (record["accuracyRate"] as? JsonPrimitive)?.contentOrNull.orEmpty(),
            )
        }
    }
}

@Composable
internal fun Modifier.selectionInput(
    pen: Boolean,
    enabled: Boolean = true,
    action: () -> Unit,
): Modifier {
    if (!pen || !enabled) return clickable(enabled = enabled, role = Role.Button, onClick = action)
    val current by rememberUpdatedState(action)
    return semantics {
            role = Role.Button
            onClick {
                current()
                true
            }
        }
        .pointerInput(Unit) {
            awaitEachGesture {
                awaitFirstDown()
                if (waitForUpOrCancellation() != null) current()
            }
        }
}

@Composable
fun ReasoningScreen(onBack: () -> Unit, storage: PracticeStore, internalRoute: String? = null) {
    val path = internalRoute?.substringBefore('?')?.trimEnd('/')?.substringAfterLast('/')
    val engine = remember { ReasoningEngine() }
    if (path in listOf("jichu", "mi", "ditui", "yinshu", "duoji", "fenshu", "jixie")) {
        LegacyReasoningScreen(requireNotNull(path), storage, onBack)
        return
    }
    val requested =
        astraploy
            .routeOptions(internalRoute)["types"]
            .orEmpty()
            .split(',')
            .filter(String::isNotBlank)
    var chosen by remember { mutableStateOf(ReasoningType.entries.toSet()) }
    var practicing by remember { mutableStateOf(path == "unified") }
    val back = { if (practicing && path != "unified") practicing = false else onBack() }
    PracticeBackHandler(practicing, back)
    V93Page(
        if (practicing) "数字推理综合训练" else "星策",
        back,
    ) {
        BoxWithConstraints(Modifier.fillMaxSize()) {
            CompositionLocalProvider(LocalReasoningWidth provides maxWidth) {
                if (practicing) {
                    val active =
                        if (path == "unified")
                            requested.ifEmpty { ReasoningType.entries.map { it.name } }
                        else ReasoningType.entries.filter(chosen::contains).map { it.name }
                    ReasoningQuiz(engine, active, storage)
                } else ReasoningMenu(storage, chosen, { chosen = it }, { practicing = true })
            }
        }
    }
}

@Composable
private fun BoxScope.ReasoningMenu(
    storage: PracticeStore,
    chosen: Set<ReasoningType>,
    select: (Set<ReasoningType>) -> Unit,
    start: () -> Unit,
) {
    val colors = practiceColors
    var pen by remember { mutableStateOf(storage.get("isPenMode") == "true") }
    var reversed by remember { mutableStateOf(storage.get("isReversedKeyboard") == "true") }
    var info by remember { mutableStateOf(false) }
    Column(
        Modifier.fillMaxSize()
            .verticalScroll(rememberScrollState())
    ) {
        FlowRow(
            Modifier.fillMaxWidth().background(colors.surface).padding(horizontal = 12.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
            itemVerticalAlignment = Alignment.CenterVertically,
        ) {
            ReasonSwitch("键盘布局", if (reversed) "倒序" else "正序", reversed) {
                reversed = it
                storage.put("isReversedKeyboard", it.toString())
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                ReasonSwitch("触控笔模式", if (pen) "开启" else "关闭", pen) {
                    pen = it
                    storage.put("isPenMode", it.toString())
                }
                Box(Modifier.size(44.dp).clickable(role = Role.Button) { info = true }
                    .semantics { contentDescription = "触控笔模式说明" }, contentAlignment = Alignment.Center) {
                    Text("ⓘ", color = colors.secondary, fontSize = 17.sp)
                }
            }
        }
        Column(
            Modifier.fillMaxWidth().padding(horizontal = 30.rpx),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Gap(40)
            RText("数字推理训练", 48, color = colors.text, weight = FontWeight.SemiBold)
            Gap(12)
            RText("选择题型，开始练习", 26, color = colors.muted)
            Gap(50)
            Box(
                Modifier.fillMaxWidth()
                    .height(96.rpx)
                    .alpha(if (chosen.isEmpty()) .6f else 1f)
                    .panel(20, if (chosen.isEmpty()) colors.fill else colors.action)
                    .selectionInput(pen, chosen.isNotEmpty(), start),
                contentAlignment = Alignment.Center,
            ) {
                RText("开始练习", 32, color = if (chosen.isEmpty()) colors.muted else colors.onAction, weight = FontWeight.SemiBold)
                if (chosen.isNotEmpty())
                    RText(
                        chosen.size.toString(),
                        22,
                        Modifier.align(Alignment.CenterEnd)
                            .padding(end = 30.rpx)
                            .panel(16, colors.onAction.copy(alpha = .07f))
                            .padding(horizontal = 14.rpx, vertical = 4.rpx),
                        colors.onAction,
                        FontWeight.SemiBold,
                    )
            }
            Gap(50)
            Row(
                Modifier.fillMaxWidth().padding(horizontal = 4.rpx),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                RText("选择题型", 30, Modifier.weight(1f), weight = FontWeight.SemiBold)
                RText(
                    "全选",
                    26,
                    Modifier.clickable { select(ReasoningType.entries.toSet()) }
                        .padding(horizontal = 10.rpx, vertical = 6.rpx),
                    colors.actionText,
                )
                Spacer(Modifier.width(12.rpx))
                RText("·", 24, color = colors.muted)
                Spacer(Modifier.width(12.rpx))
                RText(
                    "取消",
                    26,
                    Modifier.clickable { select(emptySet()) }
                        .padding(horizontal = 10.rpx, vertical = 6.rpx),
                    colors.actionText,
                )
            }
            Gap(20)
            Column(verticalArrangement = Arrangement.spacedBy(12.rpx)) {
                ReasoningType.entries.chunked(2).forEach { pair ->
                    Row(horizontalArrangement = Arrangement.spacedBy(12.rpx)) {
                        pair.forEach { type ->
                            val active = type in chosen
                            val shape = RoundedCornerShape(16.rpx)
                            Row(
                                Modifier.weight(1f)
                                    .heightIn(min = 107.rpx)
                                    .background(if (active) colors.actionSoft else colors.surface, shape)
                                    .border(
                                        if (active) 2.rpx else 1.rpx,
                                        if (active) colors.actionText else colors.muted,
                                        shape,
                                    )
                                    .semantics { selected = active }
                                    .selectionInput(pen) {
                                        select(if (active) chosen - type else chosen + type)
                                    }
                                    .padding(horizontal = 20.rpx),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(16.rpx),
                            ) {
                                Box(
                                    Modifier.size(64.rpx).panel(12, colors.fill),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    RText(type.symbol, 32, line = 1f)
                                }
                                RText(
                                    type.title,
                                    28,
                                    Modifier.weight(1f),
                                    color = colors.text,
                                    weight = FontWeight.Medium,
                                )
                                Box(
                                    Modifier.size(43.rpx)
                                        .background(if (active) colors.action else colors.surface, CircleShape)
                                        .border(
                                            2.rpx,
                                            if (active) colors.actionText else colors.muted,
                                            CircleShape,
                                        ),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    if (active)
                                        RText(
                                            "✓",
                                            24,
                                            color = colors.onAction,
                                            weight = FontWeight.SemiBold,
                                            line = 1f,
                                        )
                                }
                            }
                        }
                    }
                }
            }
            Gap(40)
        }
    }
    if (info) astraploy.ui.PracticeModal("触控笔模式说明", { info = false }, dismissOutside = true) { focus ->
        Column(Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text("触控笔模式说明", style = MaterialTheme.typography.titleMedium, color = colors.text)
            Text("适合在平板上使用pencil的场景，避免出现二次点击问题。如果使用手指操作请关闭这个开关，否则可能会影响灵敏度。",
                style = MaterialTheme.typography.bodyMedium, color = colors.secondary)
            ReasonButton("知道了", 32, Modifier.fillMaxWidth().heightIn(min = 48.dp).panel(16, colors.action)
                .focusRequester(focus), fg = colors.onAction) { info = false }
        }
    }
}

@Composable
private fun ReasonSwitch(label: String, stateLabel: String, value: Boolean, change: (Boolean) -> Unit) {
    val colors = practiceColors
    Row(
        Modifier.heightIn(min = 48.dp).toggleable(value = value, role = Role.Switch, onValueChange = change),
        horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(label, color = colors.secondary, style = MaterialTheme.typography.bodySmall)
        Box(Modifier.size(30.dp, 18.dp).background(if (value) colors.actionText else colors.muted, CircleShape)
            .padding(2.dp)) {
            Spacer(Modifier.align(if (value) Alignment.CenterEnd else Alignment.CenterStart).size(14.dp)
                .background(colors.surface, CircleShape))
        }
        Text(stateLabel, color = colors.secondary, style = MaterialTheme.typography.bodySmall)
    }
}

@Composable
private fun BoxScope.ReasoningQuiz(
    engine: ReasoningEngine,
    types: List<String>,
    storage: PracticeStore,
) {
    val colors = practiceColors
    var active by remember { mutableStateOf(engine.nextFromRoute(types)) }
    var chosen by remember { mutableIntStateOf(-1) }
    var submitted by remember { mutableStateOf(false) }
    var hint by remember { mutableStateOf(false) }
    var stats by remember { mutableStateOf(ReasoningStats.read(storage.get("shutui_stats"))) }
    var status by remember { mutableStateOf("") }
    var toastId by remember { mutableIntStateOf(0) }
    DisposableEffect(storage) {
        onDispose { storage.put("shutui_stats", stats.encode(nowMillis())) }
    }
    LaunchedEffect(toastId) {
        if (status.isNotEmpty()) {
            delay(1500)
            status = ""
        }
    }
    val q = active.second
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(20.rpx)) {
        Row(
            Modifier.fillMaxWidth()
                .panel(20, shadowSize = 8)
                .padding(horizontal = 30.rpx, vertical = 20.rpx),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            RText(
                active.first,
                26,
                Modifier.panel(25, colors.actionSoft).padding(horizontal = 24.rpx, vertical = 12.rpx),
                colors.actionText,
                FontWeight.Bold,
            )
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                RText("${stats.correct}/${stats.total}", 34, color = colors.success, weight = FontWeight.Bold)
                RText("正确率${stats.rate}", 22, color = colors.muted)
            }
        }
        Gap(25)
        Column(
            Modifier.fillMaxWidth().panel(20, shadowSize = 6).padding(30.rpx),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            RText("请找出数列规律，求 ? 处的值", 24, color = colors.muted)
            Gap(20)
            if (q.diagram == null)
                FlowRow(
                    Modifier.fillMaxWidth().panel(12, colors.fill).padding(15.rpx),
                    horizontalArrangement = Arrangement.Center,
                    itemVerticalAlignment = Alignment.CenterVertically,
                ) {
                    q.sequence.forEachIndexed { i, v ->
                        val missing = v == "?"
                        val fill =
                            if (missing)
                                Modifier.panel(8, colors.actionSoft)
                                    .border(1.rpx, colors.actionText, RoundedCornerShape(8.rpx))
                                    .padding(horizontal = 16.rpx, vertical = 4.rpx)
                            else Modifier
                        RText(
                            v + if (i != q.sequence.lastIndex) "，" else "",
                            if (missing) 42 else 36,
                            Modifier.padding(5.rpx).then(fill),
                            if (missing) colors.actionText else colors.text,
                            if (missing) FontWeight.Bold else FontWeight.Medium,
                            line = 1.8f,
                        )
                    }
                }
            else ReasoningDiagramView(q.diagram)
        }
        Gap(25)
        Column(verticalArrangement = Arrangement.spacedBy(20.rpx)) {
            q.options.indices.chunked(2).forEach { pair ->
                Row(horizontalArrangement = Arrangement.spacedBy(20.rpx)) {
                    pair.forEach { i ->
                        val correct = submitted && q.options[i] == q.answer
                        val wrong = submitted && !correct && i == chosen
                        val marked = correct || i == chosen
                        val stroke = when { wrong -> colors.danger; correct -> colors.success; else -> colors.actionText }
                        Row(
                            Modifier.weight(1f)
                                .heightIn(min = 113.rpx)
                                .panel(
                                    16,
                                    when {
                                        wrong -> colors.danger.copy(alpha = .12f)
                                        correct -> colors.success.copy(alpha = .12f)
                                        marked -> colors.actionSoft
                                        else -> colors.surface
                                    },
                                    8,
                                )
                                .border(
                                    3.rpx,
                                    if (marked) stroke else Color.Transparent,
                                    RoundedCornerShape(16.rpx),
                                )
                                .clickable(enabled = !submitted) { chosen = i }
                                .padding(horizontal = 23.rpx, vertical = 28.rpx),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Box(
                                Modifier.size(48.rpx)
                                    .background(if (marked) stroke else colors.fill, CircleShape),
                                contentAlignment = Alignment.Center,
                            ) {
                                RText(
                                    ('A' + i).toString(),
                                    26,
                                    color = if (marked) colors.surface else colors.text,
                                    weight = FontWeight.Bold,
                                )
                            }
                            Spacer(Modifier.width(18.rpx))
                            RText(q.options[i], 32, Modifier.weight(1f), weight = FontWeight.Medium)
                            if (correct || wrong)
                                Box(
                                    Modifier.size(36.rpx).background(stroke, CircleShape),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    RText(
                                        if (wrong) "✗" else "✓",
                                        24,
                                        color = colors.surface,
                                        weight = FontWeight.Bold,
                                    )
                                }
                        }
                    }
                }
            }
        }
        Gap(25)
        val enabled = chosen >= 0 && !submitted
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(15.rpx)) {
            ReasonButton(
                "确认答案",
                28,
                Modifier.weight(1f)
                    .height(118.rpx)
                    .alpha(if (enabled) 1f else .5f)
                    .panel(16, colors.action, 6),
                fg = colors.onAction,
                enabled = enabled,
            ) {
                val correct = q.options[chosen] == q.answer
                stats = stats.submitted(correct)
                submitted = true
                status = if (correct) "回答正确！" else "回答错误"
                toastId++
                storage.put("shutui_stats", stats.encode(nowMillis()))
            }
            ReasonButton(
                if (hint) "隐藏解析" else "查看解析",
                28,
                Modifier.weight(1f)
                    .height(118.rpx)
                    .panel(16, shadowSize = 6)
                    .border(2.rpx, colors.fill, RoundedCornerShape(16.rpx)),
                fg = colors.actionText,
            ) {
                hint = !hint
            }
            ReasonButton("下一题", 28, Modifier.weight(1f).height(118.rpx).panel(16, colors.fill, 6)) {
                active = engine.nextFromRoute(types)
                chosen = -1
                submitted = false
                hint = false
            }
        }
        Gap(25)
        if (hint || submitted) {
            Column(Modifier.fillMaxWidth().panel(20, shadowSize = 5).padding(25.rpx)) {
                RText(
                    if (submitted) "📖 答案解析" else "💡 解题提示",
                    28,
                    color = colors.actionText,
                    weight = FontWeight.Bold,
                )
                Gap(12)
                Spacer(Modifier.fillMaxWidth().height(2.rpx).background(colors.actionSoft))
                Gap(18)
                if (submitted) {
                    AnalysisBlock("正确答案：", q.answer, true)
                    Gap(15)
                }
                AnalysisBlock("规律说明：", q.formula, false)
            }
            Gap(25)
        }
        Box(
            Modifier.fillMaxWidth().padding(vertical = 20.rpx),
            contentAlignment = Alignment.Center,
        ) {
            RText(
                "重置统计",
                26,
                Modifier.panel(25, shadowSize = 4)
                    .border(2.rpx, colors.line, RoundedCornerShape(25.rpx))
                    .clickable {
                        stats = ReasoningStats()
                        storage.remove("shutui_stats")
                        status = "统计已重置"
                        toastId++
                    }
                    .padding(horizontal = 36.rpx, vertical = 14.rpx),
                colors.muted,
                line = 2.55f,
            )
        }
    }
    PracticeToast(status)
}

@Composable
private fun AnalysisBlock(label: String, value: String, correct: Boolean) {
    val colors = practiceColors
    Row(
        Modifier.fillMaxWidth()
            .height(IntrinsicSize.Min)
            .panel(12, if (correct) colors.success.copy(alpha = .12f) else colors.fill)
            .clip(RoundedCornerShape(12.rpx))
    ) {
        Spacer(Modifier.fillMaxHeight().width(6.rpx).background(if (correct) colors.success else colors.fill))
        RText(
            label + value,
            if (correct) 30 else 26,
            Modifier.padding(horizontal = 18.rpx, vertical = 15.rpx),
            if (correct) colors.success else colors.text,
            if (correct) FontWeight.Bold else FontWeight.Normal,
            line = 1.8f,
        )
    }
}
