package astraploy.analysis

import astraploy.ui.practiceColors
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.Alignment
import astraploy.platform.PracticeBackHandler
import astraploy.ui.PracticeAction
import astraploy.ui.PracticeActionDialog
import astraploy.ui.PracticeToast
import kotlinx.coroutines.delay
import androidx.compose.runtime.*
import androidx.compose.ui.platform.InterceptPlatformTextInput
import androidx.compose.ui.platform.LocalFocusManager
import kotlinx.coroutines.awaitCancellation
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.*
import kotlin.math.abs
import kotlin.math.floor
import kotlin.random.Random

internal val worksheetFields = listOf("基期A′","基期B′","增长量x1","增长量x2","现期比重P","基期比重P′","两期比重差d","比值增长率k","基期和S","基期差D","隔年增长率r","AB和增长率r3","AB差增长率r4")
internal val worksheetFormulas = listOf("A'=A/(1+r1)","B'=B/(1+r2)","x1=A-A'","x2=B-B'","P=A/B","P'=A'/B'","d=A/B * ((r1-r2)/(1+r1))","k=((r1-r2)/(1+r2))","S=A'+B'","D=B'-A'","r=r1+r2+r1*r2","r3=(A+B)/(A'+B')-1","r4=(B-A)/(B'-A')-1")

internal data class WorksheetData(val a: Double,val b: Double,val rate1: Double,val rate2: Double) {
    fun solutions(customPercent: Boolean = false): List<String> {
        val r1 = if (customPercent) rate1 / 100 else rate1
        val r2 = if (customPercent) rate2 / 100 else rate2
        val a0 = a / (1 + r1); val b0 = b / (1 + r2)
        val k = if (customPercent) (rate1 - rate2)/(1 + r2) else 100*(r1 - r2)/(1+r2)
        val combined = if (customPercent) 100*(r1+r2+rate1/100*rate2/100) else 100*(r1+r2+r1*r2)
        return listOf(a0,b0,a-a0,b-b0,100*a/b,100*a0/b0,100*a/b*((r1-r2)/(1+r1)),k,a0+b0,b0-a0,
            combined,100*((a+b)/(a0+b0)-1),100*((b-a)/(b0-a0)-1)).map { fixed(it,2) }
    }
    companion object {
        fun random(next: () -> Double = { Random.nextDouble() }): WorksheetData {
            fun draw(lo: Int,hi: Int) = floor(next()*(hi-lo+1)+lo).toInt()
            val a = draw(100,1000); val b = draw(100,1000)
            val r1 = draw(10,500)/1000.0; val r2 = draw(10,500)/1000.0
            return WorksheetData(minOf(a,b).toDouble(),maxOf(a,b).toDouble(), if (draw(1,2) == 1) -r1 else r1,r2)
        }
    }
}
private val decimalPrefix = Regex("""^[+-]?(?:Infinity|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)""")

private fun worksheetNumber(text: String): Double? = decimalPrefix.find(text.trimStart())?.value?.toDoubleOrNull()

internal fun worksheetCorrect(input: String,solution: String): Boolean {
    val user = worksheetNumber(input.replace("个百分点","").replace("%","")) ?: return false
    val answer = worksheetNumber(solution.replace("个百分点","").replace("%","")) ?: return false
    return abs((user-answer)/answer) <= 0.05
}

@OptIn(androidx.compose.ui.ExperimentalComposeUiApi::class)
@Composable internal fun WorksheetScreen(back: () -> Unit, store: astraploy.platform.PracticeStore) {
    var mode by remember { mutableStateOf("随机") }
    var randomData by remember { mutableStateOf<WorksheetData?>(null) }
    val inputs = remember { mutableStateListOf<String>().apply { addAll(List(13) { "" }) } }
    val custom = remember { mutableStateListOf("","","","") }
    var customResult by remember { mutableStateOf(emptyList<String>()) }
    var reveal by remember { mutableStateOf(false) }
    var confirm by remember { mutableStateOf(false) }
    var clearCustom by remember {mutableStateOf(false)}
    var pendingScore by remember { mutableStateOf<String?>(null) }
    var resultScore by remember { mutableStateOf("") }
    fun refresh() {
        randomData = WorksheetData.random()
        inputs.indices.forEach { inputs[it] = "" }
        pendingScore = null
        resultScore = ""
        reveal = false
    }
    var formula by remember { mutableStateOf("") }
    var formulaDisplay by remember { mutableIntStateOf(0) }
    var collapsed by remember { mutableStateOf(false) }
    var score by remember { mutableStateOf("") }
    LaunchedEffect(pendingScore) {
        val result = pendingScore ?: return@LaunchedEffect
        delay(500)
        resultScore = result
        score = result
        reveal = true
        pendingScore = null
    }
    val rnd=mode=="随机"
    val focus = LocalFocusManager.current
    val editor = remember(rnd, focus) { WorksheetEditor(if (rnd) inputs else custom) { focus.clearFocus() } }
    val openScratch = LocalScratch.current
    PracticeBackHandler(editor.activeIndex != null) { editor.done() }
    CompositionLocalProvider(LocalScratch provides { page ->
        editor.done()
        openScratch(page)
    }) {
        val values = randomData
        val solutions = remember(values) { values?.solutions().orEmpty() }
        // A second tap on a focused text field can request the platform IME even with
        // showKeyboardOnFocus disabled. This worksheet already supplies its numeric keypad.
        InterceptPlatformTextInput(interceptor = { _, _ -> awaitCancellation() }) {
            WorksheetPage(
                back = { editor.done(); back() }, store = store, random = rnd, data = values, custom = custom,
                results = if (rnd) solutions else customResult, answers = inputs, revealed = reveal,
                checking = pendingScore != null, resultScore = resultScore,
                collapsed = collapsed, onCollapse = { collapsed = !collapsed },
                onMode = { editor.done(); mode = it }, editor = editor,
                onFormula = { text, toggle ->
                    editor.done()
                    formula = if (toggle && formula == text) "" else text
                    formulaDisplay++
                },
                onReset = {
                    editor.done()
                    if (!rnd) clearCustom = true else if (values == null) refresh() else confirm = true
                },
                onSubmit = {
                    editor.done()
                    if (rnd) {
                        score = ""
                        pendingScore = "得分：${solutions.indices.count { worksheetCorrect(inputs[it], solutions[it]) }}/${inputs.count { it.isNotEmpty() }}"
                    } else {
                        val n = custom.map { worksheetNumber(it) ?: 0.0 }
                        customResult = WorksheetData(n[0], n[1], n[2], n[3]).solutions(true)
                    }
                },
            )
        }
    }
    if(formula.isNotEmpty()) {
        PageShade({formula=""},0f) {AText(formula,15.36f,Modifier.align(Alignment.Center).analysisOverlaySurface().background(practiceColors.toast,RoundedCornerShape(4.8.dp))
            .padding(horizontal=14.4.dp,vertical=9.6.dp),ink=practiceColors.onToast)}
        LaunchedEffect(formulaDisplay){delay(5000);formula=""}
    }
    if(score.isNotEmpty()){PracticeToast(score);LaunchedEffect(score){delay(if (score == "已清空数据") 1500L else 2000L);score=""}}
    if(confirm || clearCustom) {
        val dismiss={confirm=false;clearCustom=false}
        PracticeActionDialog("确认",if(clearCustom) "确定要清空所有数据吗？" else "确定要刷新数据吗？这将清空所有已输入的答案。",
            listOf(PracticeAction("取消",dismiss),PracticeAction("确定",{
                if(clearCustom) {custom.indices.forEach{custom[it]=""};customResult=emptyList();score="已清空数据"} else refresh()
                dismiss()
            })),dismiss)
    }
}
