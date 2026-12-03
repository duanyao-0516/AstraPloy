package astraploy.ui

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

@Immutable
internal data class PracticeColors(
    val canvas: Color,
    val surface: Color,
    val elevated: Color,
    val fill: Color,
    val line: Color,
    val text: Color,
    val secondary: Color,
    val muted: Color,
    val action: Color,
    val actionText: Color,
    val onAction: Color,
    val actionSoft: Color,
    val success: Color,
    val danger: Color,
    val warning: Color,
    val scrim: Color,
    val toast: Color,
    val onToast: Color,
)

// The shared action fill follows Douyin Primary. Separate readable inks are used for small text.
private object ActionColors {
    val fill = Color(0xFFFE2C55)
    val content = Color(0xFF161823)
    val lightText = Color(0xFFB51439)
    val darkText = Color(0xFFFF8DA5)
    val lightContainer = Color(0xFFFFEAEE)
    val darkContainer = Color(0xFF45242F)
}

private val lightColors = PracticeColors(
    canvas = Color(0xFFF6F6F7),
    surface = Color.White,
    elevated = Color.White,
    fill = Color(0xFFF1F1F3),
    line = Color(0xFFE2E2E5),
    text = Color(0xFF161823),
    secondary = Color(0xFF4F505A),
    muted = Color(0xFF63636E),
    action = ActionColors.fill,
    actionText = ActionColors.lightText,
    onAction = ActionColors.content,
    actionSoft = ActionColors.lightContainer,
    success = Color(0xFF146B46),
    danger = Color(0xFFB02425),
    warning = Color(0xFF86520F),
    scrim = Color(0x7A000000),
    toast = Color(0xFF292A32),
    onToast = Color.White,
)

private val minimalColors = lightColors.copy(canvas = Color.White, fill = Color(0xFFF5F5F6))
private val nightColors = PracticeColors(
    canvas = Color(0xFF161823),
    surface = Color(0xFF1F2029),
    elevated = Color(0xFF292A34),
    fill = Color(0xFF32343D),
    line = Color(0xFF42444F),
    text = Color(0xFFEDEDF0),
    secondary = Color(0xFFCCCCD2),
    muted = Color(0xFFB0B0B6),
    action = ActionColors.fill,
    actionText = ActionColors.darkText,
    onAction = ActionColors.content,
    actionSoft = ActionColors.darkContainer,
    success = Color(0xFF76D89E),
    danger = Color(0xFFFF9A97),
    warning = Color(0xFFE9B962),
    scrim = Color(0x99000000),
    toast = Color(0xFF393B44),
    onToast = Color.White,
)

private val LocalPracticeColors = staticCompositionLocalOf { lightColors }
internal val practiceColors: PracticeColors
    @Composable get() = LocalPracticeColors.current

private fun type(size: Int, line: Int, weight: FontWeight = FontWeight.Normal) =
    TextStyle(fontSize = size.sp, lineHeight = line.sp, fontWeight = weight)

private val practiceTypography = Typography(
    displayLarge = type(40, 56, FontWeight.Bold),
    displayMedium = type(32, 44, FontWeight.Bold),
    displaySmall = type(28, 38, FontWeight.Bold),
    headlineLarge = type(24, 34, FontWeight.Bold),
    headlineMedium = type(20, 28, FontWeight.SemiBold),
    headlineSmall = type(17, 24, FontWeight.SemiBold),
    titleLarge = type(20, 28, FontWeight.SemiBold),
    titleMedium = type(17, 24, FontWeight.SemiBold),
    titleSmall = type(15, 21, FontWeight.Medium),
    bodyLarge = type(17, 24),
    bodyMedium = type(15, 21),
    bodySmall = type(13, 18),
    labelLarge = type(15, 21, FontWeight.Medium),
    labelMedium = type(13, 18, FontWeight.Medium),
    labelSmall = type(11, 15, FontWeight.Medium),
)

private fun PracticeColors.materialScheme(isNight: Boolean) =
    (if (isNight) darkColorScheme() else lightColorScheme()).copy(
        // Material uses primary for both TextButton ink and filled controls.
        primary = actionText, onPrimary = if (isNight) Color(0xFF161823) else Color.White,
        primaryContainer = actionSoft, onPrimaryContainer = actionText,
        secondary = secondary, onSecondary = surface, secondaryContainer = fill, onSecondaryContainer = text,
        tertiary = actionText, onTertiary = if (isNight) Color(0xFF161823) else Color.White,
        tertiaryContainer = actionSoft, onTertiaryContainer = actionText,
        background = canvas, onBackground = text, surface = surface, onSurface = text,
        surfaceVariant = fill, onSurfaceVariant = secondary, surfaceTint = actionText,
        surfaceBright = elevated, surfaceDim = canvas, surfaceContainerLowest = surface,
        surfaceContainerLow = surface, surfaceContainer = elevated,
        surfaceContainerHigh = fill, surfaceContainerHighest = fill,
        inverseSurface = if (isNight) lightColors.surface else nightColors.surface,
        inverseOnSurface = if (isNight) lightColors.text else nightColors.text,
        inversePrimary = if (isNight) lightColors.actionText else nightColors.actionText,
        error = danger, onError = if (isNight) Color(0xFF161823) else Color.White,
        errorContainer = if (isNight) Color(0xFF46282A) else Color(0xFFFFEBEA),
        onErrorContainer = danger, outline = muted, outlineVariant = line, scrim = Color.Black,
    )

private val lightScheme = lightColors.materialScheme(false)
private val minimalScheme = minimalColors.materialScheme(false)
private val nightScheme = nightColors.materialScheme(true)

@Composable
internal fun PracticeTheme(style: String, content: @Composable () -> Unit) {
    val colors = when (style) {
        "minimal" -> minimalColors
        "night" -> nightColors
        else -> lightColors
    }
    val scheme = when (style) {
        "minimal" -> minimalScheme
        "night" -> nightScheme
        else -> lightScheme
    }
    CompositionLocalProvider(LocalPracticeColors provides colors) {
        MaterialTheme(colorScheme = scheme, typography = practiceTypography, content = content)
    }
}
