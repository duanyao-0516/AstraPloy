package astraploy.arithmetic

import astraploy.ui.PracticeTheme
import astraploy.ui.practiceColors

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import astraploy.ui.V93Page
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import astraploy.platform.*
import kotlinx.coroutines.delay
import kotlinx.serialization.json.*
import kotlin.math.abs
import kotlin.math.floor
import kotlin.math.pow

private fun decode(text: String): String {
    val bytes = mutableListOf<Byte>()
    val raw = text.encodeToByteArray()
    var i = 0
    while (i < raw.size) {
        if (raw[i].toInt() == '%'.code && i + 2 < raw.size) {
            val first = raw[i+1].toInt().toChar().digitToIntOrNull(16)
            val second = raw[i+2].toInt().toChar().digitToIntOrNull(16)
            if (first != null && second != null) { bytes += (first * 16 + second).toByte(); i += 3; continue }
        }
        bytes += raw[i++]
    }
    return bytes.toByteArray().decodeToString()
}

internal fun arithmeticOptions(route: String): Map<String,String> = route.substringAfter('?', "").split('&').filter { '=' in it }
    .associate { decode(it.substringBefore('=')) to decode(it.substringAfter('=')) }

internal fun practiceFromRoute(params: Map<String,String>): Practice? {
    val mode = when (params["mode"]) { "2-back" -> 2; "1-back" -> 1; else -> 0 }
    fun values(name: String, valid: Set<String>, fallback: List<String>): List<String> {
        val input = params[name] ?: return fallback
        val data = runCatching { Json.parseToJsonElement(input) as? JsonArray }.getOrNull() ?: return emptyList()
        return data.mapNotNull { (it as? JsonPrimitive)?.content?.takeIf { v -> v in valid } }.takeIf { it.size == data.size }.orEmpty()
    }
    if (params["powerType"] == "true") {
        val levels = values("powerModes",setOf("square","cube"),listOf("square"))
        if (levels.isEmpty()) return null
        val power = Power((params["baseDigits"]?.toIntOrNull() ?: 2).coerceIn(1,3),levels,params["rangeType"] == "range",
            params["baseMin"].orEmpty(),params["baseMax"].orEmpty())
        return Practice(-1,back=mode,power=power,routeTitle=params["tixing"] ?: "幂运算")
    }
    if ("firstDigits" in params && "operators" in params) {
        val first = params["firstDigits"]?.toIntOrNull()?.takeIf { it in 1..4 } ?: return null
        val ops = values("operators",setOf("+","-","×","÷","/"),emptyList())
        if (ops.isEmpty()) return null
        val type = params["secondType"]?.takeIf { it in setOf("digits","fixed","range") } ?: return null
        val min = params["secondRangeMin"]?.toIntOrNull() ?: 10
        val max = params["secondRangeMax"]?.toIntOrNull() ?: 99
        if (type == "fixed" && params["secondFixed"]?.toIntOrNull() == null || type == "range" && min > max) return null
        val custom = Custom(first,ops,type,(params["secondDigits"]?.toIntOrNull() ?: 2).coerceIn(1,4),params["secondFixed"].orEmpty(),min.toString(),max.toString())
        return Practice(0,back=mode,custom=custom,routeTitle=params["tixing"] ?: "自定义")
    }
    val kind = params["tihao"]?.toIntOrNull()?.takeIf { it in 1..18 } ?: return null
    return Practice(kind,back=mode,routeTitle=params["tixing"] ?: params["title"] ?: "")
}

internal data class LegacyQuestion(val text: String,val answer: Double)
internal data class LegacyResponse(val question: LegacyQuestion,val value: Double?,val correct: Boolean?)

internal class LegacyQuiz(val custom: Boolean,val config: Practice,val mode: String,val generator: Generator,
                          val nbackEnabled: Boolean = mode != "normal") {
    val depth = if (custom) when(mode) {"1-back" -> 1; "2-back" -> 2; else -> 0} else if (mode == "2-back") 2 else 1
    var number = 1
        private set
    val rows = mutableListOf<LegacyResponse>()
    var current = generate()
        private set
    var done = false
        private set
    val title: String get() = config.title
    val count: Int get() = if (custom) 10 else config.count
    val right: Int get() = rows.count { it.correct == true }
    val warmUp: Boolean get() = nbackEnabled && number <= depth

    private fun generate(): LegacyQuestion {
        if (!custom) {
            val question = if (config.kind == 3) generator.worksheet(config) else generator.generate(config)
            val value = if (question.operator == "/") question.first.toDouble() / question.second else question.answer
            return LegacyQuestion(question.text,value)
        }
        fun digits(n: Int): Double {
            val low = 10.0.pow(n - 1)
            return floor(generator.random() * (10.0.pow(n) - low)) + low
        }
        val options = config.custom
        var a = digits(options.firstDigits)
        val op = options.operators[(generator.random() * options.operators.size).toInt()]
        var b = if (options.secondType == "digits") digits(options.secondDigits) else options.fixed.toDouble()
        if (op == "-" && a < b) { val swap = a; a = b; b = swap }
        else if (op == "÷") a = b * digits(options.firstDigits - 1)
        val answer = when (op) { "+" -> a+b; "-" -> a-b; "×" -> a*b; "÷" -> a/b; else -> 0.0 }
        fun format(v: Double): String = v.toString().removeSuffix(".0")
        return LegacyQuestion("${format(a)} $op ${format(b)}",answer)
    }

    fun submit(raw: String): Boolean? {
        if (done) return null
        if (custom && !nbackEnabled) {
            val user = parseAnswer(raw)
            val judged = abs(user-current.answer) < .01
            rows += LegacyResponse(current,user,judged)
            done = number >= count
            if (!done) current = generate()
            number++
            return judged
        }
        val index = number - depth - 1
        var judged: Boolean? = null
        if (warmUp) rows += LegacyResponse(current,null,null) else {
            if (index !in rows.indices) return null
            val old = rows[index]
            val user = parseAnswer(raw)
            val target = old.question.answer.fixed(2).toDouble()
            val error = if (config.kind == 18) null else tolerance(config.kind,"")
            judged = if (custom) abs(user - target) < .01 else if (error == null) user == target
                else (1 - error) * target <= user && user <= (1 + error) * target
            rows[index] = old.copy(value=user,correct=judged)
            if (if (custom) number + 1 < count + depth else number <= count) rows += LegacyResponse(current,null,null)
        }
        done = !warmUp && (if (custom) number + 1 >= count + depth else number >= count + depth)
        if (!done || !custom) current = generate()
        number++
        return judged
    }

    fun record(seconds: Int, date: String, hasHistory: Boolean): JsonObject {
        val evaluated = if (custom) rows.filter { it.correct != null } else rows
        val n = evaluated.size
        return buildJsonObject {
            put("date",date)
            put("tixing",title)
            put("duishu",right)
            put("tishu",n)
            put("timeTaken",secondsText(seconds))
            put("mode",mode)
            if (custom) {
                put("tihao",0)
                put("nback",depth)
                put("accuracy",if(n == 0) JsonPrimitive(0) else JsonPrimitive((right.toDouble()/n*100).fixed(2)))
            } else {
                put("accuracy",jsRound(right.toDouble()/n*100))
                put("evaluation",config.rating(right,n,seconds))
                put("questions",buildJsonArray {
                    for (row in rows) add(buildJsonObject {
                        put("question",row.question.text)
                        val entered = row.value
                        put("userAnswer",if(entered==null || entered==0.0 || !entered.isFinite()) JsonPrimitive("未作答")
                            else if(entered.toLong().toDouble()==entered) JsonPrimitive(entered.toLong()) else JsonPrimitive(entered))
                        put("correctAnswer",row.question.answer.fixed(if(hasHistory && config.kind == 18) 3 else 2))
                        put("isCorrect",row.correct==true)
                    })
                })
            }
        }
    }
}

@Composable
internal fun RouteMissing(back: () -> Unit) {
    PracticeBackHandler(onBack=back)
    Column(Modifier.fillMaxWidth().padding(20.dp)) {
        Text("本入口缺少有效的练习参数")
        TextButton(back) { Text("返回") }
    }
}

@Composable
internal fun LegacyArithmetic(path: String, params: Map<String,String>, store: PracticeStore, back: () -> Unit) {
    val config = practiceFromRoute(params)
    if (config == null) { RouteMissing(back); return }
    if (path == "pages/wait/wait") {
        var left by remember { mutableIntStateOf(5) }
        LaunchedEffect(Unit) { while(left>0) {delay(1000); left--} }
        if (left>0) {
            PracticeBackHandler(onBack=back)
            V93Page("星策",back) {
                BoxWithConstraints(Modifier.fillMaxSize()) {
                    val u=maxWidth/750
                    Column(Modifier.fillMaxWidth().padding(top=u*350),horizontalAlignment=Alignment.CenterHorizontally) {
                        Text("请做好准备，倒计时${left}秒，进入计算页面",fontSize=16.sp)
                        if(config.kind==6 || config.kind==7) Text(if(config.kind==6) "只计算首位,无需四舍五入,如 328÷17,答案为 1" else "只计算前两位位,无需四舍五入,如 328÷171,答案为 18",
                            Modifier.padding(top=u*40),fontSize=15.sp,color=practiceColors.secondary)
                    }
                }
            }
        } else ArithmeticContent(back, store, null, direct=config)
        return
    }
    val custom = path == "pages/customcalc/customcalc"
    if ((custom && (config.kind!=0 || config.custom.secondType=="range")) || (!custom && config.kind !in 1..18)) { RouteMissing(back); return }
    val mode = (params["mode"] ?: if(custom) "normal" else "1-back").lowercase()
    var serial by remember { mutableIntStateOf(0) }
    key(serial) {
        val quiz = remember { LegacyQuiz(custom,config,mode,Generator(),if(custom) params["mode"]!="normal" else true) }
        var elapsed by remember { mutableIntStateOf(0) }
        var raw by remember { mutableStateOf("") }
        var step by remember { mutableIntStateOf(quiz.number) }
        var result by remember { mutableStateOf<JsonObject?>(null) }
        var feedback by remember { mutableStateOf("") }
        var showExit by remember { mutableStateOf(false) }
        var showSummary by remember { mutableStateOf(false) }
        var draft by remember { mutableStateOf(false) }
        val exit = { if(!custom && result==null && quiz.number<=quiz.count) showExit=true else back() }
        PracticeBackHandler(onBack=exit)
        PracticeAppHideHandler(enabled = !custom, onHide = exit)
        LaunchedEffect(result) { if(result==null) while(true) {delay(1000);elapsed++} }
        fun submit() {
            val accepted = quiz.submit(raw)
            if (accepted!=null) feedback = if(accepted) "对" else "错"
            raw=""
            step=quiz.number
            if(quiz.done) {
                val previous=store.readList("quiz_histories")
                val now=nowMillis()
                val record=quiz.record(elapsed,if(custom) localizedDateTime(now) else localDateTime(now),store.get("quiz_histories")!=null)
                store.put("quiz_histories",JsonPrimitive(JsonArray(previous+record).toString()).toString())
                result=record
                showSummary=!custom
            }
        }
        val classic=store.get("isNightMode")!="true"
        val render: @Composable () -> Unit = {
            V93Page(if(custom) "自定义题型" else "星策",exit) {
                // This registered v93 route initializes its timer but never sets showContainer.
                // The archived Android renderer consequently hides the entire customcalc body.
                if(!custom) {
                    if(result==null) LivePractice(step,quiz.count,quiz.current.text,quiz.title,raw,{raw=it},
                        Generator().keyboard(if(store.get("isReversedKeyboard")=="true") "reversed" else "normal"),
                        config.standards(),"",config.kind,quiz.depth,quiz.warmUp,elapsed,true,{},::submit,{serial++},{draft=true},
                        feedback,store.get("isPenMode")=="true",legacy=true)
                    else ResultBoard(result,null,elapsed,back,{serial++},{draft=true},{})
                    if(draft) DraftPad(legacy=true) { draft=false }
                }
            }
        }
        if (classic) render() else PracticeTheme("night", render)
        if(showExit || showSummary) {
            val close={showExit=false;showSummary=false}
            ArithmeticDialog(if(showSummary) "练习结果" else "提示",
                if(showSummary) "共答对了：${quiz.right}道题，共答错了：${quiz.rows.count { it.correct==false }}道题，总计用时：${secondsText(elapsed)}" else "确定要退出当前练习吗？",
                close,listOf((if(showSummary) "确定" else "取消") to close,(if(showSummary) "返回" else "确定") to back))
        }
    }
}
