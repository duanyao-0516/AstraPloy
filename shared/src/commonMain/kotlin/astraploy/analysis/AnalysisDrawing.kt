package astraploy.analysis

import astraploy.ui.practiceColors
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.rememberScrollState
import androidx.compose.ui.graphics.luminance
import androidx.compose.foundation.border
import androidx.compose.foundation.focusGroup
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.focusProperties
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.paneTitle
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.input.key.*
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.foundation.clickable
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.unit.dp
import androidx.compose.foundation.shape.CircleShape
import astraploy.resources.*
import org.jetbrains.compose.resources.painterResource

private data class InkStroke(val color: Color,val points: List<Offset>)

internal enum class ScratchPage { BASIC, CHOICE, FRACTION, WORKSHEET }
internal val LocalScratch = staticCompositionLocalOf<(ScratchPage)->Unit> { {} }
internal val LocalAnalysisBodyCovered = compositionLocalOf { false }

internal fun Modifier.analysisBodySemantics(covered: Boolean) =
    if (covered) clearAndSetSemantics {} else this

/** Include even unoccupied space in hit-testing. Children retain their own pointer streams. */
internal fun Modifier.analysisOverlaySurface() = pointerInput(Unit) {
    awaitPointerEventScope { while (true) awaitPointerEvent() }
}

internal fun Modifier.analysisOverlayFocus(title: String, close: () -> Unit) =
    focusProperties { onExit = { cancelFocusChange() } }.focusGroup().onPreviewKeyEvent {
        if (it.key != Key.Escape) false else {
            if (it.type == KeyEventType.KeyDown) close()
            true
        }
    }.semantics { paneTitle = title }

@Composable internal fun rememberAnalysisInitialFocus(): Modifier {
    val focus = remember { FocusRequester() }
    var pending by remember { mutableStateOf(true) }
    return Modifier.focusRequester(focus).onGloballyPositioned {
        if (pending) { pending=false; focus.requestFocus() }
    }
}

@Composable internal fun ScratchButton(fill:Boolean=false,page:ScratchPage=ScratchPage.BASIC,onRelease:Boolean=false) {
    val open=LocalScratch.current
    Box((if(fill) Modifier.fillMaxSize() else Modifier.size(48.dp)).analysisClick(onRelease) {open(page)},
        contentAlignment=Alignment.Center) {
        Image(painterResource(Res.drawable.analysis_scratch),"草稿纸",Modifier.size(24.dp))
    }
}

@Composable internal fun ScratchSheet(page:ScratchPage,close:()->Unit) {
    val strokes=remember { mutableStateListOf<InkStroke>() }
    var selected by remember { mutableStateOf(Color.Black) }
    var palette by remember { mutableStateOf(false) }
    astraploy.platform.PracticeBackHandler(onBack=close)
    val fraction=page==ScratchPage.FRACTION
    val firstTool=rememberAnalysisInitialFocus()
    val scrim = if (practiceColors.canvas.luminance() < .5f) Color.White.copy(alpha=.60f) else Color(0xff979797).copy(alpha=.45f)
    BoxWithConstraints(Modifier.fillMaxSize().padding(top=44.dp).background(scrim)
        .analysisOverlaySurface().analysisOverlayFocus("草稿纸",close)) {
        val h=maxHeight
        val toolHeight=maxOf(h*.15f,if(fraction) 48.dp else 58.dp).coerceAtMost(h)
        val canvasHeight=h-toolHeight
        Column(Modifier.fillMaxSize()) {
            Canvas(Modifier.fillMaxWidth().height(canvasHeight).border(1.dp,Color.Black).pointerInput(selected) {
                awaitEachGesture {
                    val down=awaitFirstDown(requireUnconsumed=false);val points=mutableListOf(down.position);down.consume()
                    strokes+=InkStroke(selected,points.toList())
                    do {
                        val ptr=awaitPointerEvent().changes.firstOrNull {it.id==down.id} ?: break
                        points+=ptr.position;strokes[strokes.lastIndex]=InkStroke(selected,points.toList());ptr.consume()
                    } while(ptr.pressed)
                }
            }) {
                strokes.forEach {stroke ->
                    val width=3.dp.toPx()
                    if(stroke.points.size==1)drawCircle(stroke.color,width/2,stroke.points[0])
                    stroke.points.zipWithNext{a,b->drawLine(stroke.color,a,b,width,StrokeCap.Round)}
                }
            }
            Row(Modifier.fillMaxWidth().height(toolHeight).padding(if(fraction) 0.dp else 4.8.dp),
                horizontalArrangement=if(fraction) Arrangement.SpaceAround else Arrangement.SpaceBetween,
                verticalAlignment=if(fraction) Alignment.CenterVertically else Alignment.Top) {
                Box(Modifier.size(48.dp).then(firstTool).clickable(role=Role.Button){palette=!palette}
                    .semantics { contentDescription="选择画笔颜色" },contentAlignment=Alignment.Center) {
                    Box(Modifier.size(if(fraction)38.4.dp else 48.dp).background(selected,CircleShape))
                }
                if(fraction) Box(Modifier.size(48.dp).semantics { contentDescription="撤销上一笔" }
                    .clickable(role=Role.Button,enabled=strokes.isNotEmpty()){strokes.removeAt(strokes.lastIndex)},contentAlignment=Alignment.Center){
                    Box(Modifier.size(38.4.dp).background(Color.White.copy(alpha=if(strokes.isEmpty()).25f else .9f),CircleShape))
                    AText("⟲",22f,ink=practiceColors.actionText.copy(alpha=if(strokes.isEmpty()).25f else 1f))
                }
                Image(painterResource(Res.drawable.analysis_delete),"清除",Modifier.size(48.dp).clickable(role=Role.Button){strokes.clear()})
                Image(painterResource(Res.drawable.analysis_back),"返回草稿纸前一页",Modifier.size(48.dp).clickable(role=Role.Button){close()})
            }
        }
        if(palette) {
            val colors = if (page==ScratchPage.WORKSHEET) listOf(Color.Red,Color(0xff008000),Color.Yellow,
                Color(0xffffc0cb),Color.Cyan,Color(0xff808080),Color(0xffffa500),Color(0xff800080),Color(0xff808000),
                Color(0xffa52a2a),Color.Blue,Color.Black) else
                listOf(Color.Red,Color.Blue,Color(0xff008000),Color(0xff800080),Color(0xffffa500),Color.Black)
            val names = if (page==ScratchPage.WORKSHEET) listOf("红色","绿色","黄色","粉色","青色","灰色","橙色",
                "紫色","橄榄色","棕色","蓝色","黑色") else listOf("红色","蓝色","绿色","紫色","橙色","黑色")
            if(fraction) {
                Box(Modifier.fillMaxWidth().height(canvasHeight).clickable {palette=false})
                val columns=((maxWidth-48.dp)/59.6.dp).toInt().coerceIn(1,colors.size)
                val rows=colors.chunked(columns)
                val top=canvasHeight-(rows.size*59.6f+9.6f).dp
                Column(Modifier.offset(x=24.dp,y=top+9.6.dp),verticalArrangement=Arrangement.spacedBy(9.6.dp)) {
                    for(row in rows) Row(horizontalArrangement=Arrangement.spacedBy(9.6.dp)) {
                        for(color in row) Box(Modifier.size(50.dp).background(color,CircleShape)
                            .semantics { contentDescription=names[colors.indexOf(color)] }.clickable {selected=color;palette=false})
                    }
                }
            } else {
                Row(Modifier.offset(y=canvasHeight+6.8.dp).padding(start=55.2.dp).horizontalScroll(rememberScrollState())) {
                    for(color in colors) Box(Modifier.padding(end=2.4.dp).size(48.dp).background(color,CircleShape).semantics { contentDescription=names[colors.indexOf(color)] }.clickable {selected=color;palette=false})
                }
            }
        }
    }
}

@Composable internal fun ResultPie(total: Int, correct: Int) {
    val colors = practiceColors
    val sweep = if (total <= 0) 0f else correct.toFloat()/total*360
    FlowRow(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp)) {
        if (total > 0) Canvas(Modifier.size(104.dp).align(Alignment.CenterVertically)) {
            drawArc(colors.success, 0f, sweep, true)
            drawArc(colors.danger, sweep, 360f - sweep, true)
        }
        Column(Modifier.align(Alignment.CenterVertically), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text("答对   $correct", color = colors.success)
            Text("答错   ${total - correct}", color = colors.danger)
        }
    }
}
