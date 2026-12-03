package astraploy

import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.background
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
import androidx.compose.foundation.border
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import astraploy.platform.*
import astraploy.ui.practiceColors
import astraploy.ui.V93Page
import astraploy.ui.PracticeAction
import astraploy.ui.PracticeActionDialog
import kotlinx.coroutines.delay
import kotlinx.serialization.json.*
import astraploy.arithmetic.jsDisplay
import kotlin.random.Random

internal class ArchiveGrid(val start: Long, next: () -> Double = { Random.nextDouble() }) {
    val cells: List<Int>
    var score = 0
        private set
    init {
        val remaining = (1..25).toMutableList()
        cells = List(25) { index ->
            val size = 25 - index
            val picked = (next() * size).toInt()
            val value = remaining[picked]
            remaining[picked] = remaining[size-1]
            remaining[size-1] = value
            value
        }
    }
    fun select(value: Int, epoch: Long): Double? {
        if (value != score+1) return null
        score = value
        return if (score==25) (epoch-start)/1000.0 else null
    }
}

internal fun archiveGridClock(seconds: Int) = if (seconds > 21599) "6小时，不想继续了gg" else
    listOf(seconds/3600,seconds/60%60,seconds%60).joinToString(":") { it.toString().padStart(2,'0') }

private val decimalInput = Regex("""[+-]?(?:(?:[0-9]+\.?[0-9]*|\.[0-9]+)(?:[eE][+-]?[0-9]+)?|Infinity)""")

private fun jsNumber(raw: String): Double {
    val input = raw.trim { it in '\u0009'..'\u000D' || it in "\u0020\u00A0\u1680\u2028\u2029\u202F\u205F\u3000\uFEFF" || it in '\u2000'..'\u200A' }
    if (input.isEmpty()) return 0.0
    val bitsPerDigit = when (input.take(2).lowercase()) {
        "0x" -> 4
        "0o" -> 3
        "0b" -> 1
        else -> return if (decimalInput.matches(input)) input.toDoubleOrNull() ?: Double.NaN else Double.NaN
    }
    val digits = input.substring(2)
    val radix = 1 shl bitsPerDigit
    if (digits.isEmpty() || digits.any { it !in "0123456789abcdefABCDEF" || it.digitToIntOrNull(radix) == null }) return Double.NaN
    val significant = digits.trimStart('0')
    if (significant.isEmpty()) return 0.0
    if (significant.length > 1024 / bitsPerDigit + 1) return Double.POSITIVE_INFINITY
    val binary = significant.map { it.digitToInt(radix).toString(2).padStart(bitsPerDigit, '0') }.joinToString("").trimStart('0')
    if (binary.length > 1024) return Double.POSITIVE_INFINITY
    if (binary.length <= 53) return binary.toLong(2).toDouble()
    val highBits = binary.take(53).toLong(2)
    val roundUp = binary[53] == '1' && ('1' in binary.drop(54) || highBits % 2L != 0L)
    val scale = Double.fromBits((1023L + binary.length - 53) shl 52)
    return (highBits + if (roundUp) 1 else 0).toDouble() * scale
}

internal fun archiveCalculator(first: String, rateA: String, second: String, rateB: String): List<String> {
    val a=jsNumber(first); val b=jsNumber(second)
    val da=jsNumber(rateA); val db=jsNumber(rateB)
    // Number + input string performs concatenation in tabone.reflashData before division.
    val oneA=jsNumber("1"+rateA); val oneB=jsNumber("1"+rateB)
    val baseA=a/oneA; val baseB=b/oneB
    return listOf(baseA,a-baseA,baseB,b-baseB,a/b,baseA/baseB,a/b*((da-db)/oneA),a/b*((da-db)/oneB)).map(::jsDisplay) +
        listOf(rateA+rateB+jsDisplay(da*db),first+second,jsDisplay(b-a))
}

@Composable
internal fun ArchivePage(route: String,storage: PracticeStore,back: () -> Unit) {
    val path=route.substringBefore('?').trimStart('/')
    PracticeBackHandler(onBack=back)
    V93Page("星策",back,background=MaterialTheme.colorScheme.background) {
        when (path) {
            "pages/grid/grid" -> GridPage(storage,back)
            "pages/tabone/tabone" -> CalculatorPage()
            "pages/chucun/chucun", "pages/logs/logs" -> {
                // v93 replaces formatTime(Date) with formatTime(value,format). The caller passes
                // only a Date, so any nonempty list fails before the original setData call.
                val logs=remember { runCatching { Json.parseToJsonElement(storage.get("logs") ?: "[]") }.getOrNull() }
                if(logs!=null && logs !is JsonNull && !(logs is JsonArray && logs.isEmpty())) Text("记录无法显示：原版日期格式参数缺失",Modifier.padding(16.dp))
            }
            "pages/today/today" -> Text("today.wxml")
            "pages/learn/learn" -> Text("learn.wxml")
        }
    }
}

@Composable
private fun GridPage(storage: PracticeStore,back: () -> Unit) {
    val ui = practiceColors
    var generation by remember { mutableIntStateOf(0) }
    key(generation) {
        val game=remember { ArchiveGrid(nowMillis()) }
        var seconds by remember { mutableIntStateOf(0) }
        var score by remember { mutableIntStateOf(0) }
        var result by remember { mutableStateOf<String?>(null) }
        LaunchedEffect(result) {
            if(result==null) while(seconds<=21599) {delay(1000);seconds++}
        }
        BoxWithConstraints(Modifier.fillMaxSize().background(ui.canvas)) {
        val r=maxWidth/750
        Column(Modifier.fillMaxSize().padding(start=8.dp,end=8.dp,top=38.dp),horizontalAlignment=Alignment.CenterHorizontally) {
            Box(Modifier.fillMaxWidth().height(37.5.dp),contentAlignment=Alignment.CenterStart) {
                Text("从数字1开始从小到大依次点击",style=TextStyle(fontSize=15.sp,color=ui.text))
            }
            Row(Modifier.fillMaxWidth().height(50.dp),verticalAlignment=Alignment.CenterVertically) {
                for(label in listOf("用时：${archiveGridClock(seconds)}","当前：$score")) Box(Modifier.weight(1f),contentAlignment=Alignment.Center) {
                    Text(label,style=TextStyle(fontSize=20.sp,color=ui.text))
                }
            }
            game.cells.chunked(5).forEach { row ->
                Row(Modifier.fillMaxWidth(.99f).padding(top=r*11+1.dp,bottom=1.dp)) {
                    row.forEach { value ->
                        Box(Modifier.weight(1f).padding(horizontal=1.dp).height(r*120)) {
                        val shape=RoundedCornerShape(r*15)
                        Box(Modifier.fillMaxSize().clip(shape)
                            .background(ui.surface).border(1.dp, ui.muted, shape)
                            .clickable(enabled=result==null, role=Role.Button) {
                                val time=game.select(value,nowMillis())
                                score=game.score
                                if(time!=null) {
                                    val best=storage.get("maxScore")?.trim('"')?.toDoubleOrNull()?.takeUnless { it==0.0 } ?: 999.0
                                    result=if(time<best) "新记录！！你的时间："+jsDisplay(time) else "你的时间："+jsDisplay(time)+" 秒，最高记录："+jsDisplay(best)+" 秒"
                                    storage.put("maxScore",jsDisplay(minOf(time,best)))
                                }
                            },contentAlignment=Alignment.Center) {Text(value.toString(),style=TextStyle(fontSize=(r*65).value.sp,color=ui.text))} }
                    }
                }
            }
        }
        }
        result?.let { text -> PracticeActionDialog("游戏结束",text,listOf(PracticeAction("返回",back),PracticeAction("再来",{generation++})),{result=null}) }
    }
}

@Composable
private fun CalculatorPage() {
    val titles=listOf("输入 A","输入 a%","输入 B","输入 b%")
    val hints=listOf("请输入现期A","请输入增长率a","请输入现期B","请输入增长率b")
    val names=listOf("基期A/(1+a)","增长量A-A/(1+a)","基期B/(1+b)","增长量B-B/(1+b)","比重A/B","基期比重(A/(1+a))/(B/(1+b))",
        "比重差A/B * ((a-b)/(1+a))","平均数差 A/B * ((a-b)/(1+b))","隔期增长率 a+b+ab","加法 A+B","减法 B-A")
    val inputs=remember { mutableStateListOf("","","","") }
    var answers by remember { mutableStateOf(List(names.size){""}) }
    val ui = practiceColors
    Column(Modifier.fillMaxSize().background(ui.surface)) {
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(horizontal=20.dp)) {
            (titles + names).forEachIndexed { index, name ->
                Row(
                    Modifier.fillMaxWidth().heightIn(min=48.dp),
                    verticalAlignment=Alignment.CenterVertically
                ) {
                    Text(name, Modifier.weight(.65f).padding(vertical=5.dp), color=ui.text,fontSize=15.sp)
                    if (index < inputs.size) {
                        BasicTextField(inputs[index], {inputs[index]=it}, Modifier.weight(1f).padding(start=5.dp),
                            singleLine=true, textStyle=TextStyle(color=ui.text,fontSize=15.sp),
                            decorationBox={ field ->
                                Box {
                                    if (inputs[index].isEmpty()) Text(hints[index], color=ui.muted,fontSize=15.sp)
                                    field()
                                }
                            })
                    } else {
                        Text(answers[index-inputs.size], Modifier.weight(1f).padding(start=5.dp),fontSize=15.sp)
                    }
                }
                HorizontalDivider(color=ui.line,thickness=1.dp)
            }
        }
        Button(
            { answers=archiveCalculator(inputs[0],inputs[1],inputs[2],inputs[3]) },
            Modifier.fillMaxWidth().padding(bottom=5.dp),
            shape=RoundedCornerShape(8.dp),colors=ButtonDefaults.buttonColors(containerColor=ui.action,contentColor=ui.onAction)
        ) { Text("提交") }
    }
}
