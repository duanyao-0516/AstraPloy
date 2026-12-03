package astraploy.analysis

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.tween
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.graphics.graphicsLayer

import androidx.compose.foundation.*
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import astraploy.ui.practiceColors
import androidx.compose.ui.semantics.paneTitle
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.LiveRegionMode
import astraploy.ui.PracticeAction
import astraploy.ui.PracticeActionWindow
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.*
import astraploy.platform.PracticeBackHandler

/** WXML overlays share the page below the 44dp navigation bar. */
@Composable internal fun PageShade(
    close:()->Unit, opacity:Float=.5f, content:@Composable BoxScope.()->Unit
) {
    PracticeBackHandler(onBack=close)
    Box(Modifier.fillMaxSize().padding(top=44.dp)) {
        Box(Modifier.fillMaxSize().background(Color.Black.copy(alpha=opacity))
            .clickable(interactionSource=remember { MutableInteractionSource() },indication=null,onClick=close))
        content()
    }
}

private val helpCopy = mapOf(
    "isReversedKeyboard" to ("键盘布局" to "正序：数字键盘按1-9顺序排列，符合常规习惯。倒序：数字键盘按9-1倒序排列，适合特定使用场景。"),
    "isPenMode" to ("触控笔模式" to "适合在平板上使用pencil的场景，避免出现二次点击问题。如果使用手指操作请关闭这个开关，否则可能会影响灵敏度。"),
    "isQuickFeedback" to ("快速反馈模式" to "开启快速反馈后，答题结果将以简单形式快速显示，而不是弹出对话框，可以提高答题速度。")
)

@Composable internal fun FillHelpDialog(setting: String, close: () -> Unit) {
    val (title, description) = helpCopy.getValue(setting)
    PracticeActionWindow(title, description, listOf(PracticeAction("知道了", close)), close, dismissOutside = true)
}

@Composable internal fun ChoiceAmountDialog(value:String,error:Boolean,input:(String)->Unit,submit:()->Unit,close:()->Unit) {
    val colors = practiceColors
    val hint = "请输入3-100之间的数字"
    PracticeActionWindow(
        "自定义题量", "", listOf(PracticeAction("取消", close), PracticeAction("确定", submit)),
        close, dismissOutside = true,
    ) {
        BasicTextField(
            value, input,
            Modifier.fillMaxWidth().heightIn(min = 48.dp)
                .background(colors.fill, RoundedCornerShape(8.dp))
                .border(1.dp, if (error) colors.danger else colors.line, RoundedCornerShape(8.dp))
                .semantics { contentDescription = "练习题量，3至100题" },
            textStyle = TextStyle(color = colors.text, textAlign = TextAlign.Start, fontSize = 17.sp),
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
            singleLine = true,
            decorationBox = { edit ->
                Box(Modifier.fillMaxWidth().heightIn(min = 48.dp).padding(horizontal = 12.dp, vertical = 8.dp),
                    contentAlignment = Alignment.CenterStart) {
                    if (value.isEmpty()) AText(hint, 16f, ink = colors.secondary)
                    Box(Modifier.fillMaxWidth(), propagateMinConstraints = true) { edit() }
                }
            },
        )
        if (error) AText(hint, 14f, Modifier.semantics { liveRegion = LiveRegionMode.Polite }, ink = colors.danger)
    }
}

@Composable internal fun ChoiceFormulaSheet(formula: String, close: () -> Unit) {
    val colors = practiceColors
    val offset = remember { Animatable(300f) }
    LaunchedEffect(Unit) {
        offset.animateTo(0f, tween(durationMillis = 50, delayMillis = 50, easing = LinearEasing))
    }
    PracticeBackHandler(onBack = close)
    BoxWithConstraints(Modifier.fillMaxSize().clipToBounds()) {
        Box(Modifier.fillMaxSize().background(colors.scrim).clickable(onClick = close)
            .semantics { contentDescription = "关闭公式" })
        Box(Modifier.align(Alignment.BottomCenter).fillMaxWidth().heightIn(max = maxHeight * .8f)
            .graphicsLayer { translationY = offset.value.dp.toPx() }
            .background(colors.elevated, RoundedCornerShape(topStart = 20.dp, topEnd = 20.dp))
            .analysisOverlaySurface().verticalScroll(rememberScrollState()).padding(16.dp)
            .semantics { paneTitle = "公式" }) {
            Box(Modifier.fillMaxWidth().heightIn(min = 84.dp).background(colors.fill, RoundedCornerShape(8.dp))
                .padding(12.dp), contentAlignment = Alignment.Center) { AnalysisFormula(formula, 18f) }
        }
    }
}

/** The archived modal's absolute image URL resolves outside the bundled /assets/ directory. WebView renders this alt line. */
@Composable internal fun ArchivedImageFallback() {
    Row(Modifier.fillMaxWidth().heightIn(min=23.3.dp),verticalAlignment=Alignment.CenterVertically) {
        Canvas(Modifier.size(15.dp,14.dp)) {
            drawRect(Color(0xffb7c2be),style=androidx.compose.ui.graphics.drawscope.Stroke(1.dp.toPx()))
            drawCircle(Color(0xff8bc0e8),2.dp.toPx(),androidx.compose.ui.geometry.Offset(size.width*.72f,size.height*.27f))
            val ridge=androidx.compose.ui.graphics.Path().apply {moveTo(0f,size.height);lineTo(size.width*.35f,size.height*.4f);lineTo(size.width*.55f,size.height*.72f);lineTo(size.width*.75f,size.height*.51f);lineTo(size.width,size.height);close()}
            drawPath(ridge,Color(0xff8fbb84))
        }
        AText("待分享图片",16f,ink=practiceColors.text)
    }
}
