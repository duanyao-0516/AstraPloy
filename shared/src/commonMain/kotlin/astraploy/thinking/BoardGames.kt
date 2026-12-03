package astraploy.thinking

import kotlin.math.floor
import kotlin.random.Random

internal class GameRandom(private val next: () -> Double = Random.Default::nextDouble) {
    fun fraction() = next()
    fun index(size: Int) = floor(next() * size).toInt()

    // randomArray consumes one more sample at index zero than the Schulte page's shuffle.
    fun <T> shuffle(items: List<T>, includeLast: Boolean = false): List<T> {
        val copy = items.toMutableList()
        for (i in copy.lastIndex downTo if (includeLast) 0 else 1) {
            val j = index(i + 1)
            val value = copy[i]
            copy[i] = copy[j]
            copy[j] = value
        }
        return copy
    }
}

internal fun schulteGrid(side: Int, random: GameRandom) = random.shuffle((1..side*side).toList())

internal class RollingBoard(private val random: GameRandom) {
    var numbers = random.shuffle((1..16).toList(), true)
        private set
    val colors = random.shuffle(rollingColors, true)
    var next = 1
        private set

    fun tap(position: Int) {
        if (numbers[position] != next) return
        val changed = numbers.toMutableList()
        changed[position] = next + 16
        numbers = if (next % 10 == 0) random.shuffle(changed, true) else changed
        next++
    }
}

internal val memoryLevels = listOf("入门", "简单", "一般", "提高", "困难", "最强大脑", "yyds")
internal class MemoryBoard(val level: Int, random: GameRandom) {
    val side = listOf(3,3,4,4,5,5,6)[level]
    val hideAt = listOf(25,20,20,20,15,15,15)[level]
    private val numbers = (1..side*side).toList()
    val order = if (level in listOf(1,3,5,6)) random.shuffle(numbers, true) else numbers
    val board = random.shuffle(numbers, true)
    val attempts = mutableListOf<Attempt>()
    var errorsLeft = 3
        private set
    var correct = 0
        private set
    var finished: Boolean? = null
        private set

    data class Attempt(val index: Int, val order: Int, val correct: Boolean)
    fun tap(index: Int) {
        if (finished != null) return
        val matches = board[index] == order[correct]
        attempts += Attempt(index, correct + 1, matches)
        if (matches) {
            if (++correct == board.size) finished = true
        } else if (errorsLeft <= 0) finished = false else errorsLeft--
    }
    fun resetErrors() { errorsLeft = 3 }
    fun timeout() { if (finished == null) finished = false }
}

internal data class CharacterBoard(val side: Int, val hidden: String, val background: String, val index: Int) {
    companion object {
        fun generate(side: Int, random: GameRandom): CharacterBoard {
            val pair = characterPairs[random.index(characterPairs.size)]
            return CharacterBoard(side, pair[0].toString(), pair[1].toString(), random.index(side)*side + random.index(side))
        }
    }
}

internal fun guessResult(secret: String, input: String): String {
    var exact = 0
    var misplaced = 0
    for ((i, digit) in secret.withIndex()) {
        val position = input.indexOf(digit)
        if (position == i) exact++ else if (position >= 0) misplaced++
    }
    return "${exact}A${misplaced}B"
}

// The archive uses Array.sort with a random, non-transitive comparator. Its ten
// digits take V8's short-array path (natural run followed by binary insertion).
internal fun guessSecret(random: GameRandom): String {
    val start = random.index(6)
    val a = (1..9).toMutableList().apply { add(0) }
    astraploy.platform.v93RandomSort(a, random::fraction, descendingComparator = true)
    return a.subList(start, start+4).joinToString("")
}

internal class LightningRound(val level: Int, private val random: GameRandom) {
    val left = mutableListOf<Int>()
    val right = mutableListOf<Int>()
    fun draw() {
        val limit = listOf(9,99,999)[(level - 1) % 3]
        var value = random.index(limit) + 1
        if (level in 4..6 && random.fraction() < .5) value = -value
        left.add(value)
        if (level >= 7) right.add(random.index(limit) + 1)
    }
    fun check(a: String, b: String): Boolean {
        fun parse(s: String) = Regex("^[+-]?[0-9]+").find(s.trimStart())?.value?.toIntOrNull()
        return parse(a) == left.sum() && (level < 7 || parse(b) == right.sum())
    }
}

private val characterPairs = "土士 茶荼 己已 孑孓 雎睢 氽汆 戌戍 祇祗 祗袛 鹜骛 妹妺 姬姫 洗冼 朕联 毫亳 采釆 垚壵 裹裏 汩汨 塵麈 口囗 市巿 壸壶 王壬 芙芺 嬲嫐 毳掱 萬萭 匸匚 祟崇 赢羸 薜薛 丐丏 迴迥 拔拨 畲畬 苟茍 木朩 查査 春舂 壳売 于干 大太 未末 己已 千干 壬王 夭天 免兔 人入 工土 日目 口囗 田由 甲申 曰日 早旱 乙乃 白自 皿血 刃刀 我找 戊戌 水氷 犬大 牛午 为办 少歹 夫矢 失矢 兆北 戌戍 成戊 或域 找我 持特 待持 微徵 至到 己起 包抱 习刁 勺勾 匚匸 刀刁 九几 乙己 乃及 夭天 尸户 卜上 未朱 夫失 天夫 木术 米来 夹来 失矢 午牛 手毛 火灭".split(" ")
private val rollingColors = listOf(
    0xffFF9292, 0xffF2AAC7, 0xffE8ABEE, 0xffC5A5F4, 0xffF29797, 0xff89D368, 0xffA4A1F5, 0xffA396ED,
    0xff96A2DF, 0xff93BBE3, 0xff78CAE9, 0xff7DC1EC, 0xff59C6CB, 0xff64D0B6, 0xff6FD08F, 0xff80CA50,
    0xff9CCD7C, 0xffA6C64C, 0xffC6CD48, 0xffC8BE44, 0xff7CB0E6, 0xffE2B861, 0xffEDB080, 0xffE2A164,
    0xffDB896A, 0xffE28585, 0xffFA8B77, 0xffD66ECE, 0xffB688F6, 0xffB47DFF, 0xff7C98E6, 0xffE0AF72,
    0xff74CF72, 0xff8A8DFF, 0xffC685D6, 0xffFACA52, 0xffFE9F76, 0xffDE85E7, 0xff82A6FF, 0xffEBA08C,
)
