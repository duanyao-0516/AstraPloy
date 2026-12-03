package astraploy.reasoning

import kotlin.math.floor
import kotlin.math.pow
import kotlin.random.Random

internal data class LegacySequence(
    val numbers: List<String>,
    val answer: String,
    val formula: String,
    val options: List<String> = emptyList(),
    val questionAt: Int = numbers.size,
    val originalAnswer: String = answer,
    val original: List<String> = numbers,
)

internal class LegacySequenceGenerator(val random: () -> Double = { Random.nextDouble() }) {
    fun rounded(low: Int, high: Int) = low + floor(random() * (high - low) + .5).toInt()

    fun index(size: Int) = floor(random() * size).toInt()

    fun <T> pick(values: List<T>) = values[index(values.size)]

    fun next(kind: String): LegacySequence {
        if (kind == "fenshu") return fractionQuestion()
        if (kind == "jixie") return mechanicalQuestion()
        val constants =
            LegacyConstants(
                rounded(1, 3),
                rounded(2, 3),
                rounded(if (kind == "mi") 1 else 2, 7),
                rounded(1, 2),
                rounded(-2, 2),
                when (kind) {
                    "ditui" -> 0
                    "mi" -> rounded(-7, 7)
                    else -> rounded(-3, 3)
                },
            )
        val (values, rule) =
            when (kind) {
                "jichu" -> basic(constants)
                "mi" -> powers(constants)
                "yinshu" -> factored()
                "duoji" -> multiLevel()
                "ditui" -> recurrence(constants)
                else -> error("Unknown legacy sequence $kind")
            }
        return LegacySequence(
            values.dropLast(1).map(Double::display),
            values.last().display(),
            rule,
        )
    }

    private fun basic(c: LegacyConstants): Pair<List<Double>, String> {
        val first = rounded(1, 20)
        val ratio =
            if (first % 8 == 0) if (rounded(1, 2) % 2 == 0) 2.5 else 1.5
            else rounded(2, 3).toDouble()
        val geometric = series(first.toDouble(), 6) { it * ratio }
        val start = rounded(-7, -3)
        val diff = .5 * rounded(4, 9)
        val arithmetic = series(start.toDouble(), 6) { it + diff }
        val reverse = rounded(0, 1) == 1
        val kind = index(4)
        val base =
            listOf(
                primes.take(6).asDoubles(),
                composites.take(6).asDoubles(),
                geometric.ordered(reverse),
                arithmetic.ordered(reverse),
            )[kind]
        if (kind >= 2) return base to sequenceNames[kind]
        val (values, modifier) =
            when (index(3)) {
                0 ->
                    base.map { 2 * it + c.change } to
                        "×2${if (c.change >= 0) "+ " else ""}${c.change}"
                1 -> base.map { 3 * it + c.change } to "×3${signedZero(c.change)}"
                else -> base.map { it + c.one } to signedZero(c.one)
            }
        return values to sequenceNames[kind] + modifier
    }

    private fun powers(c: LegacyConstants): Pair<List<Double>, String> {
        val geometric = series(rounded(1, 2).toDouble(), 5) { it * 2 }
        val start = rounded(-2, 4)
        val diff = rounded(1, 3)
        val arithmetic = series(start.toDouble(), 5) { it + diff }
        val reverse = rounded(0, 1) == 1
        val kind = index(5)
        val base =
            listOf(
                primes.take(5).asDoubles(),
                composites.take(5).asDoubles(),
                listOf(2, 3, 5, 8, 13).asDoubles(),
                geometric.ordered(reverse),
                arithmetic.ordered(reverse),
            )[kind]
        val exponent = rounded(0, 1)
        val op = if (kind == 3) 3 + index(5) else index(8)
        val values =
            base.mapIndexed { i, value ->
                val sign = if (i % 2 == 0) 1 else -1
                when (op) {
                    0 -> value.pow(exponent + i) + c.offset
                    1 -> value.pow(3) + sign * c.three
                    2 -> value.pow(3) + c.change
                    3 -> value * value + sign * c.three
                    4 -> value.pow(exponent + 4 - i)
                    5 -> value * value + sign * (c.three + i)
                    6 -> value * value + c.change
                    else -> value * value + c.change + i
                }
            }
        val desc =
            listOf(
                "の递增次方 " + (if (c.change >= 0) "+" else "") + c.offset,
                "³±${c.three}",
                "³${signedZero(c.change)}",
                "²±${c.three}",
                "の递减次方",
                "²±递增修正值",
                "²${signedZero(c.change)}",
                "²" + (if (c.change >= 0) "+" else "-") + "递增修正值",
            )[op]
        return values to base.joinToString(",") { it.display() } + desc
    }

    private fun factored(): Pair<List<Double>, String> {
        val draw = rounded(1, 4)
        val geometric =
            series(if (draw % 4 == 0) draw * 2.0 else draw.toDouble(), 6) {
                it * if (draw % 4 == 0) 1.5 else 2.0
            }
        val start = rounded(-7, -3)
        val diff = if (random() < .75) rounded(1, 4).toDouble() else .5 * rounded(2, 7)
        val arithmetic = series(start.toDouble(), 6) { it + diff }
        val reverse = rounded(0, 1) == 1
        val bases =
            listOf(
                primes.take(6).asDoubles(),
                composites.take(6).asDoubles(),
                geometric.ordered(reverse),
                arithmetic.ordered(reverse),
                listOf(2, 3, 5, 8, 13, 21).asDoubles(),
            )
        val first = index(5)
        val others =
            bases.indices.filter { other ->
                (other != first || other == 3) &&
                    when {
                        first == 0 && other == 1 -> random() < .2
                        first == 1 && other == 0 -> random() < .2
                        else -> true
                    }
            }
        val a = bases[first]
        val b = bases[pick(others)]
        val multiply = random() < .5
        return a.zip(b) { x, y -> if (multiply) x * y else x + y } to
            (a.joinToString(",") { it.display() } +
                (if (multiply) " * " else " + ") +
                b.joinToString(",") { it.display() })
    }

    private fun multiLevel(): Pair<List<Double>, String> {
        while (true) {
            var seed: Int
            do {
                seed = rounded(-8, 20)
            } while (seed == 0)
            var second: Int
            do {
                second = rounded(-8, 20)
            } while (second == 0)
            var product = rounded(2, 4).toDouble()
            val first = rounded(1, 3)
            val ratio = rounded(2, 3)
            val geometric = series(first.toDouble(), 6) { it * ratio }
            val start = rounded(-7, 4)
            val step = .5 * rounded(2, 9)
            val arithmetic = series(start.toDouble(), 6) { it + step }
            val reverse = rounded(0, 1) == 1
            val kind = index(5)
            val base =
                listOf(
                    primes.take(6).asDoubles(),
                    composites.take(6).asDoubles(),
                    geometric.ordered(reverse),
                    arithmetic.ordered(reverse),
                    listOf(2, 3, 5, 8, 13, 21).asDoubles(),
                )[kind]
            var op: Int
            do {
                op = rounded(0, 3)
            } while (op == 3 && 0.0 in base)
            val firstOp =
                when {
                    op == 0 || op == 1 && kind != 2 -> 0
                    op == 2 && kind != 2 -> 1
                    else -> 2
                }
            var retry = false
            val inner = mutableListOf(if (firstOp == 2) product else seed.toDouble())
            for (v in base) {
                val n =
                    when (firstOp) {
                        0 -> inner.last() + v
                        1 -> v - inner.last()
                        else -> v * product
                    }
                if (firstOp == 2) {
                    if (n > 4000 || n == 0.0) {
                        retry = true
                        break
                    }
                    product = n
                }
                inner += n
            }
            do {
                op = rounded(0, 3)
            } while (op == 3 && firstOp == 2 && 0.0 in inner)
            if (firstOp == 2) op = rounded(0, 2)
            val secondOp =
                when (op) {
                    0,
                    1 -> 0
                    2 -> 1
                    else -> 2
                }
            val outer = mutableListOf(if (secondOp == 2) product else second.toDouble())
            for (v in inner) {
                val n =
                    when (secondOp) {
                        0 -> outer.last() + v
                        1 -> v - outer.last()
                        else -> v * outer.last()
                    }
                if (n !in -4000.0..4000.0 || secondOp == 2 && n == 0.0) {
                    retry = true
                    break
                }
                outer += n
            }
            if (!retry) {
                val labels = listOf("做差", "做和", "做商")
                return outer.take(7) to labels[secondOp] + "并" + labels[firstOp]
            }
        }
    }
}

internal data class LegacyConstants(
    val one: Int,
    val two: Int,
    val three: Int,
    val zero: Int,
    val offset: Int,
    val change: Int,
)

private val sequenceNames = listOf("质数列", "合数列", "等比数列", "等差数列")

private fun List<Int>.asDoubles() = map(Int::toDouble)

private fun List<Double>.ordered(reverse: Boolean) = if (reverse) reversed() else this

private fun series(first: Double, size: Int, next: (Double) -> Double) =
    generateSequence(first, next).take(size).toList()

private fun signedZero(n: Int) = if (n >= 0) "+$n" else n.toString()
