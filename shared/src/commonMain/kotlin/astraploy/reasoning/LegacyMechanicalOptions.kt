package astraploy.reasoning

import astraploy.platform.v93RandomSort
import kotlin.math.pow

internal fun LegacySequenceGenerator.mechanicalOptions(terms: MechanicalTerms): List<String> {
    val value = terms.numbers.last()
    val answer = value.toInt()
    val options = linkedSetOf(value.display())
    fun add(n: Int) {
        options += n.toString()
    }
    fun sign() = if (random() < .5) 1 else -1
    fun untilValid(low: Int, high: Int, accept: (Int) -> Boolean): Int {
        var n: Int
        do {
            n = rounded(low, high)
        } while (!accept(n))
        return n
    }
    fun power10(n: Int) = 10.0.pow(n).toInt()
    fun digitSum(n: Int) = n.toString().sumOf { it.digitToInt() }
    when (terms.family) {
        "internal" -> {
            val digits = value.display().map { it.digitToIntOrNull() ?: -1 }
            val a = digits.first()
            val b = digits.getOrElse(1) { -1 }
            val c = digits.getOrElse(2) { -1 }
            when (terms.type) {
                0 -> {
                    val target =
                        when {
                            a == (b + c) % 10 -> 0
                            b == (a + c) % 10 -> 1
                            else -> 2
                        }
                    for (i in listOf(target, (0..2).first { it != target })) {
                        val changed = digits.toMutableList()
                        changed[i] = (changed[i] + 1) % 10
                        if (changed[0] != 0) add(changed.joinToString("").toInt())
                    }
                    while (options.size < 4) {
                        val x = rounded(1, 9)
                        val y = rounded(0, 9)
                        val z = rounded(0, 9)
                        if (x != (y + z) % 10 && y != (x + z) % 10 && z != (x + y) % 10)
                            add(x * 100 + y * 10 + z)
                    }
                }
                1 -> {
                    if (c == a * b % 10) {
                        add(a * 100 + b * 10 + (a + b) % 10)
                        add(a * 100 + b * 10 + (a * b + 1) % 10)
                    } else {
                        add(a * 100 + (a + c) % 10 * 10 + c)
                        add(a * 100 + (a * c + 1) % 10 * 10 + c)
                    }
                    while (options.size < 4) {
                        val x = rounded(1, 9)
                        val y = rounded(0, 9)
                        val z = rounded(0, 9)
                        if (z != x * y % 10 && y != x * z % 10) add(x * 100 + y * 10 + z)
                    }
                }
                2 -> {
                    val modified = digits.toMutableList()
                    if (modified.size > 3) {
                        modified[3] = (modified[3] + 1) % 10
                        add(modified.joinToString("").toInt())
                    }
                    if (digits.size >= 3) {
                        modified.clear()
                        modified += digits
                        modified[1] = digits[2]
                        modified[2] = digits[1]
                        add(modified.joinToString("").toInt())
                    }
                    while (options.size < 4) add(rounded(1000, 9999))
                }
                3 ->
                    while (options.size < 4) add(
                        1000 * rounded(1, 9) +
                            100 * rounded(0, 9) +
                            10 * rounded(0, 9) +
                            rounded(0, 9)
                    )
                4 ->
                    while (options.size < 4) {
                        var x: Int
                        var y: Int
                        do {
                            x = rounded(2, 9)
                            y = rounded(0, 3)
                        } while (x == a && y == b)
                        val z = untilValid(0, 9) { it != x.toDouble().pow(y).toInt() % 10 }
                        add(x * 100 + y * 10 + z)
                    }
                5 -> {
                    for (adjust in
                        listOf(terms.adjustment + sign(), terms.adjustment + terms.step + sign())) {
                        val half = if (terms.reversed) answer % 100 else answer / 100
                        val other = half + adjust
                        if (terms.reversed && other in 10..99) add(other * 100 + half)
                        if (!terms.reversed && other in 0..99) add(half * 100 + other)
                    }
                    while (options.size < 4) add(
                        1000 * (index(9) + 1) + 100 * index(10) + 10 * index(10) + index(10)
                    )
                }
            }
        }
        "sum" -> {
            val sum = digitSum(answer)
            val width = answer.toString().length
            for (round in 0..2) {
                var attempts = 0
                while (attempts++ < 50 && options.size < round + 2) {
                    if (round < 2) {
                        val target = sum + sign() * (if (round == 0) 1 else 3)
                        if (target <= 0) continue
                        val number =
                            if (round == 0 && width <= 2)
                                rounded(maxOf(1, answer - 10), answer + 10)
                            else rounded(power10(width - 1), power10(width) - 1)
                        if (digitSum(number) == target) add(number)
                    } else {
                        val length = width + sign()
                        if (length < 1) continue
                        val number = rounded(power10(length - 1), power10(length) - 1)
                        if (
                            digitSum(number) != sum &&
                                (number.toString().contains(answer.toString().take(2)) ||
                                    answer.toString().contains(number.toString().take(2)))
                        )
                            add(number)
                    }
                }
            }
            while (options.size < 4) rounded(1, 9999).let { if (digitSum(it) != sum) add(it) }
        }
        "remainder" ->
            when (terms.type) {
                2 -> {
                    add(untilValid(100, 999) { it % 3 != 0 })
                    add(untilValid(100, 999) { it % 9 != 0 && it % 3 == 0 })
                    while (options.size < 4) (answer + sign()).let { if (it % 3 != 0) add(it) }
                }
                4 -> {
                    add(untilValid(44, 996) { it % 8 != 0 && it % 4 == 0 })
                    (answer + sign()).let { if (it % 4 != 0) add(it) }
                    while (options.size < 4) (answer / 100 * 100 + rounded(1, 99)).let {
                        if (it % 4 != 0) add(it)
                    }
                }
                else -> {
                    val mod = if (terms.type == 3) 4 else 3
                    val rest = answer % mod
                    for (other in 0 until mod) if (other != rest)
                        add(untilValid(100, 999) { it % mod == other && it.toString() !in options })
                    while (options.size < 4) {
                        if (terms.type == 0) (answer + sign()).let { if (it % 3 != rest) add(it) }
                        else rounded(100, 999).let { if (it % 3 == rest) add(it) }
                    }
                }
            }
        else -> {
            val left = answer / 100
            val right = answer % 100
            val near = left + sign()
            if (near > 0) add(100 * near + right)
            add(left * 100 + (right + sign() + 100) % 100)
            while (options.size < 4) add(100 * rounded(1, 99) + rounded(0, 99))
        }
    }
    return options.toMutableList().also { v93RandomSort(it, random) }
}
