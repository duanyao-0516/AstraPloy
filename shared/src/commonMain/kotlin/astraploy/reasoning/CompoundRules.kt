package astraploy.reasoning

import kotlin.math.abs

internal fun ReasoningEngine.factorSequences(): ReasoningQuestion {
    var leftType: Int
    var rightType: Int
    do {
        leftType = integer(0, 3)
        rightType = integer(0, 3)
    } while (leftType == rightType && leftType != 3)
    fun build(kind: Int, left: Boolean) = when (kind) {
        0 -> primes.take(6)
        1 -> composites.take(6)
        2 -> arithmetic(integer(1, 5), integer(1, 3), 6)
        else -> if (left) generateSequence(integer(1, 3)) { it * 2 }.take(6).toList() else listOf(1, 1, 2, 3, 5, 8)
    }
    val a = build(leftType, true)
    val b = build(rightType, false)
    val multiply = random() < .4
    val values = a.zip(b) { x, y -> if (multiply) x * y else x + y }
    val operator = if (multiply) "×" else "+"
    val verb = if (multiply) "相乘" else "相加"
    val firstName = if (leftType == 3) "geometric" else baseNames[leftType]
    val examples = (0..2).joinToString("，") { "${a[it]}$operator${b[it]}=${values[it]}" }
    return sequence(values, "【因数分解】每一项可以分解为两个数列对应项${verb}的结果：\n数列A（$firstName）：${a.take(5).numbers()}...\n数列B（${baseNames[rightType]}）：${b.take(5).numbers()}...\n计算过程：$examples...")
}

private fun fraction(numerator: Int, denominator: Int): String {
    var a = abs(numerator)
    var b = abs(denominator)
    while (b != 0) {
        val remainder = a % b
        a = b
        b = remainder
    }
    val n = numerator / a
    val d = denominator / a
    return if (d == 1) n.toString() else "$n/$d"
}

internal fun ReasoningEngine.fractions(): ReasoningQuestion {
    val values = mutableListOf<String>()
    val formula: String
    when (integer(0, 2)) {
        0 -> {
            val numeratorType = integer(0, 2)
            val denominatorType = (numeratorType + 1 + integer(0, 1)) % 3
            val top = when (numeratorType) {
                0 -> arithmetic(integer(1, 3), integer(1, 3), 6)
                1 -> primes.take(6)
                else -> squares(1, 6)
            }
            val bottom = when (denominatorType) {
                0 -> arithmetic(integer(3, 5), integer(1, 2), 6)
                1 -> primes.take(6)
                else -> squares(2, 6)
            }.map { maxOf(it, 2) }
            values += top.zip(bottom, ::fraction)
            val kinds = listOf("等差数列", "质数列", "平方数列")
            formula = "【分数数列-分离规律】分子和分母分别遵循独立的数列规律。\n分子数列：${top.numbers()} → ${kinds[numeratorType]}\n分母数列：${bottom.numbers()} → ${kinds[denominatorType]}"
        }
        1 -> {
            var numerator = integer(1, 4)
            var denominator = integer(numerator + 1, numerator + 4)
            val first = numerator
            val second = denominator
            repeat(6) {
                values += fraction(numerator, denominator)
                val next = numerator + denominator
                denominator = numerator
                numerator = next
            }
            formula = "【分数数列-递推规律】每一项的分子分母由前一项推导得出。\n规则：下一项分子 = 当前分子 + 当前分母，下一项分母 = 当前分子\n示例：$first/$second → ${first + second}/$first（分子=$first+$second=${first + second}，分母=$first）"
        }
        else -> {
            val a = arithmetic(integer(1, 3), integer(1, 2), 6)
            val b = arithmetic(integer(3, 5), integer(1, 2), 6)
            values += a.indices.map { if (it % 2 == 0) fraction(a[it], b[it]) else fraction(b[it], a[it]) }
            formula = "【分数数列-交替规律】分子和分母交替取自两个数列。\n规律一：${a.numbers()}（等差数列）\n规律二：${b.numbers()}（等差数列）\n奇数项分子取规律一，偶数项分子取规律二"
        }
    }
    val position = if (random() < .6) values.lastIndex else integer(2, values.size - 2)
    val answer = values[position]
    val top = answer.substringBefore('/').toInt()
    val bottom = answer.substringAfter('/', "1").toInt()
    val options = linkedSetOf(answer)
    while (options.size < 4) {
        var n = top
        var d = bottom
        when (integer(0, 2)) {
            0 -> n += integer(-2, 2)
            1 -> d += integer(-2, 2)
            else -> { n += integer(-1, 1); d += integer(-1, 1) }
        }
        if (n > 0 && d > 0) options.add(fraction(n, d))
    }
    return ReasoningQuestion(values.mapIndexed { i, value -> if (i == position) "?" else value }, position, answer, shuffled(options), formula)
}

private fun digitsOf(n: Int) = listOf(n / 100, n / 10 % 10, n % 10)
private val bySum by lazy { (100..999).groupBy { digitsOf(it).sum() } }
private val byProduct by lazy { (100..999).groupBy { digitsOf(it).reduce(Int::times) } }
private val bySquareSum by lazy { (100..999).groupBy { digitsOf(it).sumOf { digit -> digit * digit } } }

internal fun ReasoningEngine.digits(): ReasoningQuestion {
    val values: List<Int>
    val formula: String
    when (integer(0, 5)) {
        0 -> {
            val sum = integer(10, 18)
            values = shuffled(bySum.getValue(sum)).take(6)
            formula = "【机械划分-数位和】每个数的各位数字相加都等于$sum"
        }
        1 -> {
            val divisor = if (integer(0, 1) == 0) 3 else 4
            val remainder = integer(0, divisor - 1)
            val numbers = linkedSetOf<Int>()
            while (numbers.size < 6) {
                val n = integer(100, 999)
                if (n % divisor == remainder) numbers.add(n)
            }
            values = numbers.toList()
            formula = "【机械划分-余数规律】每个数除以${divisor}的余数都是$remainder"
        }
        2 -> {
            val target = integer(0, 2)
            val op = integer(0, 2)
            val positions = listOf("百位", "十位", "个位")
            val remaining = (0..2).filter { it != target }
            val (a, b) = remaining
            val symbol = listOf("+", "-", "*")[op]
            values = (100..599).asSequence().filter {
                val ds = digitsOf(it)
                val value = when (op) { 0 -> ds[a] + ds[b]; 1 -> abs(ds[a] - ds[b]); else -> ds[a] * ds[b] }
                value % 10 == ds[target]
            }.take(6).toList()
            if (values.size < 6) return digits()
            val first = digitsOf(values.first())
            formula = "【机械划分-数位重组】${positions[target]}是其他两位的${listOf("和", "差", "积")[op]}的个位数。\n例如：${values.first()} → ${positions[a]}$symbol${positions[b]}=${first[a]}$symbol${first[b]}=${first[target]}"
        }
        3 -> {
            val a = integer(10, 30)
            val da = integer(2, 5)
            val b = integer(10, 50)
            val db = integer(2, 5)
            values = List(6) { (a + it * da) * 100 + b + it * db }
            formula = "【机械划分-分组】前两位是等差数列(首项$a，公差$da)，后两位是等差数列(首项$b，公差$db)"
        }
        4 -> {
            val product = integer(8, 24)
            val candidates = byProduct[product].orEmpty()
            if (candidates.size < 6) return digits()
            values = shuffled(candidates).take(6)
            formula = "【机械划分-数位乘积】每个数的各位数字相乘都等于${product}。\n例如：${values.first()} → ${digitsOf(values.first()).joinToString("×")} = $product"
        }
        else -> {
            val sum = integer(10, 30)
            val candidates = bySquareSum[sum].orEmpty()
            if (candidates.size < 6) return digits()
            values = shuffled(candidates).take(6)
            formula = "【机械划分-数位平方和】每个数的各位数字的平方和都等于${sum}。\n例如：${values.first()} → ${digitsOf(values.first()).joinToString("+") { "${it}²" }}=$sum"
        }
    }
    return sequence(values, formula)
}

internal fun ReasoningEngine.interleaved(): ReasoningQuestion {
    val values = mutableListOf<Int>()
    val formula: String
    when (integer(0, 2)) {
        0 -> {
            val a = arithmetic(integer(1, 10), integer(2, 5), 4)
            val b = arithmetic(integer(10, 20), integer(-3, -1), 4)
            for (i in a.indices) { values.add(a[i]); values.add(b[i]) }
            formula = "【多重数列-交叉】奇数位置和偶数位置分别形成独立的数列规律。\n奇数位置（第1,3,5,7项）：${a.numbers()} → 首项${a[0]}，公差${a[1] - a[0]}的等差数列\n偶数位置（第2,4,6,8项）：${b.numbers()} → 首项${b[0]}，公差${b[1] - b[0]}的等差数列"
        }
        1 -> if (integer(0, 1) == 0) {
            val rule = integer(0, 2)
            val targets = arithmetic(integer(10, 20), integer(2, 5), 4)
            for (target in targets) {
                val a = when (rule) {
                    0 -> integer(1, target - 1)
                    1 -> target + integer(1, 10)
                    else -> pick(factors(target))
                }
                val b = when (rule) { 0 -> target - a; 1 -> a - target; else -> target / a }
                values.add(a)
                values.add(b)
            }
            val op = listOf("和", "差", "积")[rule]
            val groups = values.chunked(2).mapIndexed { i, p -> "(${p.numbers()})→${targets[i]}" }
            formula = "【多重数列-两两分组】将数列两两分组，每组两数的${op}形成规律。\n分组：${groups.joinToString("，")}\n每组$op：${targets.numbers()} → 首项${targets[0]}，公差${targets[1] - targets[0]}的等差数列"
        } else {
            val innerStep = integer(1, 3)
            val start = integer(1, 10)
            val groupStep = integer(2, 5)
            val groups = List(3) { arithmetic(start + it * groupStep, innerStep, 3) }
            values += groups.flatten()
            formula = "【多重数列-三三分组】将数列三个一组划分，观察每组内部和组间的规律。\n分组：${groups.joinToString("，") { "(${it.numbers()})" }}\n组内规律：每组内是公差为${innerStep}的等差数列\n组间规律：各组首项${groups.map { it.first() }.numbers()}，公差为$groupStep"
        }
        else -> {
            val a = primes.take(4)
            val b = squares(1, 4)
            for (i in a.indices) { values.add(a[i]); values.add(b[i]) }
            formula = "【多重数列-奇偶分离】奇数位置和偶数位置分别是不同类型的数列。\n奇数位置（第1,3,5,7项）：${a.numbers()} → 质数列（只能被1和自身整除）\n偶数位置（第2,4,6,8项）：${b.numbers()} → 平方数列（1², 2², 3², 4²...）"
        }
    }
    return sequence(values, formula)
}
