package astraploy.focus

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import astraploy.ui.PracticeModal
import astraploy.ui.practiceColors
import kotlin.math.roundToInt

@Composable
internal fun FocusMixerPanel(
    mix: FocusMix,
    update: ((FocusMix) -> FocusMix) -> Unit,
    close: () -> Unit,
) {
    val colors = practiceColors
    PracticeModal("白噪声", close, dismissOutside = true, bottom = true) { initialFocus ->
        Column(Modifier.fillMaxWidth()) {
            Row(Modifier.fillMaxWidth().padding(start = 20.dp, end = 8.dp),
                verticalAlignment = Alignment.CenterVertically) {
                Text("白噪声", Modifier.weight(1f).semantics { heading() },
                    style = MaterialTheme.typography.titleMedium, color = colors.text)
                TextButton(onClick = close, modifier = Modifier.focusRequester(initialFocus)) {
                    Text("完成", color = colors.actionText)
                }
            }
            HorizontalDivider(color = colors.line)
            Column(Modifier.weight(1f, fill = false).verticalScroll(rememberScrollState())
                .padding(horizontal = 16.dp, vertical = 8.dp)) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    MixerMode("静音", !mix.random && mix.levels.isEmpty(), Modifier.weight(1f)) {
                        update { it.silence() }
                    }
                    MixerMode("随机", mix.random, Modifier.weight(1f)) { update { it.randomize() } }
                }
                Spacer(Modifier.height(8.dp))
                BoxWithConstraints(Modifier.fillMaxWidth()) {
                    val stack = maxWidth.value / LocalDensity.current.fontScale < 280f
                    Column {
                        for (track in FocusSound.tracks) {
                            val level = mix.levels[track]
                            val toggle = { update { it.toggle(track) } }
                            val volume = { gain: Float -> update { it.withVolume(track, gain) } }
                            if (stack) {
                                MixerTrackToggle(track, level != null, Modifier.fillMaxWidth(), toggle)
                                MixerVolume(track, level, Modifier.fillMaxWidth(), volume)
                            } else Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                                MixerTrackToggle(track, level != null, Modifier.widthIn(min = 80.dp), toggle)
                                MixerVolume(track, level, Modifier.weight(1f), volume)
                            }
                            if (track != FocusSound.tracks.last()) HorizontalDivider(color = colors.line)
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun MixerMode(label: String, selected: Boolean, modifier: Modifier, select: () -> Unit) {
    val colors = practiceColors
    val shape = RoundedCornerShape(8.dp)
    Surface(modifier = modifier.clip(shape).selectable(selected, role = Role.Button, onClick = select),
        shape = shape, color = if (selected) colors.actionSoft else colors.fill) {
        Box(Modifier.heightIn(min = 48.dp).padding(horizontal = 8.dp), contentAlignment = Alignment.Center) {
            Text(label, style = MaterialTheme.typography.labelLarge,
                color = if (selected) colors.actionText else colors.secondary)
        }
    }
}

@Composable
private fun MixerTrackToggle(track: FocusSound, selected: Boolean, modifier: Modifier, toggle: () -> Unit) {
    val colors = practiceColors
    Row(modifier.heightIn(min = 48.dp).toggleable(value = selected, role = Role.Checkbox) { toggle() },
        verticalAlignment = Alignment.CenterVertically) {
        Checkbox(checked = selected, onCheckedChange = null,
            colors = CheckboxDefaults.colors(checkedColor = colors.actionText, uncheckedColor = colors.muted,
                checkmarkColor = colors.elevated))
        Spacer(Modifier.width(8.dp))
        Text(track.label, color = colors.text, style = MaterialTheme.typography.bodyMedium)
    }
}

@Composable
private fun MixerVolume(track: FocusSound, level: Float?, modifier: Modifier, change: (Float) -> Unit) {
    val colors = practiceColors
    val percent = level?.let { "${(it * 100).roundToInt()}%" }
    Row(modifier, verticalAlignment = Alignment.CenterVertically) {
        Slider(value = level ?: 0f, onValueChange = change, enabled = level != null,
            modifier = Modifier.weight(1f).semantics {
                contentDescription = "${track.label}音量"
                stateDescription = percent ?: "未选中"
            }, colors = SliderDefaults.colors(thumbColor = colors.actionText, activeTrackColor = colors.actionText))
        Box(Modifier.widthIn(min = 44.dp).padding(start = 4.dp), contentAlignment = Alignment.CenterEnd) {
            Text(percent.orEmpty(), color = colors.secondary, style = MaterialTheme.typography.bodySmall)
        }
    }
}
