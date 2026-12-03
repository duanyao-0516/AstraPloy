package astraploy.reasoning

import kotlin.math.floor
import kotlin.math.pow

internal fun ReasoningEngine.multiLevel(): ReasoningQuestion {
    if (random() < .2) return threeLevels()
    val operation = integer(0, 2)
    val kind = integer(0, 3)
    val base = when (kind) {
        0 -> primes.take(7)
        1 -> composites.take(7)
        2 -> {
            val step = integer(1, 4)
            arithmetic(integer(1, 5), step, 7)
        }
        else -> listOf(1, 2, 3, 5, 8, 13, 21)
    }
    val first = integer(1, 10)
    val values: List<Int>
    val explanation: String
    when (operation) {
        0 -> {
            values = base.runningFold(first, Int::plus)
            val diff = values.zipWithNext { a, b -> b - a }.take(5)
            explanation = "【二级数列-做差】相邻两项相减得到差值数列，差值数列有特殊规律。\n原数列：${values.take(6).numbers()}...\n差值（后项-前项）：${diff.numbers()}...\n差值规律：这是${baseNames[kind]}\n验证：${values[0]}+${diff[0]}=${values[1]}，${values[1]}+${diff[1]}=${values[2]}..."
        }
        1 -> {
            values = mutableListOf(first, first + integer(2, 5)).apply {
                for (i in 2..6) add(base[i - 1] - last())
            }
            val sums = values.zipWithNext(Int::plus).take(5)
            explanation = "【二级数列-做和】相邻两项相加得到和值数列，和值有规律。\n原数列：${values.take(6).numbers()}...\n和值（相邻两项之和）：${sums.numbers()}...\n验证：${values[0]}+${values[1]}=${sums[0]}，${values[1]}+${values[2]}=${sums[1]}..."
        }
        else -> {
            values = mutableListOf(integer(2, 4)).apply {
                for (i in 0 until 6) {
                    val product = last() * base[i]
                    if (!valid(product) || product == 0) return multiLevel()
                    add(product)
                }
            }
            val ratios = values.zipWithNext { a, b -> b / a }.take(5)
            explanation = "【二级数列-做商】相邻两项相除得到商值数列，商值有规律。\n原数列：${values.take(6).numbers()}...\n商值（后项÷前项）：${ratios.numbers()}...\n商值规律：这是${baseNames[kind]}\n验证：${values[0]}×${ratios[0]}=${values[1]}，${values[1]}×${ratios[1]}=${values[2]}..."
        }
    }
    return sequence(values.take(7), explanation)
}

private fun ReasoningEngine.threeLevels(): ReasoningQuestion {
    if (integer(0, 1) == 0) {
        val kind = integer(0, 2)
        val base = when (kind) {
            0 -> {
                val step = integer(1, 3)
                arithmetic(integer(1, 5), step, 6)
            }
            1 -> primes.take(6)
            else -> squares(1, 6)
        }
        val firstDifferences = base.runningFold(integer(1, 5), Int::plus)
        val values = firstDifferences.runningFold(integer(1, 10), Int::plus)
        val diff = values.zipWithNext { a, b -> b - a }.take(5)
        val second = diff.zipWithNext { a, b -> b - a }.take(4)
        val name = listOf("等差数列", "质数列", "平方数列")[kind]
        return sequence(values, "【三级数列-做差】需要做两次差才能找到规律。\n原数列：${values.take(6).numbers()}...\n第一次做差：${diff.numbers()}...\n第二次做差：${second.numbers()}... → 这是$name\n规律：第二次做差后的数列有规律，反推得到原数列")
    }
    val sums = arithmetic(integer(1, 5), integer(1, 3), 7).zipWithNext(Int::plus)
    val values = sums.runningFold(integer(1, 10)) { previous, sum -> sum - previous }
    val diff = values.zipWithNext { a, b -> b - a }.take(5)
    return sequence(values, "【三级数列-做差做和】先做差，再做和找到规律。\n原数列：${values.take(6).numbers()}...\n第一次做差：${diff.numbers()}...\n相邻差值相加：${diff.zipWithNext(Int::plus).numbers()}... → 形成等差数列")
}

internal fun ReasoningEngine.powers(): ReasoningQuestion {
    val kind = integer(0, 3)
    val base = when (kind) {
        0 -> primes.take(6)
        1 -> composites.take(6)
        2 -> arithmetic(1, integer(1, 3), 6)
        else -> listOf(1, 2, 3, 5, 8, 13)
    }
    val preview = base.take(4).numbers()
    fun examples(show: (Int, Int) -> String) = base.take(3).mapIndexed(show).joinToString("，")
    val name = baseNames[kind]
    val values: List<Int>
    val formula: String
    when (integer(0, 7)) {
        0 -> {
            val offset = integer(-5, 5)
            val suffix = if (offset == 0) "" else signed(offset)
            values = base.map { it * it + offset }
            formula = "【幂次数列-平方】基数为($preview...)，这是${name}。各项平方${suffix}得到结果。\n计算过程：" + examples { i, n -> "${n}²$suffix=${values[i]}" } + "..."
        }
        1 -> {
            if (base.any { it > 8 }) return powers()
            val change = integer(-3, 3)
            val suffix = if (change == 0) "" else signed(change)
            values = base.map { it * it * it + change }
            formula = "【幂次数列-立方】基数为($preview...)，各项立方${suffix}。\n计算过程：" + examples { i, n -> "${n}³$suffix=${values[i]}" } + "..."
        }
        2 -> {
            val change = integer(-3, 3)
            values = base.mapIndexed { i, n -> n * n + change + i }
            formula = "【幂次数列-变形平方】基数为($preview...)，各项平方后加递增数($change, ${change + 1}, ${change + 2}...)。\n计算过程：" + examples { i, n -> "${n}²+${change + i}=${values[i]}" } + "..."
        }
        3 -> {
            val sign = if (integer(0, 1) == 0) 1 else -1
            val op = if (sign == 1) "+" else "-"
            values = base.map { it * it + sign * it }
            formula = "【幂次数列-混合】每项 = n² $op n，其中n取自$name($preview...)。\n计算过程：" + examples { i, n -> "${n}²$op$n=${values[i]}" } + "..."
        }
        4 -> {
            values = base.mapIndexed { i, n -> n * n - (i + 1) }
            formula = "【幂次数列-递减修正】基数为($preview...)，各项平方后减去位置序号(1, 2, 3...)。\n计算过程：" + examples { i, n -> "${n}²-${i + 1}=${values[i]}" } + "..."
        }
        5 -> {
            val start = integer(-2, 2) + integer(1, 4)
            values = squares(start, 6)
            formula = "【幂次数列-连续平方】这是连续整数的平方：($start)², (${start + 1})², (${start + 2})²...\n即 ${values.take(4).numbers()}..."
        }
        6 -> {
            val radix = integer(2, 3)
            val sign = if (random() < .5) 1 else -1
            val op = if (sign == 1) "+" else "-"
            values = base.map { (radix.toDouble().pow(it) + sign * it).toInt() }
            if (values.any { !valid(it) }) return powers()
            formula = "【幂次数列-复合幂次】基数取自$name($preview...)。\n公式：$radix^n $op n\n计算过程：" + examples { i, n -> "$radix^$n $op $n=${radix.toDouble().pow(n).toInt()}$op$n=${values[i]}" } + "..."
        }
        else -> {
            val sign = if (random() < .5) 1 else -1
            val op = if (sign == 1) "+" else "-"
            values = base.map { it * it + 2 * sign * it }
            formula = "【幂次数列-平方变形】基数为($preview...)，这是${name}。\n公式：n² $op 2n\n计算过程：" + examples { i, n -> "${n}² $op 2×$n=${n * n}$op${2 * n}=${values[i]}" } + "..."
        }
    }
    return sequence(values, formula)
}

internal fun ReasoningEngine.recurrence(): ReasoningQuestion {
    if (random() < .2) return threeTerm()
    val rule = integer(0, 7)
    val factor = integer(2, 3)
    val offset = integer(-2, 2)
    val first: Int
    var second: Int
    when (rule) {
        0 -> {
            val parity = integer(0, 1)
            first = 2 * integer(2, 8) + parity
            second = 2 * integer(2, 8) + parity
        }
        4 -> {
            first = integer(2, 6)
            second = integer(1, first * first - 1)
        }
        else -> {
            first = integer(1, 10)
            do { second = integer(1, 10) } while (second == first)
        }
    }
    val values = mutableListOf(first, second)
    repeat(4) {
        val a = values[values.lastIndex - 1]
        val b = values.last()
        val next = when (rule) {
            0 -> {
                if ((a + b) % 2 != 0) return recurrence()
                (a + b) / 2 + offset
            }
            1 -> (b - a) * offset
            2 -> 2 * a - b
            3 -> (a + b) * factor
            4 -> a * a - b
            5 -> 3 * a - b
            6 -> 2 * a + b
            else -> (a + b) % 10 + 10
        }
        if (!valid(next)) return recurrence()
        values.add(next)
    }
    val description = listOf("(a+b)/2" + if (offset == 0) "" else signed(offset), "(b-a)×n", "2a-b", "(a+b)×$factor", "a²-b", "3a-b", "2a+b", "(a+b)的个位+10")[rule]
    return sequence(values, "【递推数列】每一项由前两项(a, b)运算得出。规律：c = ${description}。例：${first}和${second}→${values[2]}")
}

private fun ReasoningEngine.threeTerm(): ReasoningQuestion {
    val rule = integer(0, 7)
    val values = MutableList(3) { integer(1, 5) }
    repeat(4) {
        val (a, b, c) = values.takeLast(3)
        val next = when (rule) {
            0 -> a + b + c
            1 -> a + b - c
            2 -> 2 * a + b - c
            3 -> a + 2 * b - c
            4 -> a * b + c
            5 -> a * b - c
            6 -> a * a + b - c
            else -> floor((a + b + c) / 2.0 + .5).toInt()
        }
        if (!valid(next)) return threeTerm()
        values.add(next)
    }
    val description = listOf("a+b+c", "a+b-c", "2a+b-c", "a+2b-c", "a×b+c", "a×b-c", "a²+b-c", "(a+b+c)/2")[rule]
    return sequence(values, "【三项递推】每一项由前三项(a, b, c)运算得出。规律：d = ${description}。例：${values[0]}、${values[1]}、${values[2]}→${values[3]}")
}
