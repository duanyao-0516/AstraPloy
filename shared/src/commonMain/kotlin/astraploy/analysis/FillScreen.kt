package astraploy.analysis

import astraploy.ui.practiceColors
import androidx.compose.foundation.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.Alignment
import androidx.compose.ui.graphics.Color
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.unit.dp
import astraploy.platform.*
import astraploy.arithmetic.Generator
import astraploy.ui.*
import kotlinx.coroutines.delay
import kotlinx.serialization.json.*
import kotlin.random.Random

internal fun fillKeyboardLayout(type: FillType, randomMode: Boolean, reversed: Boolean,
    draw: () -> Double = Random.Default::nextDouble): List<Int> {
    val generator = Generator(draw)
    val layout = generator.keyboard(if (randomMode && type.subtype != null) "random" else "normal")
    // The old fraction page shuffles before applying the independent reversed layout.
    return if (reversed && type != FillType.YEAR_RATE && type != FillType.AVG) generator.keyboard("reversed") else layout
}

@Composable internal fun FillHome(back: () -> Unit, storage: PracticeStore, open: (String) -> Unit, history: () -> Unit) {
    val settings = remember { mutableStateMapOf<String,Boolean>().apply {
        for (key in listOf("isReversedKeyboard","isPenMode","isQuickFeedback")) put(key,storage.get(key)=="true")
    } }
    var help by remember { mutableStateOf("") }
    fun state(key: String) = settings[key] == true
    Box(Modifier.fillMaxSize()) {
    FillSetup(storage, back, ::state, toggle = { key ->
        settings[key] = !state(key)
        storage.put(key, settings.getValue(key).toString())
    }, help = { help = it }, practice = { action ->
        when {
            action=="一表通算" -> open("table")
            action=="练习历史" -> history()
            action=="百化分计算" -> open(FillType.TO_PERCENT.name)
            else -> FillType.entries.firstOrNull { it.title==action || it.historyTitle==action }?.let { open(it.name) }
        }
    })
    if (help.isNotEmpty()) FillHelpDialog(help) { help = "" }
    }
}

@Composable internal fun FillPractice(initial: String, storage: PracticeStore, back: () -> Unit) {
    if (initial == "table") { WorksheetScreen(back,storage); return }
    var type by remember(initial) { mutableStateOf(FillType.valueOf(initial)) }
    key(type) {
        val generator = remember { FillGenerator() }
        var question by remember { mutableStateOf(generator.next(type)) }
        val records = remember { mutableStateListOf<JsonObject>() }
        val initialInput = if (type == FillType.SMALL_FRACTION) "0." else if (type.isComparison) "?" else ""
        var input by remember { mutableStateOf(initialInput) }
        var elapsed by remember { mutableIntStateOf(0) }
        var feedback by remember { mutableStateOf<JsonObject?>(null) }
        var finished by remember { mutableStateOf(false) }
        var resultPrompt by remember { mutableStateOf(false) }
        var quickMessage by remember { mutableStateOf("") }
        LaunchedEffect(finished) {
            while (!finished) { delay(1000); elapsed++ }
        }
        fun advance() {
            feedback = null
            if (records.size >= type.total) return
            question = generator.next(type); input = initialInput
        }
        fun submit() {
            val record = question.judge(input)
            records += record
            feedback = record
            if (records.size == type.total) {
                finished = true
                resultPrompt = true
                saveFillResult(storage,type,elapsed,records)
            }
            if (storage.get("isQuickFeedback") == "true") {
                quickMessage = if (record.integer("p") == 1) "答对了" else "答错了"
                advance()
            }
        }
        fun restart() {
            records.clear(); question=generator.next(type,true); input=initialInput; elapsed=0; finished=false; feedback=null; quickMessage=""
        }
        val quick = storage.get("isQuickFeedback") == "true"
        val keyboard = remember {
            fillKeyboardLayout(type, storage.get("keyboardMode")?.trim('"') == "random", storage.get("isReversedKeyboard") == "true")
        }
        val penMode = remember { storage.get("isPenMode") == "true" }
        val minimal = remember { storage.get("home_style")?.trim('"') == "minimal" }
        fun keyNumber(raw: String): String = if (raw == "0") raw else keyboard[raw.toInt()-1].toString()
        if (finished) FillResultView(type,elapsed,records,storage,back,::restart) else {
            FillExerciseLayout(question, records.size + 1, elapsed, input, keyboard, quick, storage, back,
                keysOnRelease = !penMode,
                scratchOnRelease = !penMode && (type.subtype != null || type == FillType.INCREASE || type.isComparison && !minimal),
            ) { key ->
                when(key) {
                    "clear" -> input=""
                    "delete" -> input=input.dropLast(1)
                    "." -> if ('.' !in input) input+="."
                    "enter" -> submit()
                    "reback" -> restart()
                    "switch" -> type=if(type==FillType.TO_FRACTION) FillType.TO_PERCENT else FillType.TO_FRACTION
                    "dayu","xiaoyu" -> { input=if(key=="dayu") ">" else "<"; if(quick) submit() }
                    else -> if(key.toIntOrNull()!=null && (type.subtype==null || input.length<7)) input+=keyNumber(key)
                }
            }
        }
        if (quickMessage.isNotEmpty() && !finished) {
            PracticeToast(quickMessage)
            LaunchedEffect(records.size) { delay(1000);quickMessage="" }
        }
        if (resultPrompt) {
            val correct=fillSessionCorrect(type,records)
            val stay={ resultPrompt=false;feedback=null }
            PracticeActionDialog("练习结果:","共答对了${correct}道题，\n共答错了${type.total-correct}道题，\n总计用时${clock(elapsed)}",
                listOf(PracticeAction("确定",stay),PracticeAction("返回",back)),stay)
        } else feedback?.let { record ->
            val correct=record.integer("p")==1
            val label=if(type.subtype!=null) "继续" else "确定"
            PracticeActionDialog(if(correct) "回答正确" else "回答错误",question.explanation(input,record),
                listOf(PracticeAction(label,::advance)),::advance,body=if(correct) null else {{ ArchivedImageFallback() }})
        }
    }
}

private const val historyKey = "ziliao_histories"

private fun readFill(storage: PracticeStore,key: String = historyKey): List<JsonObject> {
    val value = storage.get(key)?.let { runCatching { Json.parseToJsonElement(it) }.getOrNull() } ?: return emptyList()
    val array = (if (value is JsonPrimitive && value.isString) runCatching { Json.parseToJsonElement(value.content) }.getOrNull() else value) as? JsonArray
    return array?.filterIsInstance<JsonObject>().orEmpty()
}

private fun saveFillResult(store: PracticeStore,type: FillType,seconds: Int,records: List<JsonObject>) {
    val correct = fillSessionCorrect(type, records)
    val now = nowMillis()
    val record = buildJsonObject {
        put("id",now); put("date",localizedDateTime(now)); put("tixing",type.historyTitle); put("duishu",correct)
        if (type.subtype == null) put("tishu",type.total) else { put("questionType",type.subtype); put("tishu",type.total.toString()) }
        put("timeTaken",seconds); put("questions",JsonArray(records.toList()))
        if (type != FillType.TO_PERCENT && type != FillType.TO_FRACTION) {
            val percent = correct * 100 / type.total
            put("evaluation",when { percent >= 90 -> "优秀"; percent >= 80 -> "良好"; percent >= 70 -> "中等"; percent >= 60 -> "及格"; else -> "需努力" })
        }
    }
    val all = listOf(record) + readFill(store)
    store.put(historyKey,JsonArray(if (type == FillType.BASE || type.subtype != null) all else all.take(100)).toString())
}

private fun loadFillHistory(store: PracticeStore): List<JsonObject> {
    var list = readFill(store)
    if (list.isEmpty()) {
        val old = readFill(store,"ziliao_histories_old")
        if (old.isNotEmpty()) {
            list = old.map { record -> buildJsonObject {
                put("id",nowMillis() + kotlin.random.Random.nextDouble()); put("isExpanded",false)
                put("tixing",record.string("tixing").ifEmpty { "未知类型" }); put("date",record.string("date").ifEmpty { localizedDateTime(nowMillis()) })
                listOf("duishu","tishu","timeTaken").forEach { put(it, record[it] ?: JsonPrimitive(0)) }
                put("questions",record["questions"] ?: JsonArray(emptyList()))
            } }
            store.put(historyKey,JsonArray(list).toString()); store.remove("ziliao_histories_old")
        }
    }
    val dates = list.associate { it.string("date") to fillHistoryDate(it.string("date")) }
    list = list.sortedWith { a, b ->
        val earlier = dates[a.string("date")]
        val later = dates[b.string("date")]
        if (earlier == null || later == null) 0 else later.compareTo(earlier)
    }
    if (list.size <= 1500 && list.sumOf { it.integer("tishu") } <= 1500) return list
    var count = 0
    var first = list.size
    for (i in list.indices.reversed()) {
        count += list[i].integer("tishu"); if (count > 1500) { first = i+1; break }
    }
    if (count <= 1500 && list.size > 1500) first = list.size-1500
    val compact = list.mapIndexed { i,record ->
        if (i < first) JsonObject(record.filterKeys { it in setOf("id","date","tixing","duishu","tishu","timeTaken","isExpanded") }) else record
    }.takeLast(1500)
    if (list.size != compact.size) store.put(historyKey,JsonArray(compact).toString())
    return compact
}

@Composable internal fun FillHistory(store: PracticeStore,back: () -> Unit) {
    var records by remember { mutableStateOf(loadFillHistory(store)) }
    var filter by remember { mutableStateOf("全部") }
    var detail by remember { mutableStateOf<JsonObject?>(null) }
    var expanded by remember { mutableIntStateOf(-1) }
    var clear by remember { mutableStateOf(false) }
    var message by remember { mutableStateOf("") }
    var chooseFilter by remember { mutableStateOf(false) }
    val colors = practiceColors
    val paper = colors.surface
    val card = colors.fill
    val ink = colors.text
    AnalysisPage("练习历史",back,store) {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(10.dp)) {
            BoxWithConstraints(Modifier.fillMaxWidth()) {
                val stack = maxWidth / androidx.compose.ui.platform.LocalDensity.current.fontScale < 290.dp
                if (stack) Column(verticalArrangement=Arrangement.spacedBy(6.dp)) {
                    AButton(filter,Modifier.fillMaxWidth().heightIn(min=48.dp),paper,ink){ chooseFilter=true }
                    AButton("清除记录",Modifier.fillMaxWidth().heightIn(min=48.dp),colors.fill,colors.danger){clear=true}
                } else Row(Modifier.fillMaxWidth(),horizontalArrangement=Arrangement.spacedBy(9.dp),verticalAlignment=Alignment.CenterVertically) {
                    AButton(filter,Modifier.weight(1f).heightIn(min=48.dp),paper,ink){ chooseFilter=true }
                    AButton("清除记录",Modifier.widthIn(min=94.dp).heightIn(min=48.dp),colors.fill,colors.danger){clear=true}
                }
            }
            val filtered=records.filter { filter=="全部" || it.string("tixing")==filter }
            if(filtered.isEmpty()) AText("暂无数据",16f,Modifier.fillMaxWidth().padding(20.dp),ink,center=true)
            else AText("总正确率：${fillHistoryRate(filtered)}%",16f,Modifier.fillMaxWidth().padding(vertical=9.dp)
                .background(colors.fill,RoundedCornerShape(5.dp)).padding(10.dp),ink,bold=true)
            filtered.forEachIndexed { index,item ->
                Column(Modifier.fillMaxWidth().padding(bottom=9.6.dp).background(card,RoundedCornerShape(6.dp)).padding(9.6.dp)) {
                    Row(Modifier.fillMaxWidth().heightIn(min=51.2.dp).clickable {expanded=if(expanded==index) -1 else index},verticalAlignment=Alignment.CenterVertically) {
                        AText("${index+1}. ${item.string("date")} ${item.string("tixing")}\n答对情况：${item.string("duishu")}/${item.string("tishu")} 用时：${item.string("timeTaken")}秒",
                            16f,Modifier.weight(1f),ink,line=1.6f)
                        AText(if(expanded==index)"▲" else "▼",12f,ink=ink)
                    }
                    if(expanded==index) AButton("查看详情",Modifier.fillMaxWidth().padding(top=8.dp).heightIn(min=48.dp),
                        colors.actionSoft,colors.actionText){if(item.records("questions").isEmpty())message="该记录暂无详细题目信息" else detail=item}
                }
            }
        }
        detail?.let { current ->
            PracticeModal("答题详情", { detail=null }, dismissOutside=true) { focus ->
            Column(Modifier.fillMaxWidth().fillMaxHeight(.80f)) {
                Row(Modifier.fillMaxWidth().heightIn(min=51.dp).background(colors.fill).padding(start=12.dp),verticalAlignment=Alignment.CenterVertically) {
                    AText("答题详情",15.4f,Modifier.weight(1f),ink,bold=true)
                    Box(Modifier.size(48.dp).focusRequester(focus).clickable { detail=null }
                        .semantics { contentDescription="关闭" }, contentAlignment=Alignment.Center) { AText("×",22f,ink=ink) }
                }
                Column(Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(horizontal=10.dp)) {
                    current.records("questions").forEachIndexed { i,q ->
                        val row=fillDisplay(current.string("tixing"),q,false)
                        Row(Modifier.fillMaxWidth().padding(top=9.6.dp).height(IntrinsicSize.Min).background(paper,RoundedCornerShape(4.dp))) {
                            Spacer(Modifier.width(3.8.dp).fillMaxHeight().background(if(row.correct) colors.success else colors.danger))
                            Column(Modifier.weight(1f).padding(9.6.dp)) {
                                AText("(${i+1}) ${row.question}",16f,ink=ink,line=1.6f)
                                AText("你的答案：${row.actual}",16f,Modifier.padding(top=4.8.dp),ink=ink,line=1.6f)
                                AText("正确答案：${row.expected}",16f,Modifier.padding(top=4.8.dp),ink=ink,line=1.6f)
                            }
                        }
                    }
                }
            }
            }
        }
    }
    if(chooseFilter) ChoiceTypeSheet(listOf("全部")+FillType.entries.map{it.historyTitle},filter,{chooseFilter=false},true){
        filter=it;expanded=-1;chooseFilter=false
    }
    if(message.isNotEmpty()) {
        PracticeToast(message);LaunchedEffect(message){delay(2000);message=""}
    }
    if(clear) PracticeActionDialog("提示","确定要清除所有记录吗？",listOf(PracticeAction("取消",{clear=false}),PracticeAction("确定",{
        store.remove(historyKey);records=emptyList();clear=false;message="已清除"
    })),{clear=false})
}
