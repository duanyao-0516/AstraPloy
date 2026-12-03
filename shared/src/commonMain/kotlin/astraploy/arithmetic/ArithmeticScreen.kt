package astraploy.arithmetic

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.Image
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.Role
import org.jetbrains.compose.resources.painterResource
import astraploy.resources.Res
import astraploy.resources.analysis_back
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.sp
import astraploy.platform.*
import astraploy.ui.PracticePicker
import astraploy.ui.PracticeModal
import androidx.compose.ui.focus.focusRequester
import astraploy.ui.practiceColors
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.graphics.ColorFilter
import astraploy.ui.PracticeToast
import astraploy.resources.analysis_delete
import kotlinx.coroutines.delay
import kotlinx.serialization.json.*

private enum class Page { Choose, Practice, History, Challenge, Result }

@Composable
fun ArithmeticScreen(onBack: () -> Unit, storage: PracticeStore, challenge: String? = null, internalRoute: String? = null) {
    BoxWithConstraints(Modifier.fillMaxSize()) {
        CompositionLocalProvider(LocalArithmeticViewport provides maxHeight) { 
    key(challenge, internalRoute) {
        val path = internalRoute?.substringBefore('?')?.trimStart('/')
        val options = remember(internalRoute) { arithmeticOptions(internalRoute.orEmpty()) }
        if (challenge == null && path in setOf("pages/calcnback/calc","pages/customcalc/customcalc","pages/wait/wait")) {
            LegacyArithmetic(path.orEmpty(),options,storage,onBack)
        } else {
            val direct = if (challenge == null && path == "pages/calc/calc") practiceFromRoute(options) else null
            if (challenge == null && path == "pages/calc/calc" && direct == null) RouteMissing(onBack)
            else ArithmeticContent(onBack,storage,challenge,direct,path == "pages/calchistory/history")
        }
    }
        }
    }
}

@Composable
internal fun ArithmeticContent(onBack: () -> Unit, storage: PracticeStore, incoming: String?, direct: Practice? = null, historyOnly: Boolean = false) {
    var config by remember { mutableStateOf(direct ?: Practice(1)) }
    var keyboardMode by remember { mutableStateOf(storage.get("keyboardMode")?.trim('"') ?: "normal") }
    val history = remember(storage) { History(storage) }
    var pk by remember { mutableStateOf(incoming?.let(Challenge::parse)) }
    var page by remember { mutableStateOf(if (pk != null) Page.Challenge else if (historyOnly) Page.History else if (direct != null) Page.Practice else Page.Choose) }
    var historyShare by remember(page) { mutableStateOf("速算练习\nastraploy://practice?route=%2Fpages%2Findex%2Findex") }
    var quiz by remember { mutableStateOf(direct?.let { ArithmeticSession(it, Generator(), nowMillis(), keyboardMode) }) }
    var revision by remember { mutableIntStateOf(0) }
    var seconds by remember { mutableIntStateOf(0) }
    var raw by remember { mutableStateOf("") }
    var notice by remember { mutableStateOf("") }
    var draft by remember { mutableStateOf(false) }
    var exit by remember { mutableStateOf(false) }
    var showTime by remember { mutableStateOf(true) }
    var restart by remember { mutableStateOf(false) }
    var showSummary by remember { mutableStateOf(false) }
    var sharePicture by remember { mutableStateOf<PracticePicture?>(null) }
    var actionMessage by remember { mutableStateOf("") }
    var completed by remember { mutableStateOf<JsonObject?>(null) }
    var pkKeyboard by remember { mutableStateOf((1..9).toList() + 0) }

    fun begin() {
        val restarting = page == Page.Practice || page == Page.Result
        seconds = 0
        raw = ""
        notice = ""
        completed = null
        val active = pk
        if (active != null) {
            val fresh = Challenge.parse(active.source.toString()) ?: return
            fresh.register(storage, nowMillis())
            pk = fresh
            pkKeyboard = Generator().keyboard(keyboardMode)
        } else quiz = ArithmeticSession(config, Generator(), nowMillis(), keyboardMode, restarting)
        page = Page.Practice
        revision++
    }
    fun leave() {
        draft = false
        exit = false
        if (incoming != null || direct != null || historyOnly) onBack() else { page = Page.Choose; pk = null; completed = null }
    }
    fun requestPracticeExit() {
        if ((pk?.let { it.answers.size + 1 } ?: quiz?.number ?: 1) > (pk?.questions?.size ?: config.count)) leave()
        else exit = true
    }
    val back: () -> Unit = {
        when {
            draft -> draft = false
            page == Page.Practice -> requestPracticeExit()
            page == Page.Choose -> onBack()
            else -> leave()
        }
    }
    PracticeBackHandler(onBack = back)
    PracticeAppHideHandler(enabled = pk == null && config.back > 0 && (page == Page.Practice || page == Page.Result)) {
        if (page == Page.Result) leave() else requestPracticeExit()
    }
    LaunchedEffect(page, quiz, pk) {
        if (page == Page.Practice) while (true) { delay(1000); seconds++ }
    }
    LaunchedEffect(pk?.id) { pk?.register(storage, nowMillis()) }
    fun submit() {
        val active = pk
        if (active != null) {
            val judged = active.submit(raw)
            notice = if (judged) "答对了！" else "答错了"
            if (active.finished) { active.saveResult(storage, seconds); page = Page.Result }
        } else {
            val model = quiz ?: return
            val now = nowMillis()
            model.submit(raw, now)
            notice = model.lastCorrect?.let { if (it) "对" else "×" }.orEmpty()
            if (model.finished) {
                val record = model.history(localDateTime(now), seconds)
                history.append(record)
                completed = record
                showSummary = config.back == 0
                page = Page.Result
            }
        }
        raw = ""
        revision++
    }
    val ui = practiceColors
    val background = ui.canvas
    astraploy.ui.V93Page(if(page==Page.History) "历史记录" else "星策",back,
        shareText=if (page == Page.History) historyShare else "速算练习\nastraploy://practice?route=%2Fpages%2Fchoose%2Fchoose",
        headerColor=ui.surface, ink=ui.text,background=background) {
        when (page) {
            Page.Choose -> ArithmeticChooser(config, { config = it }, keyboardMode, {
                keyboardMode = it
                storage.put("keyboardMode", JsonPrimitive(it).toString())
            }, storage, onStart = { begin() }, onHistory = { page = Page.History })
            Page.Challenge -> pk?.let { active ->
                LivePractice(1,active.questions.size,"???",active.title,"?",{},pkKeyboard,null,"",config.kind,0,false,0,true,{},{},{},{},
                    "",false)
                ChallengeInvite(active,::begin,{exit=true},back)
            }
            Page.History -> ArithmeticHistory(history, storage) { text ->
                historyShare = text
                storage.shareText(text)
            }
            Page.Practice -> {
                @Suppress("UNUSED_EXPRESSION") revision
                val active = pk
                val model = quiz
                LivePractice(
                    number = active?.let { it.answers.size + 1 } ?: model!!.number,
                    count = active?.questions?.size ?: config.count + config.back,
                    problem = active?.current?.field("question") ?: model!!.current.text,
                    title = active?.title ?: config.title,
                    raw = raw, setRaw = { raw = it },
                    keys = if (active != null) pkKeyboard else model!!.keyboard,
                    standard = if (active == null) config.standards() else null,
                    operator = model?.current?.operator.orEmpty(), kind = config.kind,
                    backDepth = if (active == null) config.back else 0,
                    warmUp = active == null && model!!.warmUp,
                    seconds = seconds, showTime = showTime, toggleTime = { showTime = !showTime },
                    submit = ::submit, restart = { begin() }, draft = { draft = true },
                    message = notice, penMode = storage.get("isPenMode") == "true",
                    draftOpen = draft
                )
            }
            Page.Result -> ResultBoard(completed,pk,seconds,::leave,
                { if(pk!=null) restart=true else begin() },{draft=true},{sharePicture=pk?.picture(seconds)},quiz?.responses?.filter{it.correct!=null}.orEmpty())
        }
        if(page==Page.Result && pk!=null && notice.isNotEmpty()) {
            LaunchedEffect(page,notice) { delay(500);notice="" }
            PracticeToast(notice)
        }
        if (draft) DraftPad { draft = false }
        if(exit && page==Page.Practice) ExitPracticeOverlay({exit=false},{exit=false;leave()},::requestPracticeExit)
    }
    if ((exit && page!=Page.Practice) || restart) {
        val cancel = { exit = false; restart = false }
        val message = when { restart -> "确定要重新开始吗？"; page==Page.Challenge -> "确定要放弃本次PK吗？"; else -> "确定退出本次练习吗？" }
        ArithmeticDialog("提示",message,cancel,listOf("取消" to cancel,"确定" to { if (restart) begin() else leave(); cancel() }))
    }
    if (showSummary && completed != null) {
        val record = completed!!
        val right = record.field("duishu").toInt()
        ArithmeticDialog("练习结果","共答对了：${right}道题，共答错了：${record.field("tishu").toInt() - right}道题，总计用时：${record.field("timeTaken")}",
            {showSummary=false},listOf("确定" to {showSummary=false},"返回" to {showSummary=false;leave()}))
    }
    sharePicture?.let { pic -> SharePictureDialog(pic,storage,{sharePicture=null},{actionMessage=it}) }
    if (actionMessage.isNotEmpty()) ArithmeticDialog("提示",actionMessage,{actionMessage=""},listOf("确定" to {actionMessage=""}))
}

@Composable
private fun ArithmeticHistory(history: History, storage: PracticeStore, shareChallenge: (String) -> Unit) {
    var records by remember { mutableStateOf(history.load()) }
    var filter by remember { mutableStateOf("全部") }
    var pageMenu by remember { mutableStateOf(false) }
    var sizeMenu by remember { mutableStateOf(false) }
    var menu by remember { mutableStateOf(false) }
    var expand by remember { mutableIntStateOf(-1) }
    var clear by remember { mutableStateOf(false) }
    var page by remember { mutableIntStateOf(0) }
    var size by remember { mutableIntStateOf(10) }
    var detail by remember { mutableStateOf<JsonObject?>(null) }
    var picture by remember { mutableStateOf<JsonObject?>(null) }
    var info by remember { mutableStateOf("") }
    var toast by remember { mutableStateOf("") }
    val filtered = remember(records, filter) { if (filter == "全部") records else records.filter { it.field("tixing") == filter } }
    val total = remember(filtered) { filtered.sumOf { it.field("tishu").toIntOrNull() ?: 0 } }
    val right = remember(filtered) { filtered.sumOf { it.field("duishu").toIntOrNull() ?: 0 } }
    val ui = practiceColors
    val paper = ui.surface
    val ink = ui.text
    val accent = ui.action
    val tile = ui.fill
    val pages=(filtered.size+size-1)/size
    BoxWithConstraints(Modifier.fillMaxSize()) {
      val u=maxWidth/750
      Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(u*20),verticalArrangement=Arrangement.spacedBy(u*20)) {
        Row(Modifier.fillMaxWidth(),horizontalArrangement=Arrangement.spacedBy(u*18),verticalAlignment=Alignment.CenterVertically) {
            Box(Modifier.weight(1f)) {
                ArithButton(filter,Modifier.fillMaxWidth().height(u*84),paper,ink,{menu=true})
                if(menu) {
                    val options=listOf("全部","两位数加减","凑整百练习","三位数加法","三位数减法","三位数加减","混合加减","多数相加","两位数乘一位数","三位数乘一位数","两位数乘11","两位数乘15",
                        "两位数乘两位数","常见平方数","三位数除以一位数","三位数除以两位数","乘法估算","五位数除以三位数","三位数除以四位数")
                    PracticePicker(options,options.indexOf(filter),{menu=false}) { i->filter=options[i];menu=false;page=0;expand=-1 }
                }
            }
            ArithButton("清除记录",Modifier.width(u*170).height(u*64),ui.fill,ui.danger,{clear=true})
        }
        if(filtered.isEmpty()) {
            Text("暂无数据",Modifier.fillMaxWidth().padding(top=u*37),textAlign=TextAlign.Center,color=ui.muted,fontSize=(u*28).value.sp)
        } else {
            Box(Modifier.fillMaxWidth().height(u*92).background(ui.actionSoft,RoundedCornerShape(5.dp)),contentAlignment=Alignment.Center) {
                Text("总正确率："+if(total==0) "0%" else (right.toDouble()/total*100).fixed(2)+"%",color=ink,fontWeight=FontWeight.Bold)
            }
            Row(Modifier.fillMaxWidth().height(u*86).background(paper,RoundedCornerShape(4.dp)).padding(horizontal=u*16),
                horizontalArrangement=Arrangement.SpaceBetween,verticalAlignment=Alignment.CenterVertically) {
                Row(verticalAlignment=Alignment.CenterVertically) {
                    Text("每页",fontSize=(u*26).value.sp)
                    Box { ArithButton(size.toString(),Modifier.padding(horizontal=u*8).width(u*92).height(u*58),tile.copy(alpha=.3f),ink,{sizeMenu=true})
                        if(sizeMenu) { val options=listOf(10,20,50);PracticePicker(options.map(Int::toString),options.indexOf(size),{sizeMenu=false}) {i->size=options[i];page=0;expand=-1;sizeMenu=false} } }
                    Text("条",fontSize=(u*26).value.sp)
                }
                Text("显示 ${page*size+1}-${minOf((page+1)*size,filtered.size)} / ${filtered.size}",fontSize=(u*24).value.sp,color=ui.muted)
            }
            filtered.drop(page*size).take(size).forEachIndexed { i,record ->
                Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(4.dp)).background(tile)) {
                    Row(Modifier.fillMaxWidth().clickable{expand=if(expand==i) -1 else i}.padding(horizontal=u*20,vertical=u*16),verticalAlignment=Alignment.CenterVertically) {
                        Text("${page*size+i+1}. ${record.field("date")} ${record.field("tixing")} ${record.field("mode")}\n答对情况：${record.field("duishu")}/${record.field("tishu")} 用时：${record.field("timeTaken")}秒 ${record.field("evaluation")}",
                            Modifier.weight(1f),color=ink,fontSize=(u*30).value.sp,lineHeight=(u*51).value.sp)
                        Text(if(expand==i) "▲" else "▼",color=ui.muted,fontSize=(u*24).value.sp)
                    }
                    if(expand==i) Row(Modifier.fillMaxWidth().heightIn(min=52.dp).padding(horizontal=u*40),verticalAlignment=Alignment.Top) {
                        ArithButton("查看详情",Modifier.weight(1f).heightIn(min=44.dp),ui.fill,ui.text,{if(record.questions().isEmpty()) info="该记录已完成存储优化，题目详情已清理。\n\n如需查看详情，请练习后及时查看近期记录。" else detail=record})
                        ArithButton("保存分享",Modifier.weight(1f).heightIn(min=44.dp),ui.fill,ui.text,{if(record.questions().isEmpty()) info="该记录已完成存储优化，题目详情已清理，无法生成包含题目详情的图片。" else picture=record})
                        Box(Modifier.padding(horizontal=5.dp).width(48.dp).heightIn(min=44.dp).clip(RoundedCornerShape(16.dp))
                            .background(ui.action).clickable {
                                val now=nowMillis();val challenge=Challenge.create(record,now)
                                if (challenge != null) {
                                    challenge.register(storage, now, outgoing = true)
                                    shareChallenge(challenge.shareText())
                                } else info=if(record.field("mode").isNotEmpty()) "暂不支持该模式的PK功能" else "题目详情已清理"
                            },contentAlignment=Alignment.Center) { Text("PK",fontSize=14.sp,color=ui.onAction) }
                    }
                    val challenges=(record["pkResults"] as? JsonArray)?.filterIsInstance<JsonObject>().orEmpty()
                    if(challenges.isNotEmpty()) Column(Modifier.fillMaxWidth().padding(u*20).background(ui.fill,RoundedCornerShape(u*16)).padding(u*20),
                        verticalArrangement=Arrangement.spacedBy(u*16)) {
                        Text("PK记录",fontSize=(u*28).value.sp,color=ui.secondary,fontWeight=FontWeight.Bold)
                        challenges.forEach { saved ->
                            val opponent=saved["challenger"] as? JsonObject
                            val status=saved.field("status")
                            val mine=saved.field("originalScore").toDoubleOrNull()?:0.0
                            val other=opponent?.field("score")?.toDoubleOrNull()?:0.0
                            Column(Modifier.fillMaxWidth().background(paper,RoundedCornerShape(u*12)).padding(u*20),horizontalAlignment=Alignment.CenterHorizontally) {
                                Text(when {status=="waiting"->"等待对方完成";other>mine->"对方胜利";other<mine->"你胜利了";else->"平局"},fontWeight=FontWeight.Bold,color=if(status=="waiting") ui.warning else ink)
                                if(status=="completed") Row(Modifier.fillMaxWidth().padding(vertical=u*10),horizontalArrangement=Arrangement.SpaceEvenly) {
                                    Text("你的得分\n${saved.field("originalScore")}%\n答对${saved.field("originalCorrect")}/${saved.field("totalQuestions")}题",textAlign=TextAlign.Center)
                                    Text("对方得分\n${opponent?.field("score").orEmpty()}%\n答对${opponent?.field("correctCount").orEmpty()}/${opponent?.field("totalCount").orEmpty()}题",textAlign=TextAlign.Center)
                                }
                            }
                        }
                    }
                }
            }
            Row(Modifier.fillMaxWidth(),horizontalArrangement=Arrangement.spacedBy(u*12)) {
                ArithButton("上一页",Modifier.weight(1f).height(u*64),if(page>0) accent else ui.fill,if(page>0) ui.onAction else ui.muted,{if(page>0){page--;expand=-1}})
                Box(Modifier.weight(1.2f)) { ArithButton("第${page+1}/${pages}页",Modifier.fillMaxWidth().height(u*64),paper,ink,{pageMenu=true})
                    if(pageMenu) PracticePicker((1..pages).map{"第${it}页"},page,{pageMenu=false}) { i->page=i;expand=-1;pageMenu=false } }
                ArithButton("下一页",Modifier.weight(1f).height(u*64),if(page+1<pages) accent else ui.fill,if(page+1<pages) ui.onAction else ui.muted,{if(page+1<pages){page++;expand=-1}})
            }
        }
      }
      detail?.let { record ->
        val close = { detail = null }
        val questions = remember(record) { record.questions() }
        PracticeModal("答题详情",close,dismissOutside=true) { initialFocus ->
         Column(Modifier.fillMaxWidth().padding(horizontal=16.dp)) {
            Row(Modifier.fillMaxWidth().heightIn(min=52.dp),horizontalArrangement=Arrangement.SpaceBetween,verticalAlignment=Alignment.CenterVertically) {
                Text("答题详情",fontWeight=FontWeight.SemiBold)
                Box(Modifier.size(48.dp).focusRequester(initialFocus).clickable(role=Role.Button,onClick=close)
                    .semantics { contentDescription="关闭" },contentAlignment=Alignment.Center) { Text("×",color=ui.muted,fontSize=22.sp) }
            }
            Column(Modifier.fillMaxWidth().weight(1f, fill=false).verticalScroll(rememberScrollState()).padding(horizontal=u*14,vertical=u*20),verticalArrangement=Arrangement.spacedBy(u*20)) {
                if(questions.isEmpty()) Text("该记录已完成存储优化，题目详情已清理。")
                questions.forEachIndexed { index,q ->
                    val correct = q.field("isCorrect") == "true"
                    val color = if (correct) ui.success else ui.danger
                    val elapsed = q.field("questionTime")
                    Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(4.dp)).background(paper).drawBehind {
                        val stripe = (u*8).toPx()
                        val x = if (layoutDirection == LayoutDirection.Ltr) 0f else this.size.width-stripe
                        drawRect(color, Offset(x, 0f), Size(stripe, this.size.height))
                    }.padding(start=u*8)) {
                        Column(Modifier.weight(1f).padding(start=u*20,top=u*20,end=u*20,bottom=u*30),verticalArrangement=Arrangement.spacedBy(u*10)) {
                            Text("(${index+1}) ${q.field("question")} = ?",color=ink,lineHeight=25.6.sp,fontSize=16.sp,letterSpacing=0.sp)
                            Text((if (correct) "✓ " else "× ") + "你的答案："+q.field("userAnswer"),color=color,lineHeight=25.6.sp,fontSize=16.sp,letterSpacing=0.sp)
                            Text("正确答案："+historyAnswer(record,q),color=ink,lineHeight=25.6.sp,fontSize=16.sp,letterSpacing=0.sp)
                        }
                        if(elapsed.isNotEmpty()) Text(elapsed+"s",Modifier.align(Alignment.Bottom).padding(5.dp),fontSize=11.sp,color=ui.muted)
                    }
                }
            }
         }
        }
      }
    }
    picture?.let { record -> SharePictureDialog(remember(record){historyPicture(record)},storage,{picture=null},{toast=it}) }
    if (toast.isNotEmpty()) { PracticeToast(toast); LaunchedEffect(toast) { delay(2000);toast="" } }
    if (info.isNotEmpty()) ArithmeticDialog("提示",info,{info=""},listOf("我知道了" to {info=""}))
    if (clear) ArithmeticDialog("提示","确定要清除所有记录吗？",{clear=false},listOf("取消" to {clear=false},"确定" to {
        storage.remove("quiz_histories");records=emptyList();page=0;clear=false;toast="已清除"
    }))
}

@Composable
private fun SharePictureDialog(picture: PracticePicture,store: PracticeStore,close: ()->Unit,feedback: (String)->Unit) {
    ArithmeticDialog("分享图片","",close,listOf("关闭" to close,
        "保存到相册" to { close(); feedback(if(store.exportPicture(picture,true)) "已保存到相册" else "保存失败") },
        "分享" to { close(); if(!store.exportPicture(picture,false)) feedback("分享失败") }),picture)
}

private data class InkStroke(val color: Color,val points: List<Offset>)

@Composable
internal fun DraftPad(legacy:Boolean=false,close: () -> Unit) {
    val ui = practiceColors
    var strokes by remember { mutableStateOf(emptyList<InkStroke>()) }
    var brush by remember { mutableStateOf(Color.Black) }
    var palette by remember { mutableStateOf(false) }
    PracticeBackHandler(onBack=close)
    val paper = if (ui.canvas.luminance() < .18f) Color(0xffeeeeee) else Color(0xff979797)
    BoxWithConstraints(Modifier.fillMaxSize().background(paper.copy(alpha=.45f))
        .pointerInput(Unit) { awaitPointerEventScope { while(true) awaitPointerEvent() } }) {
        val u=maxWidth/750
        val canvasHeight=maxHeight*.85f+2.dp
        val toolsHeight=maxHeight*.15f
        val width=maxWidth
        val colors=listOf("红色" to Color.Red,"蓝色" to Color.Blue,"绿色" to Color(0xff008000),
            "紫色" to Color(0xff800080),"橙色" to Color(0xffffa500),"黑色" to Color.Black)
        Column {
            Canvas(Modifier.fillMaxWidth().height(canvasHeight).border(1.dp,Color.Black).pointerInput(brush) {
                awaitEachGesture {
                    val down=awaitFirstDown()
                    down.consume()
                    val points=mutableListOf(down.position)
                    var started=false
                    do {
                        val pointer=awaitPointerEvent().changes.firstOrNull { it.id==down.id } ?: break
                        if(pointer.position!=points.last()) {
                            points+=pointer.position
                            val stroke=InkStroke(brush,points.toList())
                            strokes=(if(started) strokes.dropLast(1) else strokes)+stroke
                            started=true
                        }
                        pointer.consume()
                    } while(pointer.pressed)
                }
            }) {
                for(line in strokes) line.points.zipWithNext().forEach { (start,end) ->
                    drawLine(line.color,start,end,strokeWidth=3.dp.toPx(),cap=StrokeCap.Round)
                }
            }
            Row(Modifier.fillMaxWidth().height(toolsHeight),horizontalArrangement=Arrangement.SpaceAround,
                verticalAlignment=Alignment.CenterVertically) {
                Box(Modifier.offset(y=u*10).size(u*100).shadow(2.dp,CircleShape).background(brush,CircleShape)
                    .border(2.dp,ui.muted,CircleShape).semantics{contentDescription="选择画笔颜色"}.clickable{palette=true})
                if(!legacy) Box(Modifier.size(u*100).clickable { if(strokes.isNotEmpty()) strokes=strokes.takeLast(3).dropLast(1) }
                    .semantics{contentDescription="撤销"},contentAlignment=Alignment.Center) {
                    Text("⟲",color=ui.text.copy(alpha=if(strokes.isEmpty()) .2f else 1f),fontSize=(u*80).value.sp,
                        fontWeight=FontWeight.Black)
                }
                Image(painterResource(Res.drawable.analysis_delete),"清空",Modifier.size(u*100).clickable{strokes=emptyList()},colorFilter=ColorFilter.tint(ui.text))
                Image(painterResource(Res.drawable.analysis_back),"关闭草稿",Modifier.size(u*100).clickable(onClick=close),colorFilter=ColorFilter.tint(ui.text))
            }
        }
        if(palette) {
            Spacer(Modifier.fillMaxWidth().height(canvasHeight).clickable { palette=false })
            val chip=if(legacy) u*100 else (width*.07f).coerceIn(50.dp,80.dp)
            val gap=u*20
            val count=(((width*.92f+gap)/(chip+gap)).toInt()).coerceIn(1,6)
            Column(Modifier.align(Alignment.BottomStart).offset(x=width*.04f,y= -toolsHeight+2.dp).padding(gap),
                verticalArrangement=Arrangement.spacedBy(gap)) {
                colors.chunked(count).forEach { row ->
                    Row(horizontalArrangement=Arrangement.spacedBy(gap)) {
                        row.forEach { (label,color) ->
                            Box(Modifier.size(chip).shadow(2.dp,CircleShape).background(color,CircleShape)
                                .border(2.dp,ui.muted,CircleShape).semantics{contentDescription=label}
                                .clickable{brush=color;palette=false})
                        }
                    }
                }
            }
        }
    }
}
