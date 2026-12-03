package astraploy.reasoning

import astraploy.platform.v93RandomSort
import kotlin.math.ceil
import kotlin.math.pow
import kotlin.math.sqrt

internal data class MechanicalTerms(
    val numbers: List<Double>,
    val formula: String,
    val family: String,
    val type: Int = 0,
    val adjustment: Int = 0,
    val step: Int = 0,
    val reversed: Boolean = false,
)

internal fun LegacySequenceGenerator.mechanicalQuestion(): LegacySequence {
    val v = random() * 3.5
    val terms =
        when {
            v <= 1 -> digitSums()
            v <= 1.5 -> remainders()
            v <= 2.5 -> internalOperations()
            else -> mechanicalGroups()
        }
    if (terms == null) {
        val options = mutableListOf("678", "679", "677", "680")
        v93RandomSort(options, random)
        return LegacySequence(
            listOf("123", "234", "345", "456", "567"),
            "678",
            "这是一个简单的数列",
            options,
        )
    }
    return LegacySequence(
        terms.numbers.dropLast(1).map { it.display() },
        terms.numbers.last().display(),
        terms.formula,
        mechanicalOptions(terms),
    )
}

private fun LegacySequenceGenerator.uniqueSix(generate: (Int) -> Int?): List<Double> {
    val values = linkedSetOf<Int>()
    while (values.size < 6) generate(values.size)?.let(values::add)
    return values.map(Int::toDouble)
}

private fun LegacySequenceGenerator.targetSum(sum: Int): Int {
    while (true) {
        val chance = random()
        val width =
            when {
                chance < .1 -> 1
                chance < .25 -> 2
                chance < .85 -> 3
                else -> 4
            }
        if (width == 1) {
            if (sum <= 9) return sum
            continue
        }
        if (width == 2 && sum > 17) continue
        var remaining = sum
        var number = 0
        repeat(width - 1) { i ->
            val digit = rounded(if (i == 0) 1 else 0, minOf(9, remaining - (width - 1 - i)))
            remaining -= digit
            number = number * 10 + digit
        }
        if (remaining in 1..9) return number * 10 + remaining
    }
}

private fun LegacySequenceGenerator.digitSums(): MechanicalTerms? {
    if (random() < .5) {
        val total = rounded(8, 20)
        return MechanicalTerms(uniqueSix { targetSum(total) }, "数列中每个数的数位和都等于$total", "sum")
    }
    val d = pick(listOf(-2, -1, 1, 2, 3))
    val first =
        when (d) {
            3 -> rounded(6, 15)
            -2 -> rounded(15, 20)
            -1 -> rounded(12, 17)
            else -> rounded(8, 18)
        }
    val max =
        when (d) {
            3 -> 52
            -1,
            -2 -> 20
            1 -> 30
            else -> 48
        }
    if (first + 5 * d !in 4..max) return null
    val seq = mutableListOf<Double>()
    for (i in 0..5) {
        var attempts = 0
        while (attempts++ < 50 && seq.size == i) {
            val n = targetSum(first + i * d).toDouble()
            if (n !in seq) seq += n
        }
        if (seq.size == i) return null
    }
    return MechanicalTerms(seq, "数列中每个数的数位和形成等差数列，公差为$d", "sum")
}

private fun LegacySequenceGenerator.remainders(): MechanicalTerms {
    val type = index(5)
    val divisor = if (type == 3) 4 else 3
    val fixed = if (type == 0 || type == 3) index(divisor) else 0
    fun withRemainder(remainder: Int): Int {
        val v = random()
        val range =
            when {
                v < .1 -> 10..99
                v < .2 -> 1000..9999
                else -> 100..999
            }
        var n: Int
        do {
            n = rounded(range.first, range.last)
        } while (n % divisor != remainder)
        return n
    }
    val seq = uniqueSix { i ->
        when (type) {
            2 -> 9 * rounded(11, 111)
            4 -> 8 * rounded(11, 111)
            1 -> withRemainder(i % 3)
            else -> withRemainder(fixed)
        }
    }
    val rule =
        when (type) {
            0,
            3 -> "数列中的每个数除以${divisor}都余$fixed"
            1 -> "数列中的数除以3的余数循环出现：0、1、2"
            2 -> "数列中的每个数都能被9整除"
            else -> "数列中的每个数都能被8整除"
        }
    return MechanicalTerms(seq, rule, "remainder", type)
}

private fun LegacySequenceGenerator.internalOperations(): MechanicalTerms {
    val type = index(6)
    fun result(seq: List<Double>, rule: String) = MechanicalTerms(seq, rule, "internal", type)
    return when (type) {
        0 -> {
            val pos = index(3)
            val k = pick(listOf(0, 0, 0, 0, 0, -1, -1, 1, 1, -2))
            val seq = uniqueSix {
                val a = rounded(if (pos == 0) 0 else 1, 9)
                val b = rounded(0, 9)
                val digit = (a + b + k + 10) % 10
                when (pos) {
                    0 -> if (digit > 0) digit * 100 + a * 10 + b else null
                    1 -> a * 100 + digit * 10 + b
                    else -> a * 100 + b * 10 + digit
                }
            }
            result(seq, "${listOf("百","十","个")[pos]}位数是其他两位数之和${if(k!=0) "加上$k" else ""}（超过10取个位）")
        }
        1 -> {
            val ones = random() < .5
            val seq = uniqueSix {
                val a = rounded(1, 9)
                val b = rounded(0, 9)
                val p = a * b % 10
                if (ones) a * 100 + b * 10 + p else a * 100 + p * 10 + b
            }
            result(seq, if (ones) "个位数是前两位数之积的个位数" else "十位数是其他两位数之积的个位数")
        }
        2 -> {
            val pos = pick(listOf("个十百千", "个千百十", "个百十千"))
            val seq = uniqueSix {
                val a = rounded(0, 9)
                val b = rounded(0, 9)
                var c: Int
                var d: Int
                var tries = 0
                do {
                    c = rounded(0, 9)
                    d = a + b - c
                    tries++
                } while (d !in 0..9 && tries < 50)
                if (d in 1..9) 1000 * a + 100 * b + 10 * c + d else null
            }
            result(seq, "${pos[0]}位+${pos[1]}位=${pos[2]}位+${pos[3]}位")
        }
        3 -> {
            val k = index(3)
            val decimal = random() < .3
            val seq = uniqueSix {
                val a = rounded(1, 9)
                val b = rounded(1, 9)
                1000 * a + 100 * b + a * b + k
            }
            result(
                if (decimal) seq.map { it / 100.0 } else seq,
                (if (decimal) "前两位和后两位用小数点隔开，" else "") + "后两位是前两位之积（不足补0）加上$k",
            )
        }
        4 -> {
            var previous = -1
            var repeats = 0
            val seq = uniqueSix {
                val a = rounded(2, 9)
                var p: Int
                do {
                    p = rounded(0, if (a == 2) 5 else 3)
                    repeats = if (p == previous) repeats + 1 else 0
                } while (repeats >= 2)
                previous = p
                100 * a + 10 * p + a.toDouble().pow(p).toInt() % 10
            }
            result(seq, "个位是百位的十位次幂的个位数")
        }
        else -> {
            val reverse = random() < .3
            val start = rounded(15, 25)
            val step = rounded(-2, 3)
            val seq = uniqueSix { i ->
                val half = 10 * rounded(if (reverse) 0 else 1, 9) + rounded(0, 9)
                val other = half + start + i * step
                when {
                    reverse && other in 10..99 -> other * 100 + half
                    !reverse && other in 0..99 -> half * 100 + other
                    else -> null
                }
            }
            val rule = (if (reverse) "前两位是后两位" else "后两位是前两位") + "加上调整数，调整数从${start}开始，每次增加$step"
            MechanicalTerms(seq, rule, "internal", type, start, step, reverse)
        }
    }
}

private fun LegacySequenceGenerator.mechanicalGroups(): MechanicalTerms {
    val r = random() * 7
    val terms: Pair<List<Int>, String>
    fun concat(a: Int, b: Int) = if (b < 0) a else "$a$b".toInt()
    fun zip(a: List<Int>, b: List<Int>) = a.zip(b, ::concat)
    fun second(a: Int, d: Int, step: Int) = List(6) { i -> a + i * d + step * i * (i - 1) / 2 }
    fun squaresFrom(min: Int) = squares(ceil(sqrt(min.toDouble())).toInt(), 6)
    fun geometric(a: Int, q: Int) = List(6) { a * q.toDouble().pow(it).toInt() }
    fun name(geo: Boolean, a: Int, d: Int, q: Int) =
        "首项为${a}、公${if(geo) "比为${q}的等比" else "差为${d}的等差"}数列"
    terms =
        when {
            r <= 1 -> {
                val haveGeo = random() < .7
                val leftGeo = haveGeo && random() < .5
                val rightGeo = haveGeo && !leftGeo
                val a = if (leftGeo) rounded(2, 4) else rounded(28, 50)
                val d = rounded(-2, 5)
                val q = rounded(2, 3)
                val b = if (rightGeo) rounded(2, 4) else rounded(1, 50)
                val e = rounded(-5, 5)
                val p = rounded(2, 4)
                zip(
                    if (leftGeo) geometric(a, q) else arithmetic(a, d, 6),
                    if (rightGeo) geometric(b, p) else arithmetic(b, e, 6),
                ) to "前半部分是${name(leftGeo,a,d,q)}，后半部分是${name(rightGeo,b,e,p)}"
            }
            r <= 2 -> {
                val front = random() < .5
                val k = rounded(0, 3)
                val prime = primes.take(6).map { it + k }
                val other = composites.take(6)
                if (front) zip(prime, other) to "前半部分是质数列加上${k}，后半部分是合数列"
                else zip(other, prime) to "前半部分是合数列，后半部分是质数列加上$k"
            }
            r <= 3 -> {
                val composite = random() < .5
                val min = if (rounded(2, 3) == 2) rounded(2, 8) else rounded(9, 20)
                val diffs = primes.filter { it >= min }
                val seq = mutableListOf(rounded(2, 20))
                repeat(5) { seq += seq.last() + diffs[it] }
                val fib = mutableListOf(rounded(3, 13))
                fib += rounded(fib[0] + 2, fib[0] + 8)
                repeat(4) { fib += fib.last() + fib[fib.size - 2] }
                val label = if (composite) "合数列" else "质数列"
                if (random() < .5) zip(seq, fib) to "前半部分做差后是${label}，后半部分是斐波那契数列"
                else zip(fib, seq) to "前半部分是斐波那契数列，后半部分做差后是$label"
            }
            r <= 4.5 -> {
                val a = rounded(2, 5)
                val k = rounded(1, 3)
                val d = rounded(-2, 2)
                val b = rounded(1, 20)
                val e = rounded(2, 5)
                zip(List(6) { (a + it) * (a + it) + k + it * d }, arithmetic(b, e, 6)) to
                    "前半部分是从${a}开始的平方数列加上首项为${k}、公差为${d}的等差数列，后半部分是首项为${b}、公差为${e}的等差数列"
            }
            r <= 6 -> {
                val a = rounded(1, 20)
                val d = rounded(2, 5)
                val step = rounded(1, 3)
                val b = rounded(1, 5)
                val k = index(3) - 1
                zip(second(a, d, step), squaresFrom(b).map { it + k }) to
                    "前半部分是二级数列（差分后是首项为${d}、公差为${step}的等差数列），后半部分是完全平方数列${if(k==0) "" else "加上$k"}"
            }
            else -> {
                val square = random() < .5
                val arith = random() < .5
                val x = rounded(2, 5)
                val a = rounded(1, 20)
                val d = rounded(2, 5)
                val step = rounded(1, 3)
                val b = rounded(10, 30)
                val e = rounded(2, 5)
                val y = rounded(1, 4)
                val left = if (square) squares(x, 6) else second(a, d, step)
                val right = if (arith) arithmetic(b, e, 6) else squaresFrom(y)
                List(6) {
                    if (it % 2 == 0) concat(left[it], right[it]) else concat(right[it], left[it])
                } to
                    "交叉型分组：奇数项的前半部分是${if(square) "平方数列" else "二级数列"}，后半部分是${if(arith) "等差数列" else "完全平方数列"}，偶数项反之"
            }
        }
    return MechanicalTerms(terms.first.map(Int::toDouble), terms.second, "group")
}
