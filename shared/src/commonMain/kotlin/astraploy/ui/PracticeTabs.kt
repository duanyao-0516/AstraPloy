package astraploy.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import astraploy.resources.Res
import astraploy.resources.tab_edit_default
import astraploy.resources.tab_edit_selected
import astraploy.resources.tab_user_default
import astraploy.resources.tab_user_selected
import org.jetbrains.compose.resources.DrawableResource
import org.jetbrains.compose.resources.painterResource

@Composable
internal fun PracticeTabs(focus: Boolean, onPractice: () -> Unit, onFocus: () -> Unit) {
    val colors = practiceColors
    Box(Modifier.fillMaxWidth().background(colors.surface)) {
        Row(Modifier.fillMaxWidth().selectableGroup()) {
            PracticeTab("练习", !focus, if (focus) Res.drawable.tab_edit_default else Res.drawable.tab_edit_selected, onPractice)
            PracticeTab("专注", focus, if (focus) Res.drawable.tab_user_selected else Res.drawable.tab_user_default, onFocus)
        }
        HorizontalDivider(thickness = 0.5.dp, color = colors.line)
    }
}

@Composable
private fun RowScope.PracticeTab(label: String, selected: Boolean, icon: DrawableResource, onSelect: () -> Unit) {
    val ink = if (selected) practiceColors.actionText else practiceColors.muted
    Column(
        Modifier.weight(1f).heightIn(min = 50.dp).selectable(selected = selected, role = Role.Tab, onClick = onSelect)
            .padding(vertical = 4.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Icon(painterResource(icon), contentDescription = null, modifier = Modifier.size(22.dp), tint = ink)
        Text(label, style = MaterialTheme.typography.labelSmall, color = ink, maxLines = 1)
    }
}
