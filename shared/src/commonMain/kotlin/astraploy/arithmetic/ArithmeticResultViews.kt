package astraploy.arithmetic

import astraploy.ui.PracticeActionWindow
import astraploy.ui.practiceColors
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.semantics.Role

import androidx.compose.foundation.Canvas
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.rememberTextMeasurer
import astraploy.ui.PracticeAction
import astraploy.ui.PracticeActionDialog
import astraploy.platform.PracticePicture
import astraploy.resources.arithmetic_qrcode
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.*
import astraploy.resources.Res
import astraploy.resources.analysis_scratch
import kotlinx.serialization.json.JsonObject
import org.jetbrains.compose.resources.painterResource

internal val LocalArithmeticViewport=staticCompositionLocalOf { 700.dp }

@Composable
internal fun ArithButton(text: String, modifier: Modifier, background: Color, ink: Color, click: ()->Unit, size: TextUnit=14.sp) {
    Box(modifier.clip(RoundedCornerShape(8.dp)).background(background).clickable(role=Role.Button, onClick=click),contentAlignment=Alignment.Center) {
        Text(text,color=ink,fontSize=size)
    }
}

@Composable
internal fun ResultBoard(record: JsonObject?, pk: Challenge?, seconds: Int, back:()->Unit, again:()->Unit, draft:()->Unit, share:()->Unit, liveRows: List<Response> = emptyList()) {
    if(record==null && pk==null) return
    val ui = practiceColors
    val ink = ui.text
    val card = ui.fill
    BoxWithConstraints(Modifier.fillMaxSize()) {
        val u=maxWidth/750
        val height=maxHeight
        Column(Modifier.fillMaxSize()) {
            Box(Modifier.fillMaxWidth().height(height*.11f),contentAlignment=Alignment.Center) {
                Column(horizontalAlignment=Alignment.CenterHorizontally) {
                    Text(pk?.title ?: (record!!.field("tixing")+record.field("mode").let { if(it.isEmpty()) "" else "($it)" }),color=ink,fontWeight=FontWeight.SemiBold,fontSize=(u*32).value.sp)
                    Text("本次练习用时"+(record?.field("timeTaken") ?: "0")+record?.field("evaluation").orEmpty(),color=ui.muted,fontSize=(u*24).value.sp)
                }
                Image(painterResource(Res.drawable.analysis_scratch),"草稿",Modifier.align(Alignment.CenterEnd).padding(end=u*30).size(u*70).clickable(onClick=draft),colorFilter=ColorFilter.tint(ui.text))
            }
            HorizontalDivider(color=card)
            Column(Modifier.weight(1f).fillMaxWidth().verticalScroll(rememberScrollState()).padding(horizontal=u*30,vertical=u*24)) {
                if(pk!=null) {
                    Spacer(Modifier.height(height*.06f))
                    Column(Modifier.fillMaxWidth().shadow(2.dp,RoundedCornerShape(12.dp)).background(ui.elevated)
                        .padding(horizontal=u*30,vertical=height*.03f),horizontalAlignment=Alignment.CenterHorizontally) {
                        listOf(false,true).forEach { opponent ->
                            Column(Modifier.fillMaxWidth().padding(u*20),verticalArrangement=Arrangement.spacedBy(u*10),horizontalAlignment=Alignment.CenterHorizontally) {
                                Text(if(opponent) "对手成绩" else "你的成绩",Modifier.padding(bottom=u*10),color=ink,fontWeight=FontWeight.Bold,fontSize=(u*32).value.sp,lineHeight=(u*51.2f).value.sp)
                                Text((if(opponent) pk.original.field("accuracy") else pk.score)+"%",color=ui.actionText,fontSize=(u*40).value.sp,lineHeight=(u*64).value.sp,fontWeight=FontWeight.Bold)
                                Text("答对："+if(opponent) "${pk.original.field("duishu")}/${pk.original.field("tishu")}" else "${pk.correct}/${pk.questions.size}",color=ui.muted,fontSize=(u*28).value.sp,lineHeight=(u*44.8f).value.sp)
                                Text("用时："+if(opponent) pk.original.field("timeTaken") else secondsText(seconds),color=ui.muted,fontSize=(u*28).value.sp,lineHeight=(u*44.8f).value.sp)
                            }
                            if(!opponent) Spacer(Modifier.height(u*40))
                        }
                    }
                    Spacer(Modifier.height(height*.04f))
                } else Spacer(Modifier.height(height*.012f))
                val questions=pk?.answers ?: record!!.questions()
                val kind=record?.field("tihao")?.toIntOrNull()
                val additional=pk==null && questions.size==15 && kind!=-1
                val special=kind in listOf(6,8,11,16,18)
                val blocks=buildList {
                    if(!special) add(false)
                    if(additional) add(true)
                    if(special) add(false)
                }
                blocks.forEach { trailing ->
                    if(!trailing) {
                        Row(Modifier.fillMaxWidth().height(u*80),verticalAlignment=Alignment.CenterVertically) {
                            val style=TextStyle(color=ink,fontSize=(u*32).value.sp,fontWeight=FontWeight.Bold)
                            Text("题目",Modifier.weight(1.8f),style=style);Spacer(Modifier.weight(.2f))
                            Text(if(pk==null) "正确答案" else "你的答案",Modifier.weight(if(pk==null) 1f else .8f),style=style)
                            Text(if(pk==null) "你的答案" else "对手答案",Modifier.weight(if(pk==null) 1f else .8f).padding(end=u*10),style=style,textAlign=if(pk==null) TextAlign.End else TextAlign.Center)
                        }
                        HorizontalDivider(color=ui.line)
                        Spacer(Modifier.height(height*.005f))
                    }
                    questions.forEachIndexed { i,q ->
                        if(trailing && i<10) return@forEachIndexed
                        val user=liveRows.getOrNull(i)?.entered
                        val mine=if(pk==null && (trailing || special || kind==-1) && user!=null && (user==0.0 || user.isNaN())) "未作答" else user?.let(::jsDisplay) ?: q.field("userAnswer").ifEmpty { "未作答" }
                        val correct=q.field("isCorrect")=="true"
                        val style=TextStyle(color=ink,fontSize=(u*38).value.sp,lineHeight=(u*49.4f).value.sp,fontWeight=FontWeight.Bold)
                        Row(Modifier.fillMaxWidth().heightIn(min=u*77),verticalAlignment=Alignment.CenterVertically) {
                            Row(Modifier.weight(1.8f),verticalAlignment=Alignment.CenterVertically) {
                                Text((i+1).toString(),Modifier.width(u*40),fontSize=(u*34).value.sp,color=ui.muted)
                                Text(if(pk==null) q.field("question").replace(" ","") else q.field("question"),style=style)
                            }
                            Text("=",Modifier.weight(.2f),style=style)
                            if(pk==null) Text(historyAnswer(record!!,q),Modifier.weight(1f),style=style)
                            Text(mine+(if(correct) "✓" else if(pk==null) "×" else "✗"),Modifier.weight(if(pk==null) 1f else .8f).padding(end=u*10),style=style,
                                fontSize=(u*if(pk==null) 38 else 28).value.sp,color=if(correct) ui.success else ui.danger,textAlign=if(pk==null) TextAlign.End else TextAlign.Center)
                            if(pk!=null) {
                                val other=pk.original.questions().getOrNull(i)
                                val yes=other?.field("isCorrect")=="true"
                                Text(other?.field("userAnswer").orEmpty().ifEmpty{"未作答"}+(if(yes) "✓" else "✗"),Modifier.weight(.8f).padding(end=u*10),
                                    style=style,fontSize=(u*28).value.sp,color=if(yes) ui.success else ui.danger,textAlign=TextAlign.Center)
                            }
                            if(!trailing) Text((if(pk==null) q.field("questionTime") else q.field("q"))+"s",Modifier.width(u*60),style=style,color=ui.muted,fontSize=(u*24).value.sp,textAlign=TextAlign.End)
                        }
                        HorizontalDivider(color=ui.line)
                    }
                }
            }
            Row(Modifier.fillMaxWidth().height(height*.1f),horizontalArrangement=Arrangement.SpaceEvenly) {
                val size=if(pk==null) u*280 else u*215
                ArithButton("重来",Modifier.width(size).height(40.dp),card,ink,again)
                if(pk!=null) ArithButton("晒图",Modifier.width(size).height(40.dp),card,ink,share)
                ArithButton("返回",Modifier.width(size).height(40.dp),card,ink,back)
            }
        }
    }
}

@Composable
internal fun ChallengeInvite(pk: Challenge,start:()->Unit,close:()->Unit,back:()->Unit) {
    val ui = practiceColors
    PracticeActionWindow(pk.title, "",
        listOf(PracticeAction("放弃",close), PracticeAction("开始挑战",start)), back, dismissOutside=false) {
        Column(Modifier.fillMaxWidth(),horizontalAlignment=Alignment.CenterHorizontally,
            verticalArrangement=Arrangement.spacedBy(6.dp)) {
            Text(pk.invitation.field("userName").ifEmpty{"好友"}+"的成绩：",color=ui.secondary)
            Text(pk.original.field("accuracy")+"%",color=ui.actionText,fontSize=28.sp,fontWeight=FontWeight.Bold)
            Text("用时："+pk.original.field("timeTaken"),color=ui.secondary)
            Text("共${pk.questions.size}道题",color=ui.secondary)
        }
    }
}

@Composable
internal fun ArithmeticDialog(
    title: String,
    message: String,
    dismiss: () -> Unit,
    actions: List<Pair<String, () -> Unit>>,
    picture: PracticePicture? = null
) {
    val maximumHeight = LocalArithmeticViewport.current*.5f
    PracticeActionDialog(title,message,actions.map { (label, action) -> PracticeAction(label,action) },dismiss,
        body=picture?.let { image -> @Composable {
            BoxWithConstraints(Modifier.fillMaxWidth(),contentAlignment=Alignment.Center) {
                val pictureHeight=minOf(maximumHeight,maxWidth*image.height/image.width)
                PicturePreview(image,Modifier.height(pictureHeight).aspectRatio(image.width.toFloat()/image.height))
            }
        } })

}

@Composable
private fun PicturePreview(picture: PracticePicture, modifier: Modifier) {
    val measure = rememberTextMeasurer()
    val qr = painterResource(Res.drawable.arithmetic_qrcode)
    Canvas(modifier) {
        val factor = size.width / picture.width
        for(element in picture.elements) {
            when(element) {
                is PracticePicture.Element.Box -> drawRect(Color(element.color),Offset(element.x*factor,element.y*factor),Size(element.width*factor,element.height*factor))
                is PracticePicture.Element.Qr -> translate(element.x*factor,element.y*factor) {
                    with(qr) { draw(Size(element.size*factor,element.size*factor)) }
                }
                is PracticePicture.Element.Label -> {
                    val anchor = Offset(element.x*factor,element.y*factor)
                    val textLayout = measure.measure(element.value, style=TextStyle(color=Color(element.color),fontSize=(element.size*factor).toSp(),
                        fontWeight=if(element.bold) FontWeight.Bold else FontWeight.Normal),softWrap=false)
                    rotate(element.angle,anchor) {
                        drawText(textLayout,topLeft=Offset(anchor.x - if(element.center) textLayout.size.width*.5f else 0f,anchor.y-textLayout.firstBaseline))
                    }
                }
            }
        }
    }
}


@Composable
internal fun ExitPracticeOverlay(cancel:()->Unit, leave:()->Unit, back:()->Unit) {
    PracticeActionWindow("提示","确定要退出当前练习吗？",
        listOf(PracticeAction("取消",cancel),PracticeAction("确定",leave)),back,
        dismissOutside=true,onOutside=cancel)
}
