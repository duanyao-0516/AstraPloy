package astraploy.thinking

internal val stroopColors = listOf("红", "蓝", "绿", "黄", "紫", "橙")
internal data class StroopWord(val text: Int, val color: Int, val frame: Int = -1) {
    fun pairs(other: StroopWord) = color == other.text || text == other.color
}

internal data class StroopQuestion(
    val words: List<StroopWord>,
    val prompt: String,
    val answer: String,
    val choices: List<String> = listOf("true", "false")
)
internal data class StroopMemory(val words: List<StroopWord>, val questions: List<StroopQuestion>)

internal class StroopGenerator(private val random: GameRandom = GameRandom()) {
    private fun word(frame: Boolean = false) = StroopWord(random.index(6), random.index(6), if (frame) random.index(6) else -1)
    private fun options(correct: Int): List<String> {
        val options = mutableListOf(correct)
        val rest = (0..5).filter { it != correct }.toMutableList()
        while (rest.isNotEmpty()) options.add(rest.removeAt(random.index(rest.size)))
        return random.shuffle(options).map(stroopColors::get)
    }

    fun question(level: Int): StroopQuestion = when (level) {
        1 -> {
            val drawn = word()
            val w = drawn.copy(color = if (random.fraction() < .5) drawn.text else drawn.color)
            StroopQuestion(listOf(w), "文字的颜色与含义是否一致？", (w.text == w.color).toString())
        }
        2 -> {
            val w = word()
            val color = random.fraction() < .8
            val answer = if (color) w.color else w.text
            StroopQuestion(listOf(w), if (color) "这个文字的颜色是什么？" else "这个文字的含义是什么？", stroopColors[answer], options(answer))
        }
        3 -> {
            val a = word()
            val b = word()
            val color = random.fraction() < .5
            StroopQuestion(listOf(a, b), if (color) "左边文字的颜色是否与右边文字的含义一致？" else "左边文字的含义是否与右边文字的颜色一致？",
                (if (color) a.color == b.text else a.text == b.color).toString())
        }
        4 -> {
            val w = word(true)
            val (prompt, match) = when (random.index(3)) {
                0 -> "外框颜色是否与文字颜色一致？" to (w.frame == w.color)
                1 -> "外框颜色是否与文字含义一致？" to (w.frame == w.text)
                else -> "文字颜色是否与文字含义一致？" to (w.color == w.text)
            }
            StroopQuestion(listOf(w), prompt, match.toString())
        }
        5 -> {
            val w = word(true)
            val draw = random.fraction()
            val (prompt, answer) = when {
                draw < .6 -> "这个文字的颜色是什么？" to w.color
                draw < .75 -> "外框的颜色是什么？" to w.frame
                else -> "这个文字的含义是什么？" to w.text
            }
            StroopQuestion(listOf(w), prompt, stroopColors[answer], options(answer))
        }
        6 -> {
            val a = word(true)
            val b = word(true)
            val (prompt, match) = when (random.index(4)) {
                0 -> "左边外框的颜色是否与右边文字的含义一致？" to (a.frame == b.text)
                1 -> "左边文字的颜色是否与右边文字的含义一致？" to (a.color == b.text)
                2 -> "左边文字的含义是否与右边外框的颜色一致？" to (a.text == b.frame)
                else -> "左边文字的含义是否与右边文字的颜色一致？" to (a.text == b.color)
            }
            StroopQuestion(listOf(a, b), prompt, match.toString())
        }
        7 -> {
            val correct = random.index(9)
            val grid = List(9) { index ->
                if (index == correct) {
                    val color = random.index(6)
                    StroopWord(color, color)
                } else {
                    var w = word()
                    while (w.text == w.color) w = word()
                    w
                }
            }
            StroopQuestion(grid, "找出唯一一个文字颜色与含义相匹配的选项", correct.toString(), emptyList())
        }
        8 -> StroopQuestion(List(64) { word() }, "点击两个格子进行配对消除：文字颜色与文字含义相同即可消除", "", emptyList())
        else -> error("Unexpected Stroop level $level")
    }

    fun memory(): StroopMemory {
        while (true) {
            val words = List(5) { word() }
            val matches = mutableListOf<StroopQuestion>()
            val others = mutableListOf<StroopQuestion>()
            for ((i, a) in words.withIndex()) for ((j, b) in words.withIndex()) {
                if (i == j) continue
                val color = random.fraction() < .5
                val match = if (color) a.color == b.text else a.text == b.color
                val prompt = if (color) "第${i + 1}个文字的颜色是否与第${j + 1}个文字的含义一致？" else "第${i + 1}个文字的含义是否与第${j + 1}个文字的颜色一致？"
                val q = StroopQuestion(emptyList(), prompt, match.toString())
                (if (match) matches else others).add(q)
            }
            if (matches.isEmpty()) continue
            val required = matches.removeAt(random.index(matches.size))
            return StroopMemory(words, random.shuffle(listOf(required) + random.shuffle(matches + others).take(4)))
        }
    }
}


internal data class StroopScore(val score: Int = 0, val total: Int = 0, val streak: Int = 0, val bestStreak: Int = 0) {
    fun start(level: Int) = when (level) {
        8 -> copy(score = 0)
        9 -> this
        else -> copy(total = 0, streak = 0)
    }

    fun answer(correct: Boolean): StroopScore {
        val nextStreak = if (correct) streak + 1 else 0
        return StroopScore(score + if (correct) 1 else 0, total + 1, nextStreak, maxOf(bestStreak, nextStreak))
    }
}
