package astraploy.arithmetic

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.ui.draw.shadow
import astraploy.resources.Res
import astraploy.resources.analysis_scratch
import org.jetbrains.compose.resources.painterResource
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.foundation.text.TextAutoSize
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import astraploy.ui.practiceColors
import androidx.compose.ui.graphics.ColorFilter
import astraploy.ui.PracticeToast
import androidx.compose.ui.zIndex
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.*
import kotlinx.coroutines.delay
import kotlin.math.abs
import kotlin.math.floor

@Composable
internal fun LivePractice(number: Int,count: Int,problem: String,title: String,raw: String,setRaw: (String) -> Unit,
                          keys: List<Int>, standard: Standards?, operator: String,kind: Int,backDepth: Int,warmUp: Boolean,
                          seconds: Int,showTime: Boolean,toggleTime: () -> Unit,submit: () -> Unit,restart: () -> Unit,
                          draft: () -> Unit,message: String,penMode: Boolean,legacy: Boolean = false,draftOpen:Boolean=false) {
    val density = LocalDensity.current
    val ui = practiceColors
    val ink = ui.text
    val bg = ui.fill
    val keyBg = ui.surface
    val utility = ui.actionSoft
    var height by remember { mutableFloatStateOf(8f) }
    var width by remember { mutableFloatStateOf(26f) }
    var bottom by remember { mutableFloatStateOf(4f) }
    var align by remember { mutableIntStateOf(0) }
    var feedback by remember { mutableStateOf("") }
    LaunchedEffect(number) { feedback = message; if (feedback.isNotEmpty()) { delay(if(message.startsWith("答")) 500 else 200); feedback = "" } }

    val percent = !legacy && title == "三位数除以四位数"
    var nativeInput by remember(number) { mutableStateOf("") }
    val keyboardAction: (String) -> Unit = { key ->
        when(key) {
            "确定" -> submit()
            "清空" -> setRaw("")
            "退格" -> setRaw(raw.dropLast(1))
            "±" -> setRaw(if (raw.startsWith("-")) raw.drop(1) else "-$raw")
            "·" -> if (percent || '.' !in raw) setRaw("$raw.")
            else -> setRaw(raw + key)
        }
    }
    if(legacy) {
        
        BoxWithConstraints(Modifier.fillMaxSize()) {
            val width=maxWidth
            val u=width/750
            Column(Modifier.fillMaxWidth(),horizontalAlignment=Alignment.CenterHorizontally) {
                Box(Modifier.fillMaxWidth().height(55.6.dp)) {
                    Text("$number/$count",Modifier.align(Alignment.CenterStart).padding(start=15.dp),fontSize=16.sp,color=ink)
                    Text(secondsText(seconds),Modifier.align(Alignment.CenterEnd).padding(end=15.dp),fontSize=16.sp,color=ink)
                    Image(painterResource(Res.drawable.analysis_scratch),"草稿",Modifier.offset(x=width*.65f).padding(15.dp).size(u*50).clickable(onClick=draft),colorFilter=ColorFilter.tint(ui.text))
                }
                Box(Modifier.fillMaxWidth().padding(top=u*60,bottom=u*20).height(54.4.dp),contentAlignment=Alignment.Center) {
                    ArithmeticEquation(problem.replace(" ","")+"=？",34.sp,ink)
                }
                if(!warmUp) Text("请输入上${backDepth}题的答案：$raw",Modifier.padding(vertical=u*20),color=ui.actionText,fontSize=(u*32).value.sp)
                val tolerance=when(kind){6->1;11,16->3;15->5;else->null}
                if(tolerance!=null) Text("允许误差范围：±$tolerance%",fontSize=16.sp,color=ink)
                if(standard!=null) Text("合格：${standard.pass}s 良好：${standard.good}s 优秀：${standard.excellent}s",fontSize=16.sp,lineHeight=25.6.sp,color=ink,letterSpacing=0.sp)
                Spacer(Modifier.height(u*10))
                BasicTextField(nativeInput,{nativeInput=it;setRaw(it)},singleLine=true,
                    keyboardOptions=KeyboardOptions(keyboardType=KeyboardType.Decimal,imeAction=ImeAction.Go),keyboardActions=KeyboardActions(onGo={submit()}),
                    textStyle=TextStyle(color=ink,fontSize=14.sp,textAlign=TextAlign.Center),modifier=Modifier.fillMaxWidth().height(22.4.dp),
                    decorationBox={inner->Box(Modifier.fillMaxSize(),contentAlignment=Alignment.Center){
                        if(nativeInput.isEmpty()) Text("点击这里唤起原生键盘",fontSize=14.sp,color=ui.muted);inner()
                    }})
                if(warmUp) Text("请把第${number}题的答案记在心里，等到第${number+backDepth}题出现时再作答。确保已经记住后并点击确定开始训练",
                    Modifier.fillMaxWidth().padding(start=width*.02f),letterSpacing=0.sp,fontSize=16.sp,lineHeight=25.6.sp,color=ink)
            }
            if(!warmUp) {
                val rows=listOf(listOf("±","清空","退格"))+keys.take(9).chunked(3).map{row->row.map(Int::toString)}+listOf(listOf("·","0","确定"))
                Column(Modifier.fillMaxWidth().align(Alignment.BottomCenter).padding(bottom=maxHeight*.05f)) {
                    rows.forEachIndexed { i,row ->
                        Row(Modifier.fillMaxWidth().background(bg).padding(top=if(i==1) width*.03f else 0.dp),horizontalArrangement=Arrangement.Center) {
                            row.forEach { key ->
                                Box(Modifier.padding(horizontal=1.dp).padding(bottom=u*4).width(width*.25f).height(u*120)
                                    .clip(RoundedCornerShape(u*10)).background(if(key=="确定") ui.action else if(i==0) utility else keyBg).clickable { keyboardAction(key) },
                                    contentAlignment=Alignment.Center) { Text(key,fontSize=(u*50).value.sp,color=if(key == "确定") ui.onAction else ink) }
                            }
                        }
                    }
                }
            }
            FloatingControl("重开",false,restart,legacy=true)
            FloatingControl("确定",true,submit,legacy=true)
            if(feedback.isNotEmpty()) PracticeToast(feedback)
        }
        return
    }
    BoxWithConstraints(Modifier.fillMaxSize()) {
        val w = maxWidth
        val h = maxHeight
        val viewport = h
        val u = w / 750
        Column(Modifier.fillMaxWidth(),horizontalAlignment = Alignment.CenterHorizontally) {
            Row(Modifier.fillMaxWidth().height(maxOf(viewport * .09f,u*70+viewport*.03f)).padding(horizontal = w * .04f),
                verticalAlignment = Alignment.CenterVertically,horizontalArrangement = Arrangement.SpaceBetween) {
                Text("$number/$count",color=ink,fontSize=(u*32).value.sp)
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Image(painterResource(Res.drawable.analysis_scratch),"草稿",Modifier.size(u*70).clickable(onClick=draft),colorFilter=ColorFilter.tint(ui.text))
                    Spacer(Modifier.width(w*.01f))
                    Text(if (showTime) secondsText(seconds) else "**:**:**", Modifier.clickable(onClick = toggleTime),color=ink,fontSize=(u*32).value.sp)
                }
            }
            Box(Modifier.fillMaxWidth().height(viewport*.04f + u*121.6f),contentAlignment=Alignment.Center) {
                ArithmeticEquation(problem.replace(" ","") + "=" + raw + if (percent) "%" else "",
                    (u*76).value.coerceIn(26f,42f).sp,ink)
            }
            if (backDepth > 0) Box(Modifier.fillMaxWidth().padding(horizontal=20.dp,vertical=if(warmUp) 10.dp else 5.dp)
                .clip(RoundedCornerShape(u*8)).background(if(warmUp) ui.fill else ui.actionSoft).padding(horizontal=16.dp,vertical=9.dp),
                contentAlignment=Alignment.Center) {
                Text(if(warmUp) "前${backDepth}题仅展示，请记忆答案" else "当前回答上${backDepth}题",fontSize=14.sp,
                    color=if(warmUp) ui.warning else ui.actionText)
            }
            val hint = when {
                title == "三位数除以一位数" -> 1
                title in listOf("三位数除以两位数","五位数除以三位数","三位数除以四位数") -> 3
                title == "乘法估算" -> 5
                kind == 0 && operator == "×" -> 5
                kind == 0 && operator == "÷" -> 3
                else -> 0
            }
            val tips=buildString {
                if(hint>0) append("允许误差范围：±$hint%")
                if(standard!=null) append("合格：${standard.pass}s 良好：${standard.good}s 优秀：${standard.excellent}s")
            }
            Text(tips,Modifier.fillMaxWidth().heightIn(min=viewport*.06f).padding(horizontal=w*.03f),fontSize=(u*26).value.sp,lineHeight=(u*39).value.sp,
                textAlign=TextAlign.Center,color=ink,letterSpacing=0.sp)
            if (!warmUp) {
                BasicTextField(nativeInput, { nativeInput = it; setRaw(it) }, singleLine = true,
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal,imeAction = ImeAction.Go),
                    keyboardActions = KeyboardActions(onGo = { submit() }),
                    textStyle = TextStyle(color = ink,textAlign = TextAlign.Center,fontSize = 16.sp),
                    modifier = Modifier.width(minOf(w*.6f,u*400)).height(maxOf(viewport*.06f,40.dp)),
                    decorationBox = { inner ->
                        Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                            if (nativeInput.isEmpty()) Text("点击这里唤起原生键盘",color = ui.muted,fontSize=(u*30).value.sp)
                            inner()
                        }
                    })
            }
        }
        FloatingControl("重开", false, restart, disabled=draftOpen)
        FloatingControl(if (warmUp) "下一题" else "确定", true, submit, disabled=draftOpen)
        if (!warmUp) {
            val keyWidth = w * (width / 100)
            val keyHeight = (viewport * (height / 100)).coerceIn(32.dp,96.dp)
            val keyboardAlign = when(align) { -1 -> Arrangement.Start; 1 -> Arrangement.End; else -> Arrangement.Center }
            Column(Modifier.fillMaxWidth().align(Alignment.BottomCenter).padding(bottom = viewport * (bottom / 100))) {
                Box(Modifier.fillMaxWidth().height(u*40).background(bg.copy(alpha = .85f))
                    .pointerInput(Unit) {
                        detectTapGestures(onDoubleTap = { height = 8f; width = 26f; bottom = 4f })
                    }.pointerInput(Unit) {
                        var dx = 0f; var dy = 0f; var initialHeight = height; var initialBottom = bottom
                        detectDragGestures(onDragStart = { dx = 0f; dy = 0f; initialHeight = height; initialBottom = bottom }) { change, drag ->
                            change.consume()
                            dx += drag.x / density.density; dy -= drag.y / density.density
                            if (abs(dx) > abs(dy) && abs(dx) > 5) bottom = (initialBottom + dx / 15).coerceIn(3f,10f)
                            else if (abs(dy) > abs(dx) && abs(dy) > 5) {
                                height = (initialHeight + dy / 20).coerceIn(6f,10f)
                                width = (3.25f * height).coerceIn(19.5f,29f)
                            }
                        }
                    },contentAlignment = Alignment.Center) {
                    Column(horizontalAlignment=Alignment.CenterHorizontally) {
                        Text("⋮⋮",fontSize=(u*20).value.sp,lineHeight=(u*17).value.sp,color=ui.actionText)
                        Text("上下拖调大小 左右拖调位置 双击恢复",fontSize=(u*18).value.sp,lineHeight=(u*18).value.sp,color=ui.secondary)
                    }
                }
                val all = listOf("±","清空","退格") + keys.take(9).map(Int::toString) + listOf("·","0","确定")
                all.chunked(3).forEachIndexed { row, values ->
                    Row(Modifier.fillMaxWidth().background(bg).padding(horizontal = viewport*.01f,vertical = viewport*.002f), horizontalArrangement = keyboardAlign) {
                        for (value in values) {
                            val latestAction by rememberUpdatedState(keyboardAction)
                            val gesture = if (penMode) Modifier.clickable { latestAction(value) } else Modifier.pointerInput(value) {
                                awaitEachGesture {
                                    awaitFirstDown()
                                    if (waitForUpOrCancellation() != null) latestAction(value)
                                }
                            }.semantics { role = Role.Button; onClick { latestAction(value); true } }
                            Box(Modifier.padding(horizontal = w*.0025f).width(keyWidth).height(keyHeight).clip(RoundedCornerShape(6.dp))
                                .background(if (value == "确定") ui.action else if (row == 0) utility else keyBg).then(gesture),contentAlignment = Alignment.Center) {
                                Text(value,color = if (value == "确定") ui.onAction else ink,fontSize = (u*42).value.sp)
                            }
                        }
                    }
                    if (row == 0) Spacer(Modifier.fillMaxWidth().height(viewport*.014f).background(bg))
                }
            }
            Row(Modifier.fillMaxWidth().align(Alignment.BottomCenter).padding(bottom = viewport * (bottom / 100)),
                horizontalArrangement = Arrangement.SpaceBetween) {
                if (align > -1) Text("←",Modifier.clickable { align-- }.padding(4.dp)) else Spacer(Modifier.width(22.dp))
                if (align < 1) Text("→",Modifier.clickable { align++ }.padding(4.dp)) else Spacer(Modifier.width(22.dp))
            }
        }
        if (feedback.isNotEmpty()) PracticeToast(feedback)
    }
}

@Composable
private fun ArithmeticEquation(value: String, maximum: TextUnit, ink: Color) {
    BoxWithConstraints(Modifier.fillMaxWidth().padding(horizontal=10.dp), contentAlignment=Alignment.Center) {
        val minimum = 14.sp
        val density = LocalDensity.current
        val measurer = rememberTextMeasurer()
        val style = remember(ink) { TextStyle(color=ink, fontWeight=FontWeight.Medium, textAlign=TextAlign.Center, letterSpacing=0.sp) }
        val largest = remember(maximum, density) {
            with(density) {
                // StepBased uses a pixel grid rooted at the minimum, including non-linear font scaling.
                val step = 1.sp.toPx()
                (minimum.toPx() + floor((maximum.toPx()-minimum.toPx())/step)*step).toSp()
            }
        }
        val available = constraints
        val largestFits = remember(value, largest, style, available, measurer) {
            val size = measurer.measure(value, style.copy(fontSize=largest), softWrap=false, maxLines=1).size
            size.width <= available.maxWidth && size.height <= available.maxHeight
        }
        if (largestFits) {
            BasicText(value, Modifier.fillMaxWidth(), style.copy(fontSize=largest), maxLines=1, softWrap=false)
        } else {
            val needsScroll = remember(value, style, available.maxWidth, measurer) {
                measurer.measure(value, style.copy(fontSize=minimum), softWrap=false, maxLines=1).size.width > available.maxWidth
            }
            if (needsScroll) {
                val scroll = rememberScrollState()
                val range = scroll.maxValue
                if (range in 1 until Int.MAX_VALUE) LaunchedEffect(value, range) { scroll.scrollTo(range) }
                BasicText(value, Modifier.horizontalScroll(scroll), style.copy(fontSize=minimum), maxLines=1, softWrap=false)
            } else {
                val fitting = remember(maximum) { TextAutoSize.StepBased(minimum, maximum, 1.sp) }
                BasicText(value, Modifier.fillMaxWidth(), style, maxLines=1, softWrap=false, autoSize=fitting)
            }
        }
    }
}

@Composable
private fun BoxWithConstraintsScope.FloatingControl(label: String, right: Boolean, action: () -> Unit, legacy: Boolean = false, disabled:Boolean=false) {
    val ui = practiceColors
    val d = LocalDensity.current
    val u = maxWidth/750
    val size = if(legacy) u*150 else (maxHeight * .10f).coerceIn(u*80,u*140)
    val limitX = maxWidth - size
    val limitY = maxHeight - size
    var x by remember { mutableFloatStateOf(if(legacy) maxWidth.value*(if(right) .7f else .1f) else if (right) limitX.value - (u.value*maxWidth.value*.10f) else u.value*maxWidth.value*.10f) }
    var y by remember { mutableFloatStateOf(maxHeight.value*(if(legacy) .3f else .25f)) }
    Box(Modifier.zIndex(2f).alpha(if(disabled) .3f else 1f).offset(x.coerceIn(0f,limitX.value.coerceAtLeast(0f)).dp,y.coerceIn(0f,limitY.value.coerceAtLeast(0f)).dp)
        .size(size)
        .shadow(.7.dp,CircleShape,clip=false).background(ui.elevated.copy(alpha=.94f),CircleShape)
        .pointerInput(limitX,limitY) {
            detectDragGestures { change, drag ->
                change.consume(); x = (x + drag.x / d.density * .5f).coerceIn(0f,limitX.value.coerceAtLeast(0f))
                y = (y + drag.y / d.density * .5f).coerceIn(0f,limitY.value.coerceAtLeast(0f))
            }
        }.clickable(enabled=!disabled,onClick = action),contentAlignment = Alignment.Center) {
        Text(label,fontSize=if(legacy) 16.sp else 14.sp,color=ui.text)
        if(right) Box(Modifier.align(Alignment.TopEnd).offset(y=(-7).dp).size(u*34).background(ui.actionSoft,CircleShape),contentAlignment=Alignment.Center) {
            Text("拖",color=ui.actionText,fontSize=(u*21).value.sp)
        }
    }
}
