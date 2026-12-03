package astraploy.analysis

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.focusGroup
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.pager.*
import kotlinx.coroutines.launch
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import astraploy.platform.*
import astraploy.ui.PracticeAction
import astraploy.ui.PracticeActionDialog
import astraploy.ui.PracticeToast
import astraploy.ui.Message
import kotlinx.coroutines.delay
import kotlinx.serialization.json.*

@Composable
fun AnalysisScreen(onBack: () -> Unit, storage: PracticeStore, initialSection: String? = null, internalRoute: String? = null) = key(internalRoute, initialSection) {
    val entry = remember { analysisRoute(internalRoute, initialSection) }
    var page by remember { mutableStateOf(entry.page) }
    var type by remember { mutableStateOf(entry.options["type"]?.takeIf { it in questionTypes } ?: if (entry.page == "start") "基期量" else "随机") }
    var difficulty by remember { mutableStateOf(entry.options["gap"] ?: "一般") }
    var count by remember { mutableIntStateOf(entry.options["size"]?.toIntOrNull()?.coerceIn(1,100) ?: 10) }
    var custom by remember { mutableStateOf("") }
    var customError by remember { mutableStateOf(false) }
    var formulaMode by remember { mutableStateOf(entry.options["mode"]?.let { it != "文字图表题目" } ?: false) }
    var result by remember { mutableStateOf(run {
        fun payload(raw: String?) = raw?.let { runCatching { Json.parseToJsonElement(it) }.getOrNull() }
        val routed = payload(entry.options["data"])
        when (entry.page) {
            "detail" -> routed as? JsonObject
            "result" -> {
                val items = (routed as? JsonArray)?.takeIf { it.isNotEmpty() }
                    ?: (payload(storage.get("xuanze_result_payload")) as? JsonArray)?.takeIf { it.isNotEmpty() }
                items?.filterIsInstance<JsonObject>()?.takeIf { it.isNotEmpty() }?.let {
                    analysisResult(it, "", it.first().string("name"), it.first().string("nandu"))
                }
            }
            else -> null
        }
    }) }
    var history by remember { mutableStateOf(if (entry.page == "history") AnalysisHistory.load(storage) else emptyList<JsonObject>()) }
    var filter by remember { mutableStateOf("全部") }
    var questions by remember { mutableStateOf(emptyList<AnalysisQuestion>()) }
    val answers = remember { mutableStateListOf<String?>() }
    val seconds = remember { mutableStateListOf<Int>() }
    var position by remember { mutableIntStateOf(0) }
    var dialog by remember { mutableStateOf("") }
    var exitRequested by remember { mutableStateOf(false) }
    var selectedFill by remember { mutableStateOf(entry.fill) }

    fun start() {
        val generator = AnalysisGenerator()
        questions = List(count) { generator.next(type, difficulty) }
        answers.clear(); answers.addAll(List(count) { null })
        seconds.clear(); seconds.addAll(List(count) { 0 })
        position = 0; page = "practice"; dialog = ""
    }
    fun requestExit() {
        // v93 replaces an existing system confirmation but leaves in-page overlays in place.
        if (dialog == "submit" || dialog == "restart") dialog = ""
        exitRequested = true
    }
    fun previous() {
        if (entry.page == page && internalRoute != null && page != "practice") { onBack(); return }
        when (page) {
            "practice" -> requestExit()
            "history", "result" -> page = "choice"
            "detail" -> page = "history"
            "fillPractice", "fillHistory" -> page = "fill"
            "choice", "fill" -> if (initialSection == null) page = "menu" else onBack()
            else -> onBack()
        }
    }
    LaunchedEffect(Unit) { if (page == "start") start() }
    PracticeBackHandler(onBack = ::previous)
    PracticeAppHideHandler(enabled = page == "practice", onHide = ::requestExit)
    LaunchedEffect(page) {
        if (page == "practice") while (true) {
            delay(1000)
            seconds[position] += 1
        }
    }
    var notice by remember { mutableStateOf("") }
    LaunchedEffect(notice) { if(notice.isNotEmpty()){delay(2000);notice=""} }
    var scratch by remember(page) { mutableStateOf<ScratchPage?>(null) }
    val pageFocus = remember { FocusRequester() }
    var restoreFocus by remember(page) { mutableStateOf(false) }
    LaunchedEffect(scratch) {
        if (scratch==null && restoreFocus) { pageFocus.restoreFocusedChild(); restoreFocus=false }
    }
    CompositionLocalProvider(LocalScratch provides {
        restoreFocus=pageFocus.saveFocusedChild(); scratch=it
    }, LocalAnalysisBodyCovered provides (scratch!=null)) {
    Box(Modifier.fillMaxSize()) {
    Box(Modifier.fillMaxSize().focusRequester(pageFocus).focusGroup()) {
    when (page) {
        "menu" -> AnalysisMenu(::previous, { page = "fill" }, { page = "choice" })
        "choice" -> ChoiceSetup(storage, ::previous, type, difficulty, count, formulaMode,
            onClick={ item ->
                when {
                    item.startsWith("当前题型") || item in listOf("选择题型","▼") -> dialog="type"
                    item in difficulties -> difficulty=item
                    item=="自定义" -> {custom="";customError=false;dialog="custom"}
                    item.endsWith("题") && item.removeSuffix("题").toIntOrNull()!=null -> count=item.removeSuffix("题").toInt()
                    item=="直接显示公式" || item=="生成文字图表" -> formulaMode=item=="直接显示公式"
                    item=="开始答题" -> start()
                    item=="练习历史" -> {filter="全部";history=AnalysisHistory.load(storage);page="history"}
                }
            })
        "practice" -> key(questions) { ChoicePracticeView(type,difficulty,questions,seconds,answers,formulaMode,storage,::previous,
            pageChanged={ position=it }, shownFormula=if(dialog=="formula") questions[position].formula else null,
            dismissFormula={dialog=""}, pick={i,choice -> answers[i]=choice }, action={dialog=it}) }
        "result","detail" -> result?.let { ChoiceResultView(it,page=="detail",storage,::previous) }
            ?: AnalysisPage(if(page=="result") "行测小助手" else "答题详情",::previous,storage,
                shareText=if(page=="result") choiceResultShare(0,0) else "星策 AstraPloy") { AText("未获取到结果数据") }
        "history" -> ChoiceHistoryView(history,filter,storage,::previous,{dialog="filter"},{dialog="clear"}) { item ->
            if(item.records("list").isEmpty())dialog="summary" else {result=item;page="detail"}
        }
        "fill" -> FillHome(::previous, storage, { selectedFill = it; page = "fillPractice" }, { page = "fillHistory" })
        "fillPractice" -> FillPractice(selectedFill, storage) { page = "fill" }
        "fillHistory" -> FillHistory(storage) { page = "fill" }
    }
    when (dialog) {
        "type", "filter" -> {
            val isFilter = dialog == "filter"
            ChoiceTypeSheet(if(isFilter) listOf("全部")+questionTypes else questionTypes,if(isFilter)filter else type,{dialog=""},isFilter) {
                if(isFilter) filter=it else type=it
                dialog=""
            }
        }
        "custom" -> ChoiceAmountDialog(custom,customError,{custom=it;customError=false},{
            val amount=Regex("^[+-]?[0-9]+").find(custom.trimStart())?.value?.toIntOrNull()
            if(amount==null || amount !in 3..100) customError=true else {count=amount;dialog=""}
        }) {dialog=""}
        "summary" -> Message("提示", "该记录已完成存储优化，题目详情已清理。\n\n如需查看详情，请练习后及时查看近期记录。","我知道了"){ dialog="" }
        "submit", "restart", "clear" -> PracticeActionDialog("提示",when (dialog) {
            "submit" -> if (answers.any { it==null }) "是否直接交卷？" else "点击确定提交答案"
            "clear" -> "确定要清除所有历史记录吗？"
            else -> "刷新数据并重新开始，是否确定？"
        },listOf(PracticeAction("取消",{dialog=""}),PracticeAction("确定",{
            when (dialog) {
                "submit" -> {
                    val items = questions.mapIndexed { i, q -> q.record(answers[i], seconds[i], formulaMode) }
                    val record = analysisResult(items, formattedDate(localDateTime(nowMillis())), type, difficulty)
                    AnalysisHistory.append(storage, record); result = record; page = "result"
                }
                "clear" -> { AnalysisHistory.clear(storage); history = emptyList();notice="清除成功" }
                else -> start()
            }
            dialog = ""
        })),{dialog=""})
    }
    if(notice.isNotEmpty()) PracticeToast(notice)
    }
    scratch?.let { ScratchSheet(it){scratch=null} }
    if (exitRequested) astraploy.ui.PracticeDialog("提示", "确定要退出当前练习吗？", "确定", onConfirm = {
        exitRequested = false
        dialog = ""
        if (entry.page == "start" && internalRoute != null) onBack() else page = "choice"
    }, cancel = { exitRequested = false })
    }
    }
}

internal fun formattedDate(raw: String): String = Regex("""\d+""").findAll(raw).map { it.value }.toList().let { p ->
    if (p.size != 6) raw else p.take(3).map { it.padStart(2,'0') }.joinToString("-") + " " + p.drop(3).map { it.padStart(2,'0') }.joinToString(":")
}
internal fun clock(seconds: Int) = "${seconds/3600}:${seconds/60%60}:${seconds%60}"
internal fun choiceUnit(type: String) = when (type) {
    "两期比重差" -> "百分点"; "拉动增长" -> "个百分点"
    "本期比重", "基期比重", "增长率", "年均增长率", "间隔增长率", "混合增长率", "差值增长率", "平均数增长率", "增长贡献率", "两期比重差逆向" -> "%"
    else -> ""
}
@Composable internal fun AnalysisSelect(label: String, values: List<String>, selected: String, onSelect: (String) -> Unit) {
    Text(label, fontWeight = FontWeight.SemiBold)
    Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(5.dp)) {
        values.forEach { value -> FilterChip(selected == value, { onSelect(value) }, { Text(value) }) }
    }
}
@Composable internal fun TableRow(values: List<String>) {
    Row(Modifier.fillMaxWidth()) {
        values.forEach { value -> Box(Modifier.weight(1f), contentAlignment = Alignment.Center) { Text(value) } }
    }
}
