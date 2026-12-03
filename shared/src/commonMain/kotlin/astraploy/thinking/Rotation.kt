package astraploy.thinking

import astraploy.ui.practiceColors

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.Alignment
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.sp
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.dp
import astraploy.platform.PracticeStore
import astraploy.ui.PracticeToast
import astraploy.platform.nowMillis
import kotlinx.coroutines.delay
import kotlinx.serialization.json.*
import kotlin.random.Random

internal data class Tile(val cells: List<Boolean>, val angle: Int = 0, val side: Int = 3, val pair: Int = -1) {
    fun display(): List<Boolean> {
        var grid = cells
        repeat((angle % 360) / 90) { grid = List(side * side) { i -> grid[(side - 1 - i % side) * side + i / side] } }
        return grid
    }
}
internal data class RotationRound(val source: List<Tile>, val options: List<Tile>, val answers: Set<Int>)

internal class RotationGenerator(private val random: () -> Double = { Random.nextDouble() }) {
    private fun choice(limit: Int) = (random() * limit).toInt()
    private fun <T> shuffle(items: MutableList<T>) {
        for (i in items.lastIndex downTo 1) {
            val j = choice(i + 1)
            val prev = items[i]; items[i] = items[j]; items[j] = prev
        }
    }

    private fun symmetric(grid: List<Boolean>, side: Int = 3): Boolean {
        return (0..3).any { transform -> grid.indices.all { index ->
            val r = index / side
            val c = index % side
            val other = when (transform) {
                0 -> r * side + side - 1 - c
                1 -> (side - 1 - r) * side + c
                2 -> c * side + r
                else -> (side - 1 - c) * side + side - 1 - r
            }
            grid[index] == grid[other]
        } }
    }

    private fun rotated(first: List<Boolean>, second: List<Boolean>, side: Int = 3) =
        (0..3).any { Tile(first, it * 90, side).display() == second }

    private fun draw(side: Int, count: Int): List<Boolean> {
        val cells = MutableList(side * side) { false }
        repeat(count) {
            var i: Int
            do { i = choice(cells.size) } while (cells[i])
            cells[i] = true
        }
        return cells
    }

    private fun grid(): List<Boolean> {
        var result: List<Boolean>
        var attempts = 0
        do { result = draw(3, 3); attempts++ } while (attempts < 100 && symmetric(result))
        return result
    }

    private fun translate(grid: List<Boolean>): List<Boolean> {
        val distance = choice(2) + 1
        val horizontal = random() < 0.5
        val result = MutableList(9) { false }
        grid.forEachIndexed { i, enabled -> if (enabled) {
            val r = i / 3; val c = i % 3
            result[if (horizontal) r * 3 + (c + distance) % 3 else ((r + distance) % 3) * 3 + c] = true
        } }
        return result
    }

    private fun mirror(grid: List<Boolean>): List<Boolean> {
        val horizontal = random() < 0.5
        return List(9) { i -> grid[if (horizontal) i / 3 * 3 + 2 - i % 3 else (2 - i / 3) * 3 + i % 3] }
    }

    private fun change(grid: List<Boolean>): List<Boolean> {
        val on = grid.indices.filter { grid[it] }
        val off = grid.indices.filterNot { grid[it] }
        return grid.toMutableList().apply { this[on[choice(on.size)]] = false; this[off[choice(off.size)]] = true }
    }

    fun generate(level: Int, matched: Int = 0): RotationRound? = when (level) {
        1 -> first()
        2 -> second()
        3 -> third()
        4 -> pairs(matched)
        else -> null
    }

    private fun first(): RotationRound? {
        val base = grid()
        val canRotate = random() < 0.5
        val angle = choice(4) * 90
        val option = if (canRotate) Tile(base, angle + 90 * (choice(3) + 1)) else {
            val type = if (symmetric(base)) choice(3).let { if (it < 1) it else it + 2 } else choice(4)
            val other = when (type) {
                0 -> translate(base)
                1 -> mirror(base)
                2 -> change(base)
                3 -> {
                    var g: List<Boolean>
                    do { g = grid() } while (rotated(g, base))
                    g
                }
                else -> return null
            }
            Tile(other, angle)
        }
        return RotationRound(listOf(Tile(base, angle)), listOf(option), if (canRotate) setOf(0) else emptySet())
    }

    private fun second(): RotationRound? {
        var base: List<Boolean>
        var tries = 0
        do { base = grid(); tries++ } while (tries <= 50 && symmetric(base))
        val rotations = mutableListOf(90, 180, 270)
        val count = choice(3) + 1
        shuffle(rotations)
        val items = rotations.take(count).map { Tile(base, it) to true }.toMutableList()
        val types = if (symmetric(base)) listOf("translate","change","random") else listOf("translate","change","random","mirror")
        fun duplicate(shape: List<Boolean>, angle: Int) = items.any { it.first.angle == angle && rotated(shape, it.first.cells) }
        repeat(8 - count) {
            val type = types[choice(types.size)]
            var attempts = 0
            var shape: List<Boolean>
            var angle: Int
            while (true) {
                shape = when (type) { "translate" -> translate(base); "change" -> change(base); "mirror" -> mirror(base); else -> grid() }
                angle = choice(4) * 90
                attempts++
                if (attempts >= 10) {
                    shape = translate(base)
                    // An exhausted fallback in v93 has no distinct angle left to select.
                    if ((0..3).all { duplicate(shape, it * 90) }) return null
                    do { angle = choice(4) * 90 } while (duplicate(shape, angle))
                    break
                }
                if (!rotated(shape, base) && !duplicate(shape, angle)) break
            }
            items += Tile(shape, angle) to false
        }
        shuffle(items)
        return RotationRound(listOf(Tile(base)), items.map { it.first }, items.indices.filter { items[it].second }.toSet())
    }

    private fun third(): RotationRound {
        val originals = mutableListOf<List<Boolean>>()
        repeat(4) {
            var next: List<Boolean>
            do { next = grid() } while (originals.any { rotated(it,next) } || (symmetric(next) && next == next.reversed()))
            originals += listOf(next)
        }
        val top = originals.map { Tile(it, choice(4) * 90) }
        val indices = linkedSetOf<Int>()
        while (indices.size < 3) indices += choice(4)
        val options = indices.map { Tile(originals[it], choice(4) * 90) to true }.toMutableList()
        var distractor: List<Boolean>
        do { distractor = grid() } while (originals.any { rotated(it,distractor) })
        options += Tile(distractor, choice(4) * 90) to false
        shuffle(options)
        return RotationRound(top, options.map { it.first }, options.indices.filter { options[it].second }.toSet())
    }

    private fun pairs(matched: Int): RotationRound? {
        val side = when { matched >= 16 -> 5; matched >= 8 -> 4; else -> 3 }
        val grids = mutableListOf<List<Boolean>>()
        var tries = 0
        while (grids.size < 8 && tries++ < 200) {
            val next = draw(side, side)
            if (!symmetric(next,side) && grids.none { rotated(it,next,side) }) grids += listOf(next)
        }
        if (grids.size < 8) return null
        val angles = grids.map { (choice(3) + 1) * 90 }
        val positions = (0 until 16).toMutableList()
        shuffle(positions)
        val items = positions.indices.sortedBy { positions[it] }.map { index ->
            val pair = index / 2
            Tile(grids[pair], if (index % 2 == 0) 0 else angles[pair], side, pair)
        }
        return RotationRound(emptyList(), items, emptySet())
    }
}

@Composable
private fun Diagram(tile: Tile, modifier: Modifier, large: Boolean = false, small: Boolean = false) {
    val cells = tile.display()
    Canvas(modifier.aspectRatio(1f)) {
        val scale = if (large) 1f else if (small) .63f else .89f
        val cell = size.minDimension * scale / tile.side
        val origin = (size.minDimension - cell * tile.side) / 2
        cells.forEachIndexed { i, green ->
            val point = Offset(origin+(i % tile.side) * cell, origin+(i / tile.side) * cell)
            drawRect(if (green) Color(0xFF4CAF50) else if (large) Color.Transparent else Color.White, point, Size(cell,cell))
            drawRect(if (large) Color.LightGray else Color.DarkGray, point, Size(cell,cell), style = Stroke(width = if(large) .5f else 1f))
        }
    }
}

@Composable
internal fun RotationGame(level: Int, store: PracticeStore, back: () -> Unit) {
    val gen = remember(level) { RotationGenerator() }
    val start = remember { nowMillis() }
    var round by remember { mutableStateOf(gen.generate(level)) }
    var selected by remember { mutableStateOf(emptySet<Int>()) }
    var paired by remember { mutableStateOf(emptySet<Int>()) }
    var matched by remember { mutableIntStateOf(0) }
    var score by remember { mutableIntStateOf(0) }
    var total by remember { mutableIntStateOf(0) }
    var attempts by remember { mutableIntStateOf(0) }
    var wait by remember { mutableIntStateOf(0) }
    var judged by remember { mutableStateOf(false) }
    var result by remember { mutableStateOf(false) }
    var elapsed by remember { mutableLongStateOf(0L) }
    var feedback by remember { mutableStateOf("") }

    var feedbackId by remember { mutableIntStateOf(0) }
    var feedbackDuration by remember { mutableLongStateOf(0) }
    fun notify(text:String, duration:Long) {
        feedback=text
        feedbackDuration=duration
        feedbackId++
    }
    LaunchedEffect(feedbackId) {
        if(feedback.isNotEmpty()) { delay(feedbackDuration); feedback="" }
    }

    fun finish() {
        elapsed = nowMillis() - start
        result = true
        if (level != 4 && score != total) return
        val previous = store.get("rotate_best_records")?.let { runCatching { Json.parseToJsonElement(it) as? JsonArray }.getOrNull() }
        val records = MutableList<JsonElement>(maxOf(9, previous?.size ?: 0)) { i -> previous?.getOrNull(i) ?: JsonNull }
        val best = ((records[level - 1] as? JsonObject)?.get("time") as? JsonPrimitive)?.longOrNull
        if (best == null || elapsed < best) {
            records[level - 1] = buildJsonObject { put("time",elapsed); if (level != 4) put("accuracy",100) }
            store.put("rotate_best_records", JsonArray(records).toString())
            notify("新纪录！",1500)
        }
    }
    fun next() {
        round = gen.generate(level,matched)
        selected = emptySet()
        paired = emptySet()
        attempts = 0
        feedback = ""
    }
    fun submit(correct: Boolean) {
        if (wait != 0 || result) return
        judged = correct
        total++
        if (correct) score++
        notify(if (correct) "正确！" else "错误！",300)
        if (total == 10) finish() else wait = if (level == 1 || correct) 300 else 2000
    }
    LaunchedEffect(result) { if (!result) while (true) { delay(1000); elapsed = nowMillis() - start } }
    LaunchedEffect(wait) {
        if (wait == 0) return@LaunchedEffect
        delay(wait.toLong())
        if (level == 4) {
            if (judged) { paired += selected; matched++ }
            selected = emptySet()
            feedback = ""
            if (matched == 24) finish() else if (judged && matched % 8 == 0) next()
        } else next()
        wait = 0
    }

    // The large composite deliberately leaves blank cells transparent; its backing color is a stimulus.
    val compositeBacking = when (store.get("home_style")?.trim('"')) {
        "night" -> Color(0xFF2A2A2A)
        "minimal" -> Color.White
        else -> Color(0xFFE9F7EB)
    }
    val colors = practiceColors
    val background = colors.canvas
    val tileBg = colors.fill
    val panel = colors.surface
    val ink = colors.text
    BoxWithConstraints(Modifier.fillMaxSize().background(background)) {
        val u = maxWidth / 750
        val shape = RoundedCornerShape(u * 16)
        fun panelStyle(m: Modifier, color: Color) = m.shadow(u*2,shape).clip(shape).background(color)
        val current = round
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(top = u*88),
            horizontalAlignment=Alignment.CenterHorizontally) {
            if (result) {
                Column(panelStyle(Modifier.fillMaxWidth().padding(horizontal=u*80), panel).padding(u*40),
                    horizontalAlignment=Alignment.CenterHorizontally) {
                    Box(Modifier.fillMaxWidth().height(u*64),contentAlignment=Alignment.Center) {
                        Text("训练结果",color=ink,fontWeight=FontWeight.Bold,fontSize=(u*40).value.sp)
                    }
                    Spacer(Modifier.height(u*40))
                    Column(Modifier.fillMaxWidth().background(colors.fill,shape).padding(u*30),horizontalAlignment=Alignment.CenterHorizontally) {
                        val lines=buildList {
                            if(level != 4) add("正确率: ${decimalSeconds(score.toLong()*100000/total,1)}%")
                            add("用时: ${decimalSeconds(elapsed,1)}秒")
                        }
                        lines.forEach { line ->
                            Box(Modifier.fillMaxWidth().height(u*57.6f),contentAlignment=Alignment.Center) {
                                Text(line,color=ink,fontSize=(u*36).value.sp,fontWeight=FontWeight.Bold)
                            }
                        }
                    }
                    Spacer(Modifier.height(u*40))
                    Box(Modifier.fillMaxWidth().height(u*80).background(colors.action,shape).clickable(onClick=back),contentAlignment=Alignment.Center) {
                        Text("返回选择难度",color=colors.onAction,fontSize=(u*32).value.sp)
                    }
                }
                return@Column
            }
            if(current == null) { Text("生成图形失败，请重试"); TextButton(onClick=::next) { Text("重试") }; return@Column }
            Row(panelStyle(Modifier.fillMaxWidth().padding(horizontal=u*20),panel).padding(horizontal=u*20,vertical=u*20),
                horizontalArrangement=Arrangement.SpaceBetween) {
                Text("得分: $score/$total",color=ink,fontSize=16.sp,lineHeight=25.sp)
                Text("用时: "+(elapsed/60000).toString().padStart(2,'0')+":"+(elapsed/1000%60).toString().padStart(2,'0'),color=ink,fontSize=16.sp,lineHeight=25.sp)
            }
            Spacer(Modifier.height(u*40))
            Column(panelStyle(Modifier.fillMaxWidth().padding(horizontal=u*40),panel).heightIn(min=u*400).padding(u*30),
                horizontalAlignment=Alignment.CenterHorizontally,verticalArrangement=Arrangement.Center) {
                if (level==1) Row(horizontalArrangement=Arrangement.spacedBy(u*60)) {
                    listOf(current.source.single(),current.options.single()).forEach { tile ->
                        Box(Modifier.size(u*200).background(tileBg,shape),contentAlignment=Alignment.Center) {
                            Diagram(tile,Modifier.size(u*160))
                        }
                    }
                }
                if(level==2) Box(Modifier.size(u*200).background(tileBg,shape),contentAlignment=Alignment.Center) {
                    Diagram(current.source.single(),Modifier.size(u*160))
                }
                if(level==3) Box(Modifier.size(u*300).background(compositeBacking,shape),contentAlignment=Alignment.Center) {
                    Column { current.source.chunked(2).forEach { part -> Row { part.forEach { Diagram(it,Modifier.size(u*130),large=true) } } } }
                }
                if(level<4) Spacer(Modifier.height(u*if(level==1) 30 else 50))
                Text(listOf("判断：这两个图形是否可以通过旋转重合？","选择所有可以通过旋转得到的选项","找出不属于上方大图形的组成部分","找出所有可以通过旋转重合的图形对")[level-1],
                    color=ink,fontSize=(u*31.9f).value.sp,lineHeight=(u*51.2f).value.sp,letterSpacing=0.sp,textAlign=TextAlign.Center)
                if(level>1) {
                    Spacer(Modifier.height(u*30))
                    val gap=u*when(level){ 3->30;4->16;else->20 }
                    Column(verticalArrangement=Arrangement.spacedBy(gap),horizontalAlignment=Alignment.CenterHorizontally) {
                        current.options.indices.chunked(if(level==3) 3 else 4).forEach { indices ->
                            Row(horizontalArrangement=Arrangement.spacedBy(gap)) {
                                indices.forEach { i ->
                                    val markedCorrect = wait != 0 && level in 2..3 && ((i in current.answers) == (level == 2))
                                    val wrong = wait != 0 && i in selected && !judged
                                    val color = when {markedCorrect -> colors.success;wrong -> colors.danger
                                        i in selected -> colors.actionText;else -> Color.Transparent}
                                    val width = u*when(level) { 3->160;2->137;else->140 }
                                    Box(Modifier.size(width,u*if(level==3) 160 else 140).alpha(if(i in paired) 0f else 1f)
                                        .clip(shape).background(if (markedCorrect) panel else if(wrong) colors.danger.copy(alpha=.12f) else tileBg)
                                        .border(u*if (i in selected && wait==0) 6 else 2,color,shape)
                                        .clickable(enabled=wait==0 && i !in paired) {
                                            when (level) {
                                                2 -> selected = if (i in selected) selected - i else selected + i
                                                3 -> selected = setOf(i)
                                                4 -> {
                                                    selected = if (i in selected) emptySet() else selected + i
                                                    if (selected.size == 2) {
                                                        attempts++
                                                        judged = selected.map { current.options[it].pair }.distinct().size == 1
                                                        if (!judged) notify("配对错误",500)
                                                        wait = if (judged) 200 else 500
                                                    }
                                                }
                                            }
                                        },contentAlignment=Alignment.Center) { Diagram(current.options[i], Modifier.size(u*100),small=level==3) }
                                }
                            }
                        }
                    }
                }
                if(level==4) { Spacer(Modifier.height(u*50)); Text("已匹配: $matched/8 组",color=ink,fontSize=(u*28).value.sp) }
            }
            Spacer(Modifier.height(u*40))
            if(level<4) Row(Modifier.fillMaxWidth().padding(horizontal=u*40),horizontalArrangement=Arrangement.spacedBy(u*30)) {
                (if(level==1) listOf("可以","不可以") else listOf("确认答案")).forEachIndexed { idx,label ->
                    Box(panelStyle(Modifier.weight(1f).height(u*100), if(level==1) panel else colors.action).clickable(enabled=wait==0) {
                        if(level==1) submit((0 in current.answers) == (idx==0))
                        else if(level==2) submit(selected == current.answers)
                        else if(selected.size==1) submit(selected.single() !in current.answers)
                        else notify("请选择一个干扰图形",1500)
                    },contentAlignment=Alignment.Center) { Text(label,color=if(level==1) ink else colors.onAction,fontSize=(u*32).value.sp) }
                }
            }
        }
        if (feedback.isNotEmpty()) PracticeToast(feedback)
    }
}
