package astraploy.focus

import androidx.compose.foundation.background
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.selection.toggleable
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import astraploy.ui.practiceColors
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import astraploy.platform.*
import kotlinx.serialization.json.*
import kotlin.time.Instant

@Composable
internal fun TodoScreen(storage: PracticeStore) {
    fun array(key: String) = runCatching { Json.parseToJsonElement(storage.get(key) ?: "[]").jsonArray }.getOrNull().orEmpty()
    var items by remember { mutableStateOf(array("todo_list").filterIsInstance<JsonObject>()) }
    val logs = remember { array("todo_logs").toMutableList() }
    fun done(item: JsonObject) = item["completed"]?.jsonPrimitive?.booleanOrNull == true
    fun named(item: JsonObject) = item["name"]?.jsonPrimitive?.content.orEmpty()
    fun changed(item: JsonObject, complete: Boolean) = JsonObject(item + ("completed" to JsonPrimitive(complete)))
    var text by remember { mutableStateOf("") }
    var left by remember { mutableIntStateOf(items.count { !done(it) }) }
    var all by remember { mutableStateOf(false) }
    fun save(action: String, name: String) {
        logs += buildJsonObject { put("timestamp", Instant.fromEpochMilliseconds(nowMillis()).toString()); put("action",action); put("name",name) }
        while (logs.size > 100) logs.removeAt(0)
        storage.put("todo_list", JsonArray(items).toString())
        storage.put("todo_logs", JsonArray(logs).toString())
    }
    val colors = practiceColors
    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        OutlinedTextField(text,{text=it},Modifier.weight(1f),singleLine=true,placeholder={Text("添加任务")},shape=RoundedCornerShape(8.dp))
        if (text.isNotEmpty()) TextButton(onClick={
            if (text.isNotBlank()) {
                items = items + buildJsonObject { put("name",text);put("completed",false) }
                left++; save("Add",text); text = ""
            }
        }) { Text("添加") }
    }
    if (items.isEmpty()) Box(Modifier.fillMaxWidth().background(colors.surface, RoundedCornerShape(12.dp)).padding(24.dp), contentAlignment = Alignment.Center) {
        Text("今天的任务都完成了！", color = colors.secondary, style = MaterialTheme.typography.bodyMedium)
    } else {
        Row(verticalAlignment=Alignment.CenterVertically) {
            TextButton(onClick={
                items = items.map { changed(it,!all) }
                left = if (all) 0 else items.count { !done(it) }
                save(if (all) "Restart" else "Finish","All Todos")
                all = !all; storage.notifyFocus(true,false)
            }) { Text("全选") }
            if (left != 0) Text("剩 ${left} 个任务待完成", Modifier.weight(1f), color = colors.secondary, style = MaterialTheme.typography.bodySmall)
            if (items.size > left) TextButton(onClick={
                items = items.filterNot(::done); save("Clear","Completed todo"); storage.notifyFocus(true,false)
            }) { Text("清除已完成") }
        }
        items.forEachIndexed { i,item ->
            fun toggle() {
                val complete = !done(item)
                items = items.toMutableList().apply { set(i,changed(item,complete)) }
                left += if (complete) -1 else 1; save(if (complete) "Finish" else "Restart",named(item))
            }
            Row(Modifier.fillMaxWidth().background(colors.surface, RoundedCornerShape(10.dp)).padding(horizontal = 8.dp),
                verticalAlignment=Alignment.CenterVertically) {
                Row(Modifier.weight(1f).toggleable(done(item), role = Role.Checkbox) { toggle() }
                    .heightIn(min = 52.dp).padding(horizontal = 8.dp), verticalAlignment=Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Checkbox(done(item), onCheckedChange = null)
                    Text(named(item), color = if (done(item)) colors.muted else colors.text,
                        style = MaterialTheme.typography.bodyLarge,
                        textDecoration = if (done(item)) TextDecoration.LineThrough else TextDecoration.None)
                }
                TextButton(onClick={
                    items = items.toMutableList().apply { removeAt(i) }
                    if (!done(item)) left--; save("Remove",named(item))
                }) { Text("删除", color = colors.danger) }
            }
        }
    }
}
