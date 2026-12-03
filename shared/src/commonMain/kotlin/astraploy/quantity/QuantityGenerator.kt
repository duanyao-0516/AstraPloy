package astraploy.quantity

import kotlin.math.ceil
import kotlin.math.floor
import kotlin.random.Random

internal data class QuantityQuestion(
    val type: String, val content: String, val options: List<String>, val correctOption: Int,
    val explanation: String, val hint: String,
)
internal class MissingQuantityGenerator : Exception("归档缺少固定位置题的生成方法")

internal class QuantityGenerator(val random: () -> Double = { Random.nextDouble() }) {
    fun draw(low: Int, high: Number): Int = floor(random() * (high.toDouble() - low + 1)).toInt() + low
    fun <T> pick(choices: List<T>): T = choices[floor(random() * choices.size).toInt()]
    fun name() = pick(listOf("小明","小红","小李","小张","老王","小陈","小刘","小吴","小赵","小孙"))
    fun fruit() = pick(listOf("苹果","香蕉","橙子","梨","西瓜","葡萄","菠萝","草莓","柚子","樱桃"))
    fun book() = pick(listOf("数学之美","时间简史","人类简史","万物简史","三体","围城","红楼梦","西游记","算法导论","哈利波特"))
    fun options(answer: Number): List<String> {
        val value = answer.toDouble()
        val range = when {
            value <= 10 -> 1 to 20
            value <= 100 -> maxOf(1,floor(0.5 * value).toInt()) to ceil(1.5 * value).toInt()
            value <= 1000 -> maxOf(1,floor(0.7 * value).toInt()) to ceil(1.3 * value).toInt()
            else -> maxOf(1,floor(0.8 * value).toInt()) to ceil(1.2 * value).toInt()
        }
        val options = mutableListOf(quantityNumber(value))
        while (options.size < 4) {
            val next = draw(range.first,range.second).toString()
            if (next !in options) options += next
        }
        for (i in options.lastIndex downTo 1) {
            val j = draw(0,i); val old = options[j]; options[j] = options[i]; options[i] = old
        }
        return options
    }
    fun batch(): List<QuantityQuestion> = List(10) {
        val value = random()
        var upper = 0.0
        val type = (0 until 12).firstOrNull { upper += 0.05; value < upper } ?: 12
        next(type)
    }
    fun next(type: Int): QuantityQuestion = when (type) {
        0 -> basicPermutation(); 1 -> basicCombination(); 2 -> circularPermutation(); 3 -> repeatedPermutation()
        4 -> averageGrouping(); 5 -> fixedPositionPermutation(); 6 -> nonadjacent(); 7 -> coloring()
        8 -> derangement(); 9 -> dutyArrangement(); 10 -> pathCounting(); 11 -> multisetPermutation()
        12 -> when (val nested = floor(random() * 13).toInt()) {
            // v93 calls generateFixedPositionProblem here, which is absent from the archive.
            5 -> throw MissingQuantityGenerator()
            10 -> position(); 11 -> separation(); 12 -> dictionaryOrder(); else -> next(nested)
        }
        else -> error("Unknown permutation category")
    }
}
internal fun factorial(n: Int): Long = (2..n).fold(1L) { product,i -> product*i }
internal fun power(base: Number,exponent: Int): Long = (1..exponent).fold(1L) { product,_ -> product * base.toLong() }
internal fun permutations(n: Int,m: Int): Long = if (n < m) 0 else (n - m + 1..n).fold(1L) { product,i -> product*i }
internal fun combinations(n: Int,m: Int): Long {
    if (n < m) return 0
    var value = 1L
    for (i in 1..minOf(m,n-m)) value = value*(n-i+1)/i
    return value
}
internal fun stirling(n: Int,m: Int): Long = when { n == m -> 1; m == 0 || m > n -> 0; m == 1 -> factorial(n-1); else -> (n-1)*stirling(n-1,m) + stirling(n-1,m-1) }

internal fun kth(digits: List<Int>,rank: Int): List<Int> {
    val remaining = digits.toMutableList()
    var index = rank-1
    return List(digits.size) {
        val block = factorial(remaining.size-1).toInt()
        val value = remaining.removeAt(index/block); index %= block; value
    }
}
internal fun dictionaryExplanation(permutation: List<Int>,digits: List<Int>) = buildString {
    val remaining = digits.toMutableList()
    permutation.forEachIndexed { i,digit ->
        val rank = remaining.indexOf(digit)
        append("\n   第${i+1}位是${digit}，比它小的数字有${rank}个，贡献${rank*factorial(remaining.size-1)}个排列")
        remaining.removeAt(rank)
    }
}

internal fun quantityNumber(number: Double): String = if (number == number.toLong().toDouble()) number.toLong().toString() else number.toString()
