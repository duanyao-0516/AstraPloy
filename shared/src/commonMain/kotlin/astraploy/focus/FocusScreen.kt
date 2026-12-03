package astraploy.focus

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.EnterTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.background
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.selection.toggleable
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.Alignment
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import astraploy.platform.*
import astraploy.ui.*
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.serialization.json.*
import kotlin.math.floor
import kotlin.math.roundToInt

private fun padded(n: Int) = n.toString().padStart(2, '0')
private fun focusTime(seconds: Int): String {
    val hours = seconds / 3600 % 24
    return (if (hours == 0) "" else padded(hours) + ":") + padded(seconds / 60 % 60) + ":" + padded(seconds % 60)
}

@Composable
internal fun FocusScreen(home: () -> Unit, storage: PracticeStore, route: String? = null) {
    var page by rememberSaveable { mutableStateOf(when (route?.substringBefore('?')?.trimStart('/')) {
        "pages/tomato/logs/logs" -> "任务记录"; "pages/tomato/setting/setmore/setmore" -> "设置"
        "pages/tomato/todos/todos" -> "待办清单"; else -> "专注"
    }) }
    var work by remember { mutableIntStateOf(storage.get("workTime")?.trim('"')?.toIntOrNull() ?: 30) }
    var rest by remember { mutableIntStateOf(storage.get("restTime")?.trim('"')?.toIntOrNull() ?: 5) }
    var vibrate by remember { mutableStateOf(storage.get("vibison") == "true") }
    var sound by remember { mutableStateOf(storage.get("soundison") == "true") }
    var keepOn by remember { mutableStateOf(storage.get("keepSCon") == "true") }
    var running by rememberSaveable { mutableStateOf(false) }
    var completed by rememberSaveable { mutableStateOf(false) }
    var type by rememberSaveable { mutableStateOf("work") }
    var pageWork by rememberSaveable { mutableIntStateOf(work) }
    var pageRest by rememberSaveable { mutableIntStateOf(rest) }
    var activeDuration by rememberSaveable { mutableLongStateOf(0L) }
    var end by rememberSaveable { mutableLongStateOf(0L) }
    var task by rememberSaveable { mutableStateOf("") }
    var activeName by rememberSaveable { mutableStateOf("") }
    var remaining by rememberSaveable { mutableStateOf(padded(work) + ":00") }
    var entries by remember { mutableStateOf(runCatching { Json.parseToJsonElement(storage.get("logs") ?: "[]").jsonArray }.getOrDefault(JsonArray(emptyList()))) }
    var progress by remember { mutableFloatStateOf(1f) }
    val music by storage.focusMix.collectAsState()
    var sounds by remember { mutableStateOf(false) }
    val back = { if (page == "专注") home() else page = "专注" }
    PracticeBackHandler(true, back)
    DisposableEffect(keepOn) {
        storage.keepScreenOn(keepOn)
        onDispose { storage.keepScreenOn(false) }
    }
    // v93 reads the settings on returning to the clock only while idle.
    LaunchedEffect(page) {
        if (page == "专注" && !running) {
            pageWork = work; pageRest = rest; remaining = padded(pageWork) + ":00"
        }
    }
    LaunchedEffect(running, end) {
        while (running && !completed) {
            delay(1000)
            val seconds = floor((end-nowMillis())/1000.0 + .5).toInt()
            if (seconds > 0) {
                remaining = focusTime(seconds)
                progress = ((end-nowMillis()).toFloat()/activeDuration.coerceAtLeast(1)).coerceIn(0f,1f)
            }
            if (seconds == 0) { completed = true; progress = 1f; storage.notifyFocus(vibrate, true) }
        }
    }

    fun toggle(nextType: String) {
        val now = nowMillis()
        val minutes = if (nextType == "work") pageWork else pageRest
        val duration = minutes * 60000L
        activeName = task.ifEmpty { if (nextType == "work") "学习" else "休息" }
        if (running) storage.notifyFocus(vibrate, false)
        progress = 1f
        running = !running
        completed = false
        type = nextType
        activeDuration = duration
        end = now + duration
        remaining = padded(minutes) + ":00"
        val date = localDateTime(now).split('-', ' ', ':').map(String::toInt)
        val record = buildJsonObject {
            put("name", activeName); put("startTime", now); put("keepTime", duration); put("endTime", end)
            put("startTimeShow", "${date[0]}年 ${padded(date[1])}月${padded(date[2])}日    ${padded(date[3])}:${padded(date[4])}:${padded(date[5])}")
            put("action", if (running) "开始" else "结束"); put("type", type)
        }
        entries = JsonArray((listOf(record) + entries).take(200))
        storage.put("logs", entries.toString())
    }

    Column(Modifier.fillMaxSize()) {
      if (page == "专注") {
        FocusClock(music.label,running,completed,type,activeName,remaining,progress,task,
            {task=it},{sounds=true},{page=it},::toggle,Modifier.weight(1f))
        PracticeTabs(true,home,{})
      } else if (page == "任务记录") {
          LaunchedEffect(entries) { storage.put("lognum", entries.size.toString()) }
          FocusHistory(entries, back) {
              entries = JsonArray(emptyList())
              storage.put("logs","[]")
              storage.vibrateBriefly()
          }
      } else BoxWithConstraints(Modifier.weight(1f)) {
        var vibrationTip by remember(page) { mutableStateOf(false) }
        val tipScope = rememberCoroutineScope()
        PracticePage(page, back) {
        when (page) {
            "待办清单" -> TodoScreen(storage)
            "设置" -> {
                val colors = practiceColors
                Text("时长设置（分钟）", color = colors.text, style = MaterialTheme.typography.titleMedium)
                Column(Modifier.fillMaxWidth().background(colors.surface, RoundedCornerShape(12.dp)).padding(16.dp)) {
                    Text("学习时长　$work 分钟", color = colors.text, style = MaterialTheme.typography.bodyLarge)
                    Slider(work.toFloat(), { work = it.roundToInt(); storage.put("workTime", work.toString())
                        if (!running) remaining = padded(work) + ":00" }, valueRange = 1f..60f, steps = 58)
                    Text("休息时长　$rest 分钟", color = colors.text, style = MaterialTheme.typography.bodyLarge)
                    Slider(rest.toFloat(), { rest = it.roundToInt(); storage.put("restTime", rest.toString()) },
                        valueRange = 1f..30f, steps = 28)
                }
                Column(Modifier.fillMaxWidth().background(colors.surface, RoundedCornerShape(12.dp))) {
                    listOf("振动" to vibrate, "音效" to sound, "屏幕常亮" to keepOn).forEachIndexed { i, (label, value) ->
                        if (i > 0) HorizontalDivider(Modifier.padding(horizontal = 16.dp), color = colors.line)
                        Row(Modifier.fillMaxWidth().toggleable(value, role = Role.Switch) { checked ->
                            when (i) {
                                0 -> {
                                    vibrate = checked
                                    storage.put("vibison", checked.toString())
                                    if (checked) {
                                        vibrationTip = true
                                        tipScope.launch { delay(1200); vibrationTip = false }
                                    }
                                }
                                1 -> { sound = checked; storage.put("soundison", checked.toString()) }
                                2 -> { keepOn = checked; storage.put("keepSCon", checked.toString()) }
                            }
                        }.heightIn(min = 56.dp).padding(horizontal = 16.dp, vertical = 4.dp),
                            verticalAlignment = Alignment.CenterVertically) {
                            Text(label, Modifier.weight(1f), color = colors.text, style = MaterialTheme.typography.bodyLarge)
                            Switch(value, onCheckedChange = null)
                        }
                    }
                }
            }
        }
        }
        VibrationTip(vibrationTip, Modifier.padding(start = 8.dp, end = 8.dp, top = 52.dp + maxWidth * (80f / 750f)))
      }
    }
    if (sounds) FocusMixerPanel(music,
        update = { change -> storage.setFocusMix(change(storage.focusMix.value)) },
        close = { sounds = false })
}

@Composable
private fun VibrationTip(visible: Boolean, modifier: Modifier) {
    AnimatedVisibility(visible, modifier, enter = EnterTransition.None, exit = fadeOut(animationSpec = tween(300))) {
        Text("专注计时完成后，将会振动提醒", Modifier.fillMaxWidth()
            .background(Color(0xff07c160), RoundedCornerShape(8.dp)).padding(10.dp)
            .semantics { liveRegion = LiveRegionMode.Polite }, color = Color.White, fontSize = 14.sp,
            textAlign = TextAlign.Center)
    }
}
