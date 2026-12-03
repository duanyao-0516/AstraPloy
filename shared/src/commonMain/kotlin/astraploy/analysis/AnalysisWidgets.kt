package astraploy.analysis

import astraploy.ui.practiceColors
import androidx.compose.foundation.*
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.key.*
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.*
import astraploy.platform.PracticeStore
import astraploy.ui.V93Page
import kotlinx.serialization.json.JsonObject

@Composable internal fun Modifier.analysisClick(onRelease: Boolean, action: () -> Unit): Modifier {
    if (!onRelease) return clickable(role = Role.Button, onClick = action)
    val currentAction by rememberUpdatedState(action)
    // DOM touchend targets the control where contact began, even if released over an adjacent key.
    // Leave a gesture taken over by a scrolling parent or cancelled by Android unhandled.
    return semantics(mergeDescendants = true) {
        role = Role.Button
        onClick { currentAction(); true }
    }.onKeyEvent {
        if (it.key !in listOf(Key.Enter, Key.NumPadEnter, Key.Spacebar, Key.DirectionCenter)) false
        else {
            if (it.type == KeyEventType.KeyUp) currentAction()
            true
        }
    }.focusable().pointerInput(Unit) {
        awaitEachGesture {
            val down = awaitFirstDown()
            down.consume()
            while (true) {
                val change = awaitPointerEvent().changes.firstOrNull { it.id == down.id } ?: break
                if (change.isConsumed) break
                if (!change.pressed) {
                    change.consume()
                    currentAction()
                    break
                }
                if (awaitPointerEvent(PointerEventPass.Final).changes.any { it.id == down.id && it.isConsumed }) break
            }
        }
    }
}

@Composable internal fun AText(text:String,size:Float=16f,modifier:Modifier=Modifier,ink:Color=LocalContentColor.current,
    bold:Boolean=false,center:Boolean=false,line:Float=1.4f) {
    BasicText(text,modifier,style=TextStyle(fontSize=size.sp,lineHeight=(size*line).sp,color=ink,
        fontWeight=if(bold) FontWeight.SemiBold else FontWeight.Normal,textAlign=if(center) TextAlign.Center else TextAlign.Start))
}
@Composable internal fun AButton(title:String,modifier:Modifier=Modifier,fill:Color=practiceColors.surface,ink:Color=practiceColors.text,size:Float=14f,
    radius:Int=8,border:Color=practiceColors.line,onRelease:Boolean=false,action:()->Unit) {
    val shape=RoundedCornerShape(radius.dp)
    Box(modifier.background(fill,shape).border(0.7.dp,border,shape).analysisClick(onRelease,action).padding(horizontal=4.dp),contentAlignment=Alignment.Center) {
        AText(title,size,ink=ink,center=true)
    }
}
@Composable internal fun AnalysisPage(title:String,back:()->Unit,store:PracticeStore?=null,
    shareText:String="星策 AstraPloy",
    content:@Composable BoxScope.()->Unit) {
    val style=store?.get("home_style")?.trim('"')
    val colors = practiceColors
    CompositionLocalProvider(LocalContentColor provides colors.text) {
        V93Page(if (style == "minimal" && title != "星策") "" else title, back, shareText=shareText,
            headerColor = colors.surface, ink = colors.text, background = colors.canvas) {
            Box(Modifier.fillMaxSize().analysisBodySemantics(LocalAnalysisBodyCovered.current),content=content)
        }
    }
}
