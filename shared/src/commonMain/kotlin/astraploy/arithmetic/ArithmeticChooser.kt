package astraploy.arithmetic

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.*
import kotlin.math.roundToInt
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.unit.Dp
import androidx.compose.foundation.clickable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.selection.toggleable
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.Alignment
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.sp
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.focus.focusRequester
import astraploy.ui.PracticeAction
import astraploy.ui.PracticeActionWindow
import astraploy.ui.PracticeModal
import astraploy.ui.practiceColors
import astraploy.ui.PracticeToast
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import astraploy.platform.*
import astraploy.ui.PracticePicker
import kotlinx.serialization.json.*
import kotlin.math.ceil

@Composable
internal fun ArithmeticChooser(config: Practice, update: (Practice) -> Unit, keyboard: String, setKeyboard: (String) -> Unit,
                              store: PracticeStore, onStart: () -> Unit, onHistory: () -> Unit) {
    var custom by remember { mutableStateOf(false) }
    var quantity by remember { mutableStateOf(false) }
    var quantityText by remember { mutableStateOf(config.count.toString()) }
    var countMode by remember { mutableIntStateOf(if (config.count == 10) 0 else if (config.count == 15) 1 else 2) }
    var chosenCountMode by remember { mutableIntStateOf(countMode) }
    var print by remember { mutableStateOf(false) }
    var unlock by remember { mutableStateOf(false) }
    var message by remember { mutableStateOf("") }
    var lastExport by remember { mutableLongStateOf(0L) }
    val keyboardModes = listOf("normal", "reversed", "random")
    var pen by remember { mutableStateOf(store.get("isPenMode") == "true") }
    var tip by remember { mutableStateOf("") }
    var nbackMenu by remember { mutableStateOf(false) }
    val ui = practiceColors
    val card = ui.surface
    val ink = ui.text
    val modes = listOf("N-back关闭", "1-back", "2-back")
    BoxWithConstraints(Modifier.fillMaxSize()) {
        val viewport = maxHeight
        val width = maxWidth
        val u=width/750
        val font = 14.sp
        val columns = (width.value / (98f * LocalDensity.current.fontScale)).toInt().coerceIn(1, 4)
        Column(Modifier.fillMaxSize()) {
            FlowRow(
                Modifier.fillMaxWidth().background(ui.surface).padding(horizontal=12.dp, vertical=4.dp),
                horizontalArrangement=Arrangement.spacedBy(12.dp), verticalArrangement=Arrangement.spacedBy(4.dp),
            ) {
                Row(verticalAlignment=Alignment.CenterVertically) {
                    Text("键盘",fontSize=13.sp,color=ui.secondary)
                    Spacer(Modifier.width(6.dp))
                    Row(Modifier.clip(RoundedCornerShape(8.dp)).background(ui.fill).padding(2.dp).selectableGroup()) {
                        listOf("正序","倒序","乱序").forEachIndexed { i,label ->
                            val selected=keyboardModes[i]==keyboard
                            Box(Modifier.heightIn(min=42.dp).clip(RoundedCornerShape(6.dp))
                                .background(if(selected) ui.surface else Color.Transparent)
                                .selectable(selected,role=Role.RadioButton) { setKeyboard(keyboardModes[i]) }
                                .padding(horizontal=6.dp,vertical=4.dp),contentAlignment=Alignment.Center) {
                                Text(label,fontSize=13.sp,color=if(selected) ui.actionText else ui.secondary,
                                    fontWeight=if(selected) FontWeight.SemiBold else FontWeight.Normal)
                            }
                        }
                    }
                }
                Row(verticalAlignment=Alignment.CenterVertically) {
                    Row(Modifier.heightIn(min=46.dp).toggleable(value=pen,role=Role.Switch,onValueChange={ value ->
                        pen=value;store.put("isPenMode",value.toString())
                    }).padding(horizontal=2.dp),verticalAlignment=Alignment.CenterVertically) {
                        Text("触控笔",fontSize=13.sp,color=ui.text)
                        Spacer(Modifier.width(5.dp))
                        Box(Modifier.size(30.dp,18.dp).background(if(pen) ui.action else ui.muted,CircleShape).padding(2.dp)) {
                            Spacer(Modifier.align(if(pen) Alignment.CenterEnd else Alignment.CenterStart)
                                .size(14.dp).background(if(pen) ui.onAction else ui.surface,CircleShape))
                        }
                        Spacer(Modifier.width(3.dp))
                        Text(if(pen) "开" else "关",fontSize=12.sp,color=ui.secondary)
                    }
                    Box(Modifier.size(44.dp).semantics { contentDescription="触控笔模式说明" }
                        .clickable(role=Role.Button) { tip="触控笔模式" },contentAlignment=Alignment.Center) {
                        Text("?",color=ui.secondary,fontSize=16.sp,fontWeight=FontWeight.Medium)
                    }
                }
            }
            HorizontalDivider(color=ui.line)
            Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal=12.dp)) {
                Spacer(Modifier.height(12.dp))
                val entries = kinds.entries.map { it.key to it.value } + (-1 to if (config.kind < 1) "已定义" else "自定义")
                entries.chunked(columns).forEach { row ->
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(width * .02f)) {
                        row.forEach { (kind, label) ->
                            val selected = if (kind < 0) config.kind < 1 else config.kind == kind
                            Box(Modifier.weight(1f).heightIn(min = (viewport * .075f).coerceIn(48.dp,64.dp)).clip(RoundedCornerShape(8.dp))
                                .background(if (selected) ui.actionSoft else card)
                                .then(if (selected) Modifier.border(1.dp,ui.actionText,RoundedCornerShape(8.dp)) else Modifier)
                                .semantics { this.selected = selected }.clickable(role = Role.Button) { if (kind < 0) custom = true else update(config.copy(kind = kind)) }
                                .padding(horizontal=3.dp,vertical=7.dp),
                                contentAlignment = Alignment.Center) {
                                Text(label, color = if (selected) ui.actionText else ink, fontSize = font,
                                    fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Medium, textAlign = TextAlign.Center)
                            }
                        }
                    }
                    Spacer(Modifier.height(width * .02f))
                }
                Spacer(Modifier.height(viewport * .017f))
                Row(Modifier.fillMaxWidth().heightIn(min=48.dp).clip(RoundedCornerShape(5.dp)).background(card)
                    .clickable { quantityText = config.count.toString(); chosenCountMode = countMode; quantity = true }.padding(horizontal = 14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text("题量",fontSize=(u*26).value.sp)
                    Text(when (countMode) { 0 -> "快速(10题)"; 1 -> "正常(15题)"; else -> "自定义(${config.count}题)" } + "  ›",fontSize=(u*26).value.sp)
                }
                Spacer(Modifier.height(viewport * .03f))
                PickerButton("开始练习",ui.action,ui.onAction,Modifier.fillMaxWidth().heightIn(min=48.dp),onStart)
                Spacer(Modifier.height(viewport * .02f))
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(width * .03f)) {
                    PickerButton("导出题目",card,ink,Modifier.weight(1f).heightIn(min=48.dp)) { if (config.kind < 1) message = "暂不支持导出自定义题型" else print = true }
                    PickerButton("历史记录",card,ink,Modifier.weight(1f).heightIn(min=48.dp),onHistory)
                }

                Spacer(Modifier.height(78.dp))
            }
        }
        Row(Modifier.align(Alignment.BottomStart).padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
            Box {
                Box(Modifier.shadow(3.dp,CircleShape).background(ui.elevated,CircleShape).clickable { nbackMenu=true }.padding(horizontal=u*30,vertical=u*15),
                    contentAlignment=Alignment.Center) { Text(modes[config.back],fontSize=(u*26).value.sp) }
                if(nbackMenu) PracticePicker(modes,config.back,{nbackMenu=false}) { i ->
                    update(config.copy(back=i))
                    store.put("nbackMode",JsonPrimitive(if(i==0) "off" else "$i-back").toString())
                    nbackMenu=false
                }
            }
            Box(Modifier.size(44.dp).semantics { contentDescription="N-back模式说明" }.clickable(role=Role.Button) { tip = "N-back模式" },contentAlignment=Alignment.Center) { Text("?",color=ui.secondary) }
        }
    if(message.isNotEmpty()) {
        LaunchedEffect(message) { kotlinx.coroutines.delay(2000);message="" }
        PracticeToast(message)
    }
    if(tip.isNotEmpty()) {
        val close = { tip = "" }
        val help=when(tip) {
            "触控笔模式" -> "适合在平板上使用pencil的场景，避免出现二次点击问题。如果使用手指操作请关闭这个开关。"
            "N-back模式" -> "N-back是一种可以短时间内提高大脑工作记忆的训练方法。进行任务时需要集中注意力，快速判断当前刺激是否与之前某个特定位置的刺激相同，这对工作记忆和注意力控制提出了较高的要求。用在计算练习时，需要默记住前n个题的答案并延迟作答。"
            else -> ""
        }
        PracticeActionWindow(if(tip=="N-back模式") "N-back 模式" else tip, help,
            listOf(PracticeAction("知道了", close)), close, dismissOutside = true)
    }
    if(quantity) {
        val close = { quantity = false }
        PracticeModal("选择题量", close, dismissOutside = true) { initialFocus ->
            Column(Modifier.fillMaxWidth().verticalScroll(rememberScrollState())) {
                Row(Modifier.fillMaxWidth().heightIn(min=52.dp).padding(start=16.dp),horizontalArrangement=Arrangement.SpaceBetween,verticalAlignment=Alignment.CenterVertically) {
                    Text("选择题量",fontSize=17.sp,fontWeight=FontWeight.SemiBold)
                    Box(Modifier.size(48.dp).focusRequester(initialFocus).clickable(role=Role.Button,onClick=close)
                        .semantics { contentDescription = "关闭" },contentAlignment=Alignment.Center) { Text("×",color=ui.muted,fontSize=22.sp) }
                }
                HorizontalDivider(color=ui.line)
                Column(Modifier.fillMaxWidth().padding(horizontal=u*20,vertical=u*20)) {
                    listOf("快速模式" to "10题，适合碎片时间","正常模式" to "15题，标准练习量","自定义模式" to "5-100题自由设置").forEachIndexed { i,(name,description) ->
                        val active=chosenCountMode==i
                        val compact=i==2 && active
                        Row(Modifier.fillMaxWidth().heightIn(min=u*if(compact) 103 else 141).clip(RoundedCornerShape(u*10))
                            .background(if(active) ui.fill else Color.Transparent)
                            .clickable { chosenCountMode=i;if(i==2) quantityText="30" }.padding(horizontal=u*40),
                            verticalAlignment=Alignment.CenterVertically) {
                            Box(Modifier.size(u*48),contentAlignment=Alignment.Center) {
                                Box(Modifier.size(u*35).border(1.dp,if(active) ui.actionText else ui.muted,CircleShape),contentAlignment=Alignment.Center) {
                                    if(active) Spacer(Modifier.size(u*19).background(ui.actionText,CircleShape))
                                }
                            }
                            Spacer(Modifier.width(u*28))
                            Column {
                                Text(name,fontSize=(u*30).value.sp,lineHeight=(u*48).value.sp,fontWeight=FontWeight.Medium)
                                if(!compact) Text(description,Modifier.padding(top=u*8),fontSize=(u*24).value.sp,lineHeight=(u*38.4f).value.sp,color=ui.secondary)
                            }
                        }
                    }
                }
                if(chosenCountMode==2) {
                    Column(Modifier.fillMaxWidth().padding(start=u*40,end=u*40,bottom=u*20).heightIn(min=u*187)
                        .clip(RoundedCornerShape(u*10)).background(ui.fill)
                        .padding(horizontal=u*40,vertical=u*30)) {
                        Row(Modifier.fillMaxWidth(),horizontalArrangement=Arrangement.SpaceBetween,verticalAlignment=Alignment.CenterVertically) {
                            Text("题目数量",fontSize=font)
                            Row(verticalAlignment=Alignment.CenterVertically) {
                                BasicTextField(quantityText,{ value ->
                                    if(value.isEmpty()) quantityText=""
                                    else value.take(3).toIntOrNull()?.let { quantityText=it.coerceIn(5,100).toString() }
                                },Modifier.width(u*100).height(u*40).background(ui.elevated,RoundedCornerShape(u*8))
                                    .border(u*2,ui.muted,RoundedCornerShape(u*8)),singleLine=true,
                                    keyboardOptions=KeyboardOptions(keyboardType=KeyboardType.Number),
                                    textStyle=TextStyle(fontSize=font,textAlign=TextAlign.Center,color=ui.text),
                                    decorationBox={ field -> Box(Modifier.fillMaxSize(),contentAlignment=Alignment.Center){field()} })
                                Text("题",Modifier.padding(start=u*8),fontSize=font,color=ui.secondary)
                            }
                        }
                        Spacer(Modifier.height(u*19))
                        QuantitySlider(quantityText.toIntOrNull()?:5,ui.actionText,u) {quantityText=it.toString()}
                    }
                }
                HorizontalDivider(color=ui.line)
                Box(Modifier.padding(start=u*40,end=u*40,top=u*20,bottom=u*40)) {
                    val valid=chosenCountMode!=2 || (quantityText.toIntOrNull()?:0) in 5..100
                    PickerButton("确定",if(valid) ui.action else ui.fill,if(valid) ui.onAction else ui.muted,Modifier.fillMaxWidth().height(u*82)) {
                        if(valid){countMode=chosenCountMode;update(config.copy(count=when(countMode){0->10;1->15;else->quantityText.toInt()}));quantity=false}
                    }
                }
            }
        }
    }
    if (custom) CustomDialog(config, store, { update(it); custom = false;message=if(it.kind == -1) "已设置幂运算题型" else "已自定义题型" }, { custom = false })
    if (print) ArithmeticDialog("确认导出题目吗？",
        "题型：${config.title}\n题量：${config.count}题"+if(config.count>75) "\n\n提示：最多支持导出75题，多出的题量无效" else "",{print=false},
        listOf("取消" to {print=false},"确定" to {
            print = false
            val now = nowMillis()
            val today = localDateTime(now).substringBefore(' ').replace('-', '/')
            val previousDate = store.get("lastExportDate")?.trim('"')
            val count = if (previousDate == today) store.get("exportCount")?.toIntOrNull() ?: 0 else 0
            if (count >= 5) unlock = true
            else if (lastExport != 0L && now - lastExport < 5000) message = "请等待${ceil((5000 - now + lastExport) / 1000.0).toInt()}秒后再试"
            else {
                val generator = Generator()
                val items = List(config.count.coerceAtMost(75)) { generator.worksheet(config) }
                if (store.saveWorksheet(kinds.getValue(config.kind), items.map { it.text }, items.map { it.formatted.trimEnd('0').trimEnd('.') }, config.exportNotes(items.size))) {
                    store.put("lastExportDate", JsonPrimitive(today).toString()); store.put("exportCount", (count + 1).toString())
                    lastExport = now
                    message = "保存成功"
                } else message = "保存失败"
            }
        }))
    if(unlock) ArithmeticDialog("今日导出次数已达上限","观看广告可增加5次机会，是否观看？",{unlock=false},listOf(
        "取消" to {unlock=false},"观看广告" to {
            val count=store.get("exportCount")?.toIntOrNull()?:0
            store.put("exportCount",(count-5).coerceAtLeast(0).toString());unlock=false;message="已解锁5次导出机会"
        }))
    }
}

private fun Practice.exportNotes(count: Int): String {
    val weights = when (kind) {
        2, 3, 4, 6, 13, 14 -> listOf(3.8,3.0,2.4)
        17 -> listOf(4.2,3.4,2.8)
        1, 10, 12 -> listOf(2.8,2.2,1.8)
        9 -> listOf(3.4,3.2,2.6)
        15 -> listOf(4.8,4.0,3.2)
        7 -> listOf(6.0,5.0,4.0)
        else -> listOf(9.0,7.5,6.0)
    }
    val durations = weights.map { (it * count).toString().removeSuffix(".0") }
    val tolerance = when (kind) { 18 -> "±1%"; 15 -> "±5%"; 11,16 -> "±3%"; else -> "" }
    return "建议用时：${durations[0]}秒（合格）/ ${durations[1]}秒（良好）/ ${durations[2]}秒（优秀）" +
        if (tolerance.isEmpty()) "" else "\n建议误差范围：$tolerance"
}

@Composable
private fun PickerButton(label: String, background: Color, color: Color, modifier: Modifier, click: () -> Unit) {
    Box(modifier.clip(RoundedCornerShape(8.dp)).background(background).clickable(role = Role.Button, onClick = click),
        contentAlignment = Alignment.Center) { Text(label,color=color,fontSize=14.sp,fontWeight=FontWeight.SemiBold) }
}

@Composable
private fun QuantitySlider(value:Int, color:Color, u:Dp, change:(Int)->Unit) {
    val ui = practiceColors
    val update by rememberUpdatedState(change)
    val radius=u*15
    Canvas(Modifier.fillMaxWidth().height(u*42)
        .semantics {
            progressBarRangeInfo=ProgressBarRangeInfo(value.toFloat(),5f..100f,94)
            setProgress { update(it.roundToInt().coerceIn(5,100));true }
        }
        .pointerInput(radius) {
            awaitEachGesture {
                val down=awaitFirstDown()
                fun set(x:Float) {
                    val fraction=((x-radius.toPx())/(size.width-2*radius.toPx())).coerceIn(0f,1f)
                    update((5+fraction*95).roundToInt())
                }
                set(down.position.x)
                do {
                    val pointer=awaitPointerEvent().changes.first()
                    set(pointer.position.x)
                    pointer.consume()
                } while(pointer.pressed)
            }
        }) {
        val r=radius.toPx()
        val y=size.height/2
        val x=r+(size.width-2*r)*(value-5)/95f
        drawLine(ui.muted,Offset(r,y),Offset(size.width-r,y),u.toPx()*16,StrokeCap.Round)
        drawLine(ui.line,Offset(r,y),Offset(size.width-r,y),u.toPx()*12,StrokeCap.Round)
        drawLine(color,Offset(r,y),Offset(x,y),u.toPx()*14,StrokeCap.Round)
        drawCircle(color,r,Offset(x,y))
    }
}

private fun Custom.json() = buildJsonObject {
    put("firstDigits",firstDigits); put("operators", JsonArray(operators.map(::JsonPrimitive)))
    put("secondType",secondType); put("secondDigits",secondDigits); put("secondFixed",fixed)
    put("secondRangeMin",minimum); put("secondRangeMax",maximum)
}
private fun Power.json() = buildJsonObject {
    put("baseDigits",digits); put("baseMin",minimum); put("baseMax",maximum)
    put("powerModes",JsonArray(modes.map(::JsonPrimitive))); put("rangeType",if (range) "range" else "digits")
}
private fun JsonObject.strings(key: String, allowed: List<String>) = (get(key) as? JsonArray)?.mapNotNull {
    (it as? JsonPrimitive)?.content?.takeIf { s -> s in allowed }
}.orEmpty()
private fun JsonObject.custom(): Custom = Custom(field("firstDigits").toIntOrNull()?.coerceIn(1,4) ?: 2, strings("operators", listOf("+","-","×","÷")),
    field("secondType").takeIf { it in listOf("digits","fixed","range") } ?: "digits",field("secondDigits").toIntOrNull()?.coerceIn(1,4) ?: 2,
    field("secondFixed"),field("secondRangeMin"),field("secondRangeMax"))
private fun JsonObject.power(): Power = Power(field("baseDigits").toIntOrNull()?.coerceIn(1,3) ?: 2,strings("powerModes",listOf("square","cube")).ifEmpty { listOf("square") },
    field("rangeType") == "range",field("baseMin"),field("baseMax"))

@Composable
private fun CustomDialog(current: Practice, store: PracticeStore, save: (Practice) -> Unit, cancel: () -> Unit) {
    var power by remember { mutableStateOf(current.kind == -1) }
    var custom by remember { mutableStateOf(current.custom) }
    var exponent by remember { mutableStateOf(current.power) }
    val key = if (power) "powerTypeHistory" else "customTypeHistory"
    val history = remember(key) { store.readList(key).take(8) }
    val times = listOf("+","-","×","÷")
    val valid = if (power) {
        val min = exponent.minimum
        val max = exponent.maximum
        !exponent.range || ((min.isEmpty() || min.toDoubleOrNull()?.isFinite() == true) && (max.isEmpty() || max.toDoubleOrNull()?.isFinite() == true) &&
            (min.isEmpty() || max.isEmpty() || min.toDouble() <= max.toDouble()))
    } else custom.operators.isNotEmpty() && when (custom.secondType) {
        "fixed" -> (custom.fixed.toIntOrNull() ?: 0) in 1..999
        "range" -> (custom.minimum.toIntOrNull() ?: 0) in 10..9999 && (custom.maximum.toIntOrNull() ?: 0) in (custom.minimum.toIntOrNull() ?: 0)..9999
        else -> true
    }
    var validationVisible by remember { mutableStateOf(false) }
    var notice by remember { mutableStateOf("") }
    val digits=(1..4).map{"${it}位数"}
    val ui = practiceColors
    val paper = ui.elevated
    val ink = ui.text
    PracticeModal("自定义题型",cancel,dismissOutside=true,bottom=true) { initialFocus ->
      BoxWithConstraints(Modifier.fillMaxWidth()) {
        val u=maxWidth/750
        val limit=maxHeight
        Column(Modifier.fillMaxWidth().heightIn(max=limit).background(paper)) {
            Row(Modifier.fillMaxWidth().height(u*149).padding(horizontal=u*40),verticalAlignment=Alignment.CenterVertically,
                horizontalArrangement=Arrangement.SpaceBetween) {
                Row(Modifier.clip(RoundedCornerShape(u*12)).background(ui.fill).padding(u*6),
                    horizontalArrangement=Arrangement.spacedBy(u*6)) {
                    listOf("标准运算","幂运算").forEachIndexed { i,label->
                        val selected=(i==1)==power
                        Box(Modifier.clip(RoundedCornerShape(u*8)).background(if(selected) paper else Color.Transparent)
                            .clickable{power=i==1;validationVisible=false}.padding(horizontal=u*24,vertical=u*16),contentAlignment=Alignment.Center) {
                            Text(label,style=TextStyle(fontSize=(u*28).value.sp,lineHeight=(u*44.8f).value.sp,
                                color=if(selected) ui.actionText else ink,fontWeight=if(selected) FontWeight.SemiBold else FontWeight.Normal))
                        }
                    }
                }
                Box(Modifier.size(48.dp).focusRequester(initialFocus).clickable(role=Role.Button,onClick=cancel)
                    .semantics { contentDescription="关闭" },contentAlignment=Alignment.Center) {
                    Text("×",fontSize=22.sp,color=ui.muted)
                }
            }
            HorizontalDivider(thickness=u,color=ui.line)
            Column(Modifier.fillMaxWidth().weight(1f,fill=false).verticalScroll(rememberScrollState()).padding(horizontal=u*40,vertical=u*30)) {
                if(power) {
                    FormLabel("底数设置方式",u,ink)
                    FormChoices(listOf("按范围","按位数"),u,{(it==0)==exponent.range}) { exponent=exponent.copy(range=it==0);validationVisible=false }
                    Spacer(Modifier.height(u*40))
                    FormLabel(if(exponent.range) "数字范围限制" else "底数位数",u,ink)
                    if(exponent.range) {
                        FormRange(exponent.minimum,exponent.maximum,u,true,{exponent=exponent.copy(minimum=it);validationVisible=true},{exponent=exponent.copy(maximum=it);validationVisible=true})
                        if(validationVisible&&!valid) Text("最小值不能大于最大值",color=ui.danger,fontSize=(u*24).value.sp)
                    } else FormChoices(digits.take(3),u,{it+1==exponent.digits},slots=4){exponent=exponent.copy(digits=it+1)}
                    Spacer(Modifier.height(u*40))
                    FormLabel("运算类型（可多选）",u,ink)
                    val modes=listOf("square","cube")
                    FormChoices(listOf("平方","立方"),u,{modes[it] in exponent.modes}) {
                        val mode=modes[it];val updated=if(mode in exponent.modes) exponent.modes-mode else exponent.modes+mode
                        if(updated.isNotEmpty()) exponent=exponent.copy(modes=updated)
                    }
                } else {
                    FormLabel("第一个数",u,ink)
                    FormChoices(digits,u,{it+1==custom.firstDigits}){custom=custom.copy(firstDigits=it+1)}
                    Spacer(Modifier.height(u*40))
                    FormLabel("运算符号（可多选）",u,ink)
                    FormChoices(times,u,{times[it] in custom.operators},bold=true) {
                        val op=times[it];custom=custom.copy(operators=if(op in custom.operators) custom.operators-op else custom.operators+op)
                    }
                    Spacer(Modifier.height(u*40))
                    FormLabel("第二个数",u,ink)
                    val kinds=listOf("digits","fixed","range")
                    FormChoices(listOf("随机位数","固定数字","随机范围"),u,{kinds[it]==custom.secondType}){custom=custom.copy(secondType=kinds[it]);validationVisible=false}
                    Spacer(Modifier.height(u*20))
                    when(custom.secondType){
                        "digits"->FormChoices(digits,u,{it+1==custom.secondDigits}){custom=custom.copy(secondDigits=it+1)}
                        "fixed"->FormInput(custom.fixed,"请输入1-999之间的数字",Modifier.fillMaxWidth().height(u*80),u,shaded=true) {
                            custom=custom.copy(fixed=it.take(3));validationVisible=true
                        }
                        "range"->FormRange(custom.minimum,custom.maximum,u,false,{custom=custom.copy(minimum=it.take(4));validationVisible=true},{custom=custom.copy(maximum=it.take(4));validationVisible=true})
                    }
                    if(validationVisible && !valid && custom.secondType!="digits")
                        Text(if(custom.secondType=="fixed") "请输入1-999之间的数字" else "请输入2-4位数的有效范围",color=ui.danger,fontSize=(u*24).value.sp)
                }
                Spacer(Modifier.height(u*40))
                if(history.isNotEmpty()) {
                    FormLabel("最近使用",u,ink)
                    Column(verticalArrangement=Arrangement.spacedBy(u*12)) {
                        history.chunked(2).forEach { row->
                            Row(Modifier.fillMaxWidth(),horizontalArrangement=Arrangement.spacedBy(u*14)){
                                row.forEach{record->ArithButton(record.field("label"),Modifier.weight(1f).height(u*72),ui.fill,ink,{
                                    (record["config"] as? JsonObject)?.let{if(power)exponent=it.power() else custom=it.custom()};validationVisible=false
                                },(u*26).value.sp)}
                                if(row.size==1)Spacer(Modifier.weight(1f))
                            }
                        }
                    }
                    Spacer(Modifier.height(u*40))
                }
            }
            HorizontalDivider(thickness=u,color=ui.line)
            Row(Modifier.fillMaxWidth().padding(horizontal=u*40,vertical=u*20),horizontalArrangement=Arrangement.spacedBy(u*20)) {
                PickerButton("取消",ui.fill,ink,Modifier.weight(1f).height(u*80),cancel)
                PickerButton("确定",ui.action,ui.onAction,Modifier.weight(1f).height(u*80)) {
                    if(!valid){
                        validationVisible=true
                        notice=when{power->"最小值不能大于最大值";custom.operators.isEmpty()->"请至少选择一个运算符";custom.secondType=="fixed"->"请输入1-999之间的数字";else->"请输入有效的2-4位数范围"}
                    } else {
        val json = if (power) exponent.json() else custom.json()
        val label = if (power) {
            (if (exponent.range && (exponent.minimum.isNotEmpty() || exponent.maximum.isNotEmpty())) "${exponent.minimum.ifEmpty { "?" }}~${exponent.maximum.ifEmpty { "?" }}" else "${exponent.digits}位数") + exponent.label
        } else custom.label
        val record = buildJsonObject { put("config",json); put("label",label) }
        store.put(key, JsonArray((listOf(record) + history.filter { it["config"] != json }).take(8)).toString())
        save(current.copy(kind = if (power) -1 else 0, custom = custom, power = exponent))
                    }
                }
            }
        }
        if(notice.isNotEmpty()) {
            PracticeToast(notice)
            LaunchedEffect(notice){kotlinx.coroutines.delay(1500);notice=""}
        }
      }
    }
}

@Composable
private fun FormLabel(value:String,u:Dp,color:Color) {
    Text(value,Modifier.padding(bottom=u*20),style=TextStyle(fontSize=(u*28).value.sp,lineHeight=(u*44.8f).value.sp,fontWeight=FontWeight.Medium,color=color))
}

@Composable
private fun FormChoices(labels:List<String>,u:Dp,selected:(Int)->Boolean,slots:Int=labels.size,bold:Boolean=false,click:(Int)->Unit) {
    val ui = practiceColors
    Row(Modifier.fillMaxWidth(),horizontalArrangement=Arrangement.spacedBy(u*20)) {
        labels.forEachIndexed { index,label->
            val active=selected(index)
            Box(Modifier.weight(1f).height(u*72).clip(RoundedCornerShape(u*12)).background(if(active) ui.actionSoft else ui.fill).semantics { this.selected = active }.clickable(role=Role.Button){click(index)},contentAlignment=Alignment.Center){
                Text(label,style=TextStyle(color=if(active) ui.actionText else ui.text,fontSize=(u*if(bold)32 else 28).value.sp,fontWeight=if(bold) FontWeight.SemiBold else FontWeight.Normal))
            }
        }
        repeat((slots-labels.size).coerceAtLeast(0)){Spacer(Modifier.weight(1f))}
    }
}

@Composable
private fun FormInput(value:String,label:String,modifier:Modifier,u:Dp,shaded:Boolean,center:Boolean=false,update:(String)->Unit) {
    val ui = practiceColors
    BasicTextField(value,{if(it.all(Char::isDigit))update(it)},modifier.clip(RoundedCornerShape(u*12)).background(if(shaded) ui.fill else Color.Transparent),
        singleLine=true,keyboardOptions=KeyboardOptions(keyboardType=KeyboardType.Number),
        textStyle=TextStyle(color=ui.text,fontSize=if(shaded)(u*28).value.sp else 16.sp,textAlign=if(center)TextAlign.Center else TextAlign.Start),
        decorationBox={inner->Box(Modifier.fillMaxSize().padding(horizontal=if(shaded)u*24 else 0.dp),contentAlignment=if(center)Alignment.Center else Alignment.CenterStart){
            if(value.isEmpty())Text(label,style=TextStyle(fontSize=if(shaded)(u*28).value.sp else 16.sp,color=ui.muted));inner()
        }})
}

@Composable
private fun FormRange(min:String,max:String,u:Dp,power:Boolean,setMin:(String)->Unit,setMax:(String)->Unit) {
    val ui = practiceColors
    Row(Modifier.fillMaxWidth(),horizontalArrangement=Arrangement.spacedBy(u*20),verticalAlignment=Alignment.CenterVertically) {
        val h=if(power)u*39.2f else 22.4.dp
        FormInput(min,if(power)"最小值" else "最小值(≥2位)",Modifier.weight(1f).height(h),u,power,power,setMin)
        Text("~",style=TextStyle(fontSize=(u*28).value.sp,color=ui.muted))
        FormInput(max,if(power)"最大值" else "最大值(≤4位)",Modifier.weight(1f).height(h),u,power,power,setMax)
    }
}
