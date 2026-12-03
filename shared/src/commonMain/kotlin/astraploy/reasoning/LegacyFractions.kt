package astraploy.reasoning

import astraploy.platform.v93RandomSort
import kotlin.math.abs
import kotlin.math.pow

private data class FractionTerms(
    val reduced: List<String>,
    val raw: List<String>,
    val formula: String,
)

private data class IntegerPattern(val values: List<Int>, val name: String, val description: String)

private fun simplify(n: Int, d: Int): Pair<Int, Int> {
    var a = n
    var b = d
    while (b != 0) {
        val rem = a % b
        a = b
        b = rem
    }
    return if (a == 0) 0 to 0 else n / a to d / a
}

private fun fraction(n: Int, d: Int): String {
    val (a, b) = simplify(n, d)
    return when {
        a == 0 && b == 0 -> "NaN/NaN"
        b == 1 -> a.toString()
        else -> "$a/$b"
    }
}

private fun terms(pairs: List<Pair<Int, Int>>, rule: String) =
    FractionTerms(pairs.map { (n, d) -> fraction(n, d) }, pairs.map { (n, d) -> "$n/$d" }, rule)

internal fun LegacySequenceGenerator.fractionQuestion(): LegacySequence {
    while (true) {
        val missing = if (random() < .5) 5 else index(3) + 1
        val sequence =
            when (index(5)) {
                0 -> fractionPatterns(false)
                1 -> commonDenominator()
                2 -> fractionPatterns(true)
                3 -> recursiveFraction()
                else -> operationFraction()
            }
        val answer = sequence.reduced[missing]
        val fields = answer.split('/')
        val n = fields.first().toIntOrNull() ?: continue
        val d = fields.getOrNull(1)?.toIntOrNull() ?: 1
        val options = mutableListOf(answer)
        fun change() = (if (random() < .5) 1 else -1) * (index(2) + 1)
        while (options.size < 4) {
            val type = index(3)
            val numerator = n + if (type != 1) change() else 0
            val denominator = d + if (type != 0) change() else 0
            if (denominator > 0 && numerator > 0) {
                val option = fraction(numerator, denominator)
                if (option !in options) options += option
            }
        }
        v93RandomSort(options, random)
        if ((sequence.reduced + options).count { '/' !in it } >= 4) continue
        return LegacySequence(
            sequence.reduced,
            answer,
            sequence.formula,
            options,
            missing,
            sequence.raw[missing],
            sequence.raw,
        )
    }
}

private val patternNames =
    listOf(
        "等差数列",
        "等比数列",
        "质数列",
        "合数列",
        "斐波那契数列",
        "平方数列",
        "二级等差数列",
        "二级等差数列",
        "二级质数列",
        "二级合数列",
        "递推数列",
    )

private fun LegacySequenceGenerator.pattern(
    kind: Int,
    first: Int,
    alternating: Boolean,
): IntegerPattern {
    var description = ""
    fun build(next: (Int, Int) -> Int): List<Int> {
        val list = mutableListOf(first)
        repeat(5) { list += next(list.last(), it) }
        return list
    }
    val values =
        when (kind) {
            0 ->
                rounded(1, 3).let {
                    description = "首项${first}，公差$it"
                    arithmetic(first, it, 6)
                }
            1 ->
                rounded(2, 3).let {
                    description = "首项${first}，公比$it"
                    List(6) { i -> first * it.toDouble().pow(i).toInt() }
                }
            2,
            3,
            4 -> {
                val seq =
                    when (kind) {
                        2 -> primes.take(15)
                        3 -> composites.take(15)
                        else -> listOf(1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89)
                    }
                seq.drop(rounded(0, seq.size - 6)).take(6).also {
                    description = "从${it.first()}开始的${patternNames[kind]}"
                }
            }
            5 -> {
                val adjust =
                    when (index(4)) {
                        0 -> {
                            val k = (index(5) + 1) * (if (random() < .5) 1 else -1)
                            List(6) { k }
                        }
                        1 -> List(6) { if (it % 2 == 0) 1 else -1 }
                        2 -> List(6) { it - 2 }
                        else -> List(6) { it + 1 }
                    }
                List(6) { (first + it) * (first + it) + adjust[it] }
            }
            6,
            7 -> {
                val offset = rounded(1, if (kind == 6) 2 else 1)
                description = "做${if(kind==6) "差" else "商"}后形成等差数列(首项${offset}，公差1)"
                build { prev, i -> if (kind == 6) prev + offset + i else prev * (offset + i) }
            }
            8,
            9 -> {
                val seq = if (kind == 8) primes else composites
                val offset = index(5)
                description = "做差后形成${if (kind==8) "质数列" else "合数列"}" + if (alternating) "" else ")"
                build { prev, i -> prev + seq[offset + i] }
            }
            else -> {
                val factor = rounded(2, 3)
                val offset = if (factor == 2) rounded(1, 3) else if (rounded(1, 2) == 1) -1 else 1
                description =
                    if (alternating) "每项是前一项乘${factor}${if(offset>=0) "加" else "减"}${abs(offset)}"
                    else "形成递推数列)"
                build { prev, _ -> prev * factor + offset }
            }
        }
    return IntegerPattern(
        values,
        patternNames[kind],
        if (!alternating && kind <= 5) "" else description,
    )
}

private fun LegacySequenceGenerator.fractionPatterns(alternating: Boolean): FractionTerms {
    val keys = if (alternating) listOf(0, 1, 2, 3, 6, 8, 9, 10) else (0..10).toList()
    val a = pick(keys)
    var b: Int
    do {
        b = pick(keys)
    } while (a == b)
    val seedA = rounded(if (alternating) 2 else 1, 5)
    val seedB = rounded(2, if (alternating) 5 else 6)
    val left = pattern(a, seedA, alternating)
    val right = pattern(b, seedB, alternating)
    val pairs =
        List(6) { i ->
            if (!alternating || i % 2 == 0) left.values[i] to right.values[i]
            else right.values[i] to left.values[i]
        }
    fun IntegerPattern.label() = name + if (description.isEmpty()) "" else "($description)"
    val rule =
        if (!alternating) "分子是${left.label()}，分母是${right.label()}"
        else
            "分数数列的交错规律：\n规律一：第1项分子、第2项分母、第3项分子、第4项分母...连续构成${left.label()}；\n" +
                "规律二：第1项分母、第2项分子、第3项分母、第4项分子...连续构成${right.label()}。\n" +
                "原始数列：${pairs.joinToString(", ") { "${it.first}/${it.second}" }}\n提示：\n" +
                "1. 将分子写成一列：${pairs.joinToString(", ") { it.first.toString() }}\n" +
                "2. 将分母写成一列：${pairs.joinToString(", ") { it.second.toString() }}\n3. 观察其中交错出现的规律。"
    return terms(pairs, rule)
}

private fun LegacySequenceGenerator.commonDenominator(): FractionTerms {
    val denom = pick(listOf(12, 24, 48, 60, 84, 96, 120))
    val type = index(6)
    val seed = rounded(2, 5)
    val pattern =
        when (type) {
            0 -> {
                val a = 2 * rounded(-1, 3)
                val d = rounded(1, 3)
                IntegerPattern(arithmetic(a, d, 6), "等差数列", "首项${a}，公差$d")
            }
            1 -> pattern(6, seed, false)
            2 -> pattern(8, seed, false)
            3 -> pattern(9, seed, false)
            else -> {
                val choices =
                    if (type == 4) listOf(4, 6, 8, 9, 10, 12, 14, 15, 16, 18)
                    else listOf(3, 4, 6, 8, 12, 14, 18, 20, 24, 30)
                IntegerPattern(
                    choices.drop(rounded(0, choices.size - 6)).take(6),
                    if (type == 4) "合数列" else "质数列变形",
                    if (type == 4) "合数列" else "质数列+1",
                )
            }
        }
    val divisors = factors(denom)
    val pairs =
        pattern.values.map { value ->
            var d: Int
            do {
                d = pick(divisors)
            } while (value % (denom / d) != 0)
            value / (denom / d) to d
        }
    return terms(
        pairs,
        "通分后分子是${pattern.name}(${pattern.description})，通分后的分母是${denom}，通分后的完整数列是：${pattern.values.joinToString(", ") { "$it/$denom" }}",
    )
}

private fun LegacySequenceGenerator.recursiveFraction(): FractionTerms {
    val type = index(5)
    val seed = if (type == 2) 1 else rounded(2, 5)
    var a =
        when (type) {
            1 -> seed + rounded(3, 9)
            2 -> rounded(1, 7)
            else -> seed
        }
    var b =
        when (type) {
            1 -> rounded(2, 5)
            2 -> rounded(3, 9)
            else -> rounded(2, 6)
        }
    val pairs =
        List(6) {
            (a to b).also { (prevA, prevB) ->
                a =
                    when (type) {
                        1 -> abs(prevA - prevB)
                        3 -> prevA + 2 * prevB
                        else -> prevA + prevB
                    }
                b =
                    when (type) {
                        3 -> prevA + prevB
                        4 -> prevA + 2 * prevB
                        else -> prevA
                    }
            }
        }
    val description =
        listOf(
            "每项分子是上一项分子加分母，分母是上一项分子",
            "每项分子是上一项分子减分母的绝对值，分母是上一项分子",
            "每一项先求倒数，然后整体加1得到下一项",
            "下一项的分子=前一项的分子+(分母*2)，分母=前一项的分子+分母",
            "下一项的分母=分子+(分母*2)，分子=前一项的分子+分母",
        )[type]
    return terms(pairs, "分母分子递推，${description}，首项为${pairs[0].first}/${pairs[0].second}")
}

private fun LegacySequenceGenerator.operationFraction(): FractionTerms {
    var a = rounded(3, 5)
    var b = rounded(2, 7)
    var k = rounded(1, 3)
    val reduced =
        List(6) {
            fraction(a, b).also {
                val next = simplify(a * k, b * (k + 1))
                a = next.first
                b = next.second
                k++
            }
        }
    return FractionTerms(reduced, reduced, "分数间做商")
}
