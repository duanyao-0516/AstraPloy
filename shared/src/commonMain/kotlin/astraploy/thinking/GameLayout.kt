package astraploy.thinking

import astraploy.ui.practiceColors

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.*

internal val ScreenWidth = staticCompositionLocalOf { 375.dp }
internal val Int.r: Dp
    @Composable get() = ScreenWidth.current * (this / 750f)
internal val smallGame: Boolean
    @Composable get() = ScreenWidth.current <= 375.dp
internal val largeGame: Boolean
    @Composable get() = ScreenWidth.current >= 1024.dp

internal fun gameTime(seconds: Int) =
    if (seconds <= 60) "${seconds}秒" else "${seconds / 60}分${seconds % 60}秒"

@Composable
internal fun GameText(
    value: String,
    size: Int = 32,
    color: Color = practiceColors.text,
    weight: FontWeight = FontWeight.Normal,
    modifier: Modifier = Modifier,
    align: TextAlign = TextAlign.Center,
) {
    val font = size.r.value
    Text(
        value,
        modifier,
        style =
            TextStyle(
                color = color,
                fontSize = font.sp,
                lineHeight = (font * 1.6f).sp,
                textAlign = align,
                fontWeight = weight,
            ),
    )
}

@Composable
internal fun GameTile(
    label: String,
    modifier: Modifier,
    fill: Color,
    ink: Color = practiceColors.onAction,
    font: Int = 30,
    radius: Int = 12,
    elevation: Int = 0,
    weight: FontWeight = FontWeight.Normal,
    click: () -> Unit,
) {
    val shape = RoundedCornerShape(radius.r)
    Box(
        modifier.shadow(elevation.r, shape).clip(shape).background(fill).clickable(role = androidx.compose.ui.semantics.Role.Button, onClick = click),
        contentAlignment = Alignment.Center,
    ) {
        GameText(label, font, ink, weight)
    }
}

internal class GameFeedback {
    var message by mutableStateOf("")
        private set

    var generation by mutableIntStateOf(0)
        private set

    fun show(value: String) {
        message = value
        generation++
    }

    fun dismiss() {
        message = ""
    }
}

@Composable
internal fun GameToast(feedback: GameFeedback) {
    if (feedback.message.isEmpty()) return
    LaunchedEffect(feedback.generation) {
        kotlinx.coroutines.delay(2000)
        feedback.dismiss()
    }
    astraploy.ui.PracticeToast(feedback.message)
}
