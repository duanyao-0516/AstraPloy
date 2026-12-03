package astraploy.reasoning

import kotlin.math.abs
import kotlin.math.floor
import kotlin.random.Random

internal enum class ReasoningType(val title: String, val symbol: String) {
    jichu("基础数列", "🔢"), duoji("多级数列", "📊"), mi("幂次数列", "⚡"),
    ditui("递推数列", "🔄"), yinshu("因数分解", "🔀"), fenshu("分数数列", "📐"),
    jixie("机械划分", "⚙️"), duochong("多重数列", "🔁"), tuxing("图形数列", "🔷"),
    zhouqi("周期数列", "🔁")
}

internal data class ReasoningQuestion(
    val sequence: List<String>,
    val position: Int,
    val answer: String,
    val options: List<String>,
    val formula: String,
    val diagram: ReasoningDiagram? = null
)

internal data class ReasoningDiagram(val shape: String, val figures: List<List<List<String>>>)

internal fun Number.display(): String {
    val number = toDouble()
    return if (number == floor(number)) number.toLong().toString() else number.toString()
}

internal val primes = listOf(2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71)
internal val composites = listOf(4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 24, 25, 26, 27, 28)
internal val baseNames = listOf("质数列", "合数列", "等差数列", "斐波那契数列")
internal fun arithmetic(first: Int, step: Int, size: Int) = List(size) { first + it * step }
internal fun squares(start: Int, size: Int) = List(size) { (start + it) * (start + it) }
internal fun List<Int>.numbers() = joinToString(", ")
internal fun factors(n: Int) = (1..n).filter { n % it == 0 }
internal fun valid(n: Int) = n in -9999..9999
internal fun signed(n: Int) = if (n > 0) "+$n" else n.toString()

internal class ReasoningEngine(val random: () -> Double = { Random.nextDouble() }) {
    fun integer(low: Int, high: Int): Int = low + floor(random() * (high - low + 1)).toInt()
    fun <T> pick(items: List<T>): T = items[integer(0, items.lastIndex)]

    fun <T> shuffled(items: Collection<T>): List<T> {
        val copy = items.toMutableList()
        for (index in copy.lastIndex downTo 1) {
            val other = integer(0, index)
            val value = copy[index]
            copy[index] = copy[other]
            copy[other] = value
        }
        return copy
    }

    fun next(enabled: List<ReasoningType>): Pair<ReasoningType, ReasoningQuestion> {
        val selected = pick(enabled)
        return selected to questionFor(selected)
    }

    fun nextFromRoute(codes: List<String>): Pair<String, ReasoningQuestion> {
        val code = pick(codes)
        val selected = ReasoningType.entries.firstOrNull { it.name == code }
        return selected?.title.orEmpty() to questionFor(selected ?: ReasoningType.jichu)
    }

    private fun questionFor(selected: ReasoningType): ReasoningQuestion =
        when (selected) {
            ReasoningType.jichu -> basic()
            ReasoningType.duoji -> multiLevel()
            ReasoningType.mi -> powers()
            ReasoningType.ditui -> recurrence()
            ReasoningType.yinshu -> factorSequences()
            ReasoningType.fenshu -> fractions()
            ReasoningType.jixie -> digits()
            ReasoningType.duochong -> interleaved()
            ReasoningType.tuxing -> graphical()
            ReasoningType.zhouqi -> periodic()
        }


    fun sequence(values: List<Int>, formula: String): ReasoningQuestion {
        val position = if (random() < .7) values.lastIndex else integer(2, values.size - 2)
        val answer = values[position]
        val options = options(answer.toDouble(), values.map(Int::toDouble))
        return ReasoningQuestion(values.mapIndexed { i, n -> if (i == position) "?" else n.toString() }, position, answer.toString(), options, formula)
    }

    fun options(answer: Double, sequence: List<Double>): List<String> {
        val options = linkedSetOf(answer)
        while (options.size < 4) {
            val candidate = when (integer(0, 4)) {
                0 -> answer + integer(-3, 3)
                1 -> answer + integer(-10, 10)
                2 -> if (sequence.size >= 2) answer + (sequence[1] - sequence[0]) * integer(-1, 1) else answer + integer(-5, 5)
                3 -> floor(answer * (1 + .1 * integer(-2, 2)) + .5)
                else -> {
                    val digits = abs(answer).display().map(Char::toString).toMutableList()
                    if (digits.size < 2) answer + integer(-5, 5)
                    else {
                        val index = integer(0, digits.lastIndex)
                        val adjustment = integer(1, 3)
                        digits[index] = digits[index].toIntOrNull()?.let { ((it + adjustment) % 10).toString() } ?: "NaN"
                        val prefix = digits.joinToString("").takeWhile(Char::isDigit)
                        (prefix.toDoubleOrNull() ?: Double.NaN) * (if (answer < 0) -1 else 1)
                    }
                }
            }
            if (candidate in -9999.0..9999.0 && candidate == floor(candidate)) {
                options.add(if (candidate == 0.0) 0.0 else candidate)
            }
        }
        return shuffled(options).map(Double::display)
    }

    private fun periodic(): ReasoningQuestion {
        val period = integer(2, 4)
        val cycle = List(period) { integer(0, 9) }
        val values = List(8) { cycle[it % period] }
        return sequence(values, "【周期数列】数字按${period}为周期重复出现。\n周期规律：${cycle.joinToString(" → ")} → ${cycle.first()} → ...\n完整数列：${values.numbers()}")
    }

    fun basic(): ReasoningQuestion {
        val kind = integer(0, 3)
        var formula: String
        var values = when (kind) {
            0 -> {
                formula = "【质数列】只能被1和自身整除的数：2, 3, 5, 7, 11, 13, 17..."
                primes.drop(integer(0, 3)).take(6)
            }
            1 -> {
                formula = "【合数列】除了1和自身外还有其他因数的数：4, 6, 8, 9, 10, 12, 14..."
                composites.drop(integer(0, 3)).take(6)
            }
            2 -> {
                val first = integer(-10, 30)
                val step = integer(-5, 8)
                if (step == 0) return basic()
                formula = "【等差数列】相邻两项的差相等。首项=$first，公差=$step，通项公式：a(n)=$first+${step}×(n-1)"
                arithmetic(first, step, 6)
            }
            else -> {
                val first = integer(1, 4)
                val ratio = integer(2, 3)
                formula = "【等比数列】相邻两项的比值相等。首项=$first，公比=$ratio，通项公式：a(n)=${first}×$ratio^(n-1)"
                generateSequence(first) { it * ratio }.take(6).toList()
            }
        }
        if (random() < .4 && kind != 3) {
            val change = integer(0, 2)
            val offset = integer(-5, 5)
            if (offset != 0 && change < 2) {
                values = values.map { (change + 1) * it + offset }
                formula += "。然后每项" + (if (change == 1) "×2" else "") + signed(offset)
            }
        }
        return sequence(values, formula)
    }
}
