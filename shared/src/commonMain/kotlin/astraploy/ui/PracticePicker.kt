package astraploy.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.*

@Composable
internal fun PracticePicker(
    options: List<String>, selected: Int, dismiss: () -> Unit, choose: (Int) -> Unit,
) {
    ChoicePanel("请选择", options, selected, dismiss, choose = choose)
}

@Composable
internal fun ChoicePanel(
    title: String, options: List<String>, selected: Int, dismiss: () -> Unit,
    reselect: () -> Unit = dismiss, choose: (Int) -> Unit,
) {
    PracticeModal(title, dismiss, dismissOutside = true, bottom = true) { initialFocus ->
        val colors = practiceColors
        val choices = rememberLazyListState(initialFirstVisibleItemIndex = selected.coerceIn(0, options.lastIndex.coerceAtLeast(0)))
        var handled by remember { mutableStateOf(false) }
        Column(Modifier.fillMaxWidth()) {
            Row(
                Modifier.fillMaxWidth().padding(start = 20.dp, end = 4.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(title, Modifier.weight(1f).padding(vertical = 12.dp).semantics { heading() },
                    color = colors.text, fontWeight = FontWeight.SemiBold, fontSize = 17.sp, lineHeight = 24.sp)
                Box(
                    Modifier.size(48.dp).focusRequester(initialFocus)
                        .clickable(role = Role.Button, onClick = dismiss)
                        .semantics { contentDescription = "取消" },
                    contentAlignment = Alignment.Center,
                ) {
                    Canvas(Modifier.size(16.dp)) {
                        val inset = 2.dp.toPx()
                        drawLine(colors.secondary, Offset(inset,inset), Offset(size.width-inset,size.height-inset), 2.dp.toPx(), StrokeCap.Round)
                        drawLine(colors.secondary, Offset(size.width-inset,inset), Offset(inset,size.height-inset), 2.dp.toPx(), StrokeCap.Round)
                    }
                }
            }
            HorizontalDivider(color = colors.line, thickness = Dp.Hairline)
            LazyColumn(
                Modifier.fillMaxWidth().weight(1f, fill = false).selectableGroup(),
                state = choices, contentPadding = PaddingValues(bottom = 8.dp),
            ) {
                itemsIndexed(options) { index, label ->
                    val isSelected = index == selected
                    Row(
                        Modifier.fillMaxWidth().heightIn(min = 52.dp)
                            .selectable(selected = isSelected, role = Role.RadioButton) {
                                if (!handled) {
                                    handled = true
                                    if (isSelected) reselect() else choose(index)
                                }
                            }.padding(start = 20.dp, end = 20.dp, top = 12.dp, bottom = 12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(label, Modifier.weight(1f), color = colors.text,
                            fontWeight = if (isSelected) FontWeight.Medium else FontWeight.Normal,
                            fontSize = 16.sp, lineHeight = 23.sp)
                        if (isSelected) {
                            Spacer(Modifier.width(12.dp))
                            Canvas(Modifier.size(20.dp)) {
                                drawLine(colors.actionText, Offset(size.width*.16f,size.height*.50f),
                                    Offset(size.width*.39f,size.height*.74f), 2.2.dp.toPx(), StrokeCap.Round)
                                drawLine(colors.actionText, Offset(size.width*.39f,size.height*.74f),
                                    Offset(size.width*.86f,size.height*.23f), 2.2.dp.toPx(), StrokeCap.Round)
                            }
                        }
                    }
                    if (index < options.lastIndex) HorizontalDivider(
                        Modifier.padding(start = 20.dp), color = colors.line, thickness = Dp.Hairline,
                    )
                }
            }
        }
    }
}
