package astraploy.reasoning

import astraploy.ui.practiceColors

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.LineHeightStyle
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

internal val LocalReasoningWidth = staticCompositionLocalOf { 375.dp }
internal val Number.rpx: Dp
    @Composable get() = LocalReasoningWidth.current * (toFloat() / 750f)
@Composable
internal fun RText(
    text: String,
    size: Number,
    modifier: Modifier = Modifier,
    color: Color = practiceColors.text,
    weight: FontWeight = FontWeight.Normal,
    align: TextAlign = TextAlign.Start,
    line: Float = 1.6f,
) {
    val font = size.rpx.value
    Text(
        text,
        modifier,
        color = color,
        textAlign = align,
        style =
            TextStyle(
                fontSize = font.sp,
                fontWeight = weight,
                lineHeight = (font * line).sp,
                lineHeightStyle =
                    LineHeightStyle(LineHeightStyle.Alignment.Center, LineHeightStyle.Trim.None),
            ),
    )
}

@Composable internal fun Gap(size: Number) = Spacer(Modifier.height(size.rpx))

@Composable
internal fun Modifier.panel(radius: Int, fill: Color = practiceColors.surface, shadowSize: Int = 0): Modifier {
    val shape = RoundedCornerShape(radius.rpx)
    return (if (shadowSize > 0)
            shadow(
                shadowSize.rpx,
                shape,
                ambientColor = Color.Black,
                spotColor = Color.Black,
            )
        else this)
        .background(fill, shape)
}

@Composable
internal fun ReasonButton(
    label: String,
    size: Int,
    modifier: Modifier = Modifier,
    fg: Color = practiceColors.text,
    enabled: Boolean = true,
    action: () -> Unit,
) {
    Box(
        modifier.clickable(enabled = enabled, role = androidx.compose.ui.semantics.Role.Button, onClick = action),
        contentAlignment = Alignment.Center,
    ) {
        RText(label, size, color = fg, weight = FontWeight.Bold, line = 1.4f)
    }
}
