package astraploy.analysis

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.focusProperties
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.input.key.*
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextRange
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.TextFieldValue
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import astraploy.ui.practiceColors

private val worksheetDecimal = Regex("-?[0-9]*(?:\\.[0-9]*)?")

/** All edits write into the worksheet's observed values. Only the active text selection lives here. */
@Stable
internal class WorksheetEditor(private val values: MutableList<String>, private val clearFocus: () -> Unit) {
    var activeIndex by mutableStateOf<Int?>(null)
        private set
    private var selection by mutableStateOf(TextRange.Zero)

    fun focus(index: Int, focused: Boolean) {
        if (focused && activeIndex != index) {
            selection = TextRange(values[index].length)
            activeIndex = index
        } else if (!focused && activeIndex == index) {
            activeIndex = null
        }
    }

    fun fieldValue(index: Int, value: String): TextFieldValue =
        TextFieldValue(value, if (activeIndex == index) selection else TextRange(value.length))

    fun update(index: Int, next: TextFieldValue) {
        if (!worksheetDecimal.matches(next.text)) return
        if (values[index] != next.text) values[index] = next.text
        if (activeIndex == index) selection = next.selection
    }

    fun done() {
        if (activeIndex != null) {
            activeIndex = null
            clearFocus()
        }
    }

    fun press(key: String) {
        val index = activeIndex ?: return
        if (key == "完成") { done(); return }
        val current = fieldValue(index, values[index])
        val text = current.text
        val range = current.selection
        val start = range.min
        val end = range.max
        val next = when (key) {
            "清空" -> TextFieldValue("")
            "±" -> {
                val negative = text.startsWith('-')
                val delta = if (negative) -1 else 1
                TextFieldValue(if (negative) text.drop(1) else "-$text",
                    TextRange((range.start + delta).coerceAtLeast(0), (range.end + delta).coerceAtLeast(0)))
            }
            "退格" -> {
                val cut = if (range.collapsed) (start - 1).coerceAtLeast(0) else start
                TextFieldValue(text.removeRange(cut, end), TextRange(cut))
            }
            else -> TextFieldValue(text.replaceRange(start, end, key), TextRange(start + key.length))
        }
        update(index, next)
    }
}

@Composable
internal fun WorksheetInputField(
    index: Int, label: String, value: String, hint: String, editor: WorksheetEditor,
    modifier: Modifier = Modifier, unit: String = "", enabled: Boolean = true, checking: Boolean = false,
    compact: Boolean = true,
) {
    val colors = practiceColors
    val active = enabled && editor.activeIndex == index
    val shape = RoundedCornerShape(6.dp)
    BasicTextField(
        value = editor.fieldValue(index, value), onValueChange = { editor.update(index, it) },
        modifier = modifier.fillMaxWidth().heightIn(min = if (compact) 30.dp else 36.dp)
            .onFocusChanged { editor.focus(index, it.isFocused) }
            .onPreviewKeyEvent { event ->
                if (event.key == Key.Enter || event.key == Key.NumPadEnter) {
                    if (event.type == KeyEventType.KeyUp) editor.done()
                    true
                } else false
            }
            .semantics { contentDescription = label + "输入框" },
        enabled = enabled, singleLine = true, cursorBrush = SolidColor(colors.actionText),
        textStyle = TextStyle(color = colors.text, fontSize = 15.sp, lineHeight = 19.sp, fontWeight = FontWeight.Medium),
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal, imeAction = ImeAction.Done,
            showKeyboardOnFocus = false),
        keyboardActions = KeyboardActions(onDone = { editor.done() }),
        decorationBox = { inner ->
            Row(Modifier.fillMaxWidth().heightIn(min = if (compact) 30.dp else 36.dp)
                .background(if (active || checking) colors.actionSoft else colors.fill, shape)
                .border(if (active) 1.3.dp else .7.dp,
                    if (active || checking) colors.actionText else colors.line, shape)
                .padding(horizontal = 7.dp), verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(3.dp)) {
                Box(Modifier.weight(1f), contentAlignment = Alignment.CenterStart) {
                    if (value.isEmpty()) Text(hint, color = colors.secondary, fontSize = 12.sp,
                        maxLines = 1, overflow = TextOverflow.Ellipsis)
                    inner()
                }
                if (unit.isNotEmpty()) Text(unit, color = colors.secondary, fontSize = 12.sp, maxLines = 1)
            }
        },
    )
}

private val worksheetKeys = listOf(
    listOf("7", "8", "9", "退格"), listOf("4", "5", "6", "清空"),
    listOf("1", "2", "3", "±"), listOf("0", ".", "完成"),
)

@Composable
internal fun WorksheetNumberPad(editor: WorksheetEditor, modifier: Modifier = Modifier) {
    if (editor.activeIndex == null) return
    val colors = practiceColors
    val shape = RoundedCornerShape(7.dp)
    Column(modifier.fillMaxWidth().background(colors.surface).padding(horizontal = 8.dp, vertical = 4.dp),
        verticalArrangement = Arrangement.spacedBy(3.dp)) {
        for (row in worksheetKeys) Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            for (key in row) {
                val done = key == "完成"
                Box(Modifier.weight(if (done) 2f else 1f).height(42.dp)
                    .background(if (done) colors.actionSoft else colors.fill, shape)
                    .focusProperties { canFocus = false }
                    .clickable(role = Role.Button) { editor.press(key) },
                    contentAlignment = Alignment.Center) {
                    Text(key, color = if (done) colors.actionText else colors.text,
                        fontSize = if (key.length > 1) 15.sp else 18.sp, maxLines = 1)
                }
            }
        }
    }
}
