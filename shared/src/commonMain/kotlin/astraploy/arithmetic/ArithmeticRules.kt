package astraploy.arithmetic

import kotlin.math.abs
import kotlin.math.floor
import kotlin.math.log10
import kotlin.math.max
import kotlin.math.pow
import kotlin.random.Random

internal val kinds = linkedMapOf(
    1 to "两位数加减", 12 to "凑整百练习", 2 to "三位数加法", 3 to "三位数减法",
    9 to "三位数加减", 8 to "多数相加", 17 to "混合加减", 4 to "两位数乘一位数",
    7 to "三位数乘一位数", 13 to "两位数乘11", 14 to "两位数乘15", 5 to "两位数乘两位数",
    6 to "三位数除一位数", 11 to "三位数除两位数", 15 to "乘法估算", 16 to "五位数除三位数",
    18 to "三位数除四位数"
)

internal data class Custom(
    val firstDigits: Int = 2, val operators: List<String> = listOf("+"),
    val secondType: String = "digits", val secondDigits: Int = 2,
    val fixed: String = "", val minimum: String = "", val maximum: String = ""
) {
    val label: String get() = "${firstDigits}位数" + operators.joinToString("") + when (secondType) {
        "fixed" -> fixed
        "range" -> "$minimum~$maximum"
        else -> "${secondDigits}位数"
    }
}

internal data class Power(
    val digits: Int = 2, val modes: List<String> = listOf("square"),
    val range: Boolean = true, val minimum: String = "", val maximum: String = ""
) {
    val label: String get() = when {
        modes.size == 2 -> "混合幂次"
        modes.first() == "square" -> "平方"
        else -> "立方"
    }
}

internal data class Practice(
    val kind: Int, val count: Int = 10, val back: Int = 0,
    val custom: Custom = Custom(), val power: Power = Power(), val routeTitle: String? = null
) {
    val title: String get() = if (kind != 18 && routeTitle != null) routeTitle else when (kind) {
        -1 -> power.label
        0 -> custom.label
        18 -> "三位数除以四位数"
        10 -> "平方"
        else -> kinds.getValue(kind)
    }
}

internal fun jsRound(value: Double): Long {
    val down = floor(value)
    return down.toLong() + if (value - down >= 0.5) 1 else 0
}

// Scale the exact binary64 significand. A floating-point multiply followed by round would
// round twice for inputs such as 2.675, which changes v93 division and scoring thresholds.
internal fun Double.fixed(digits: Int): String {
    require(digits in 0..3)
    if (!isFinite()) return toString()
    if (abs(this) >= 1e21) return jsDisplay(this)
    val bits = abs(this).toBits()
    val mantissa = (bits and ((1L shl 52) - 1)) or (1L shl 52)
    val powerOfFive = listOf(1, 5, 25, 125)[digits]
    val product = mantissa * powerOfFive
    val power = ((bits ushr 52).toInt() - 1023 - 52) + digits
    // Large user-defined powers can exceed Long after decimal scaling.
    if (power >= 0 && (power >= 63 || product > (Long.MAX_VALUE shr power))) {
        val limbs = mutableListOf(product % 1_000_000_000, product / 1_000_000_000)
        repeat(power) {
            var carry = 0L
            for (i in limbs.indices) {
                val result = limbs[i] * 2 + carry
                limbs[i] = result % 1_000_000_000
                carry = result / 1_000_000_000
            }
            if (carry != 0L) limbs.add(carry)
        }
        val decimal = limbs.asReversed().mapIndexed { i, limb -> if (i == 0) limb.toString() else limb.toString().padStart(9, '0') }.joinToString("")
        return (if (this < 0) "-" else "") + if (digits == 0) decimal else decimal.dropLast(digits) + "." + decimal.takeLast(digits)
    }
    val scaled = when {
        bits == 0L || power < -61 -> 0L
        power >= 0 -> product shl power
        else -> {
            val split = -power
            (product ushr split) + ((product ushr (split - 1)) and 1L)
        }
    }
    val sign = if (this < 0.0) "-" else ""
    if (digits == 0) return sign + scaled
    val decimal = scaled.toString().padStart(digits + 1, '0')
    return sign + decimal.dropLast(digits) + "." + decimal.takeLast(digits)
}


internal fun tolerance(kind: Int, operator: String): Double? = when (kind) {
    0 -> when (operator) { "×" -> 0.05; "/", "÷" -> 0.03; else -> null }
    6 -> 0.01
    11, 16, 18 -> 0.03
    15 -> 0.05
    else -> null
}

internal data class Question(
    val kind: Int, val first: Int, val second: Int, val operator: String,
    val third: Int = 0, val fourth: Int = 0, val largeBase: Double? = null
) {
    val answer: Double get() = when (operator) {
        "square" -> (largeBase ?: first.toDouble()).let { it * it }
        "cube" -> (largeBase ?: first.toDouble()).let { it * it * it }
        "+" -> (first + second + third + fourth).toDouble()
        "-" -> (first - second).toDouble()
        "×" -> first.toDouble() * second
        "/", "÷" -> (first.toDouble() / second).fixed(if (kind == 18) 3 else 2).toDouble()
        else -> error("Unknown operator $operator")
    }
    val formatted: String get() = answer.fixed(if (kind == 18) 3 else 2)
    val text: String get() = when (operator) {
        "square" -> (largeBase?.fixed(0) ?: first.toString()) + "²"
        "cube" -> (largeBase?.fixed(0) ?: first.toString()) + "³"
        else -> "$first $operator $second" + (if (third != 0) " + $third" else "") + (if (fourth != 0) " + $fourth" else "")
    }
    fun accepts(value: Double): Boolean {
        val fraction = tolerance(kind, operator) ?: return value == answer
        return value >= (1.0 - fraction) * answer && value <= (1.0 + fraction) * answer
    }
}

internal class Generator(val random: () -> Double = { Random.nextDouble() }) {
    private fun number(minimum: Int, maximum: Int) = minimum + jsRound(random() * (maximum - minimum)).toInt()
    private fun digits(count: Int): Int = number(10.0.pow(count - 1).toInt(), 10.0.pow(count).toInt() - 1)
    private fun <T> pick(values: List<T>): T = values[(random() * values.size).toInt()]
    fun generate(practice: Practice): Question {
        val kind = practice.kind
        fun pair(first: Int, second: Int, op: String) = Question(kind, first, second, op)
        return when (kind) {
            -1 -> with(practice.power) {
                val base = if (range && (minimum.isNotEmpty() || maximum.isNotEmpty())) {
                    val low = minimum.toDoubleOrNull()?.takeUnless { it == 0.0 } ?: 1.0
                    val high = maximum.toDoubleOrNull()?.takeUnless { it == 0.0 } ?: 999.0
                    val scaled = random() * (high - low)
                    val down = floor(scaled)
                    low + (if (scaled - down >= 0.5) down + 1 else down)
                } else digits(digits).toDouble()
                val mode = pick(modes)
                Question(kind, base.toInt(), if (mode == "square") 2 else 3, mode,
                    largeBase = base.takeUnless { it == it.toInt().toDouble() })
            }
            0 -> with(practice.custom) {
                val first = digits(firstDigits)
                val op = pick(operators)
                val second = when (secondType) {
                    "fixed" -> fixed.toInt()
                    "range" -> number(minimum.toInt(), maximum.toInt())
                    else -> digits(secondDigits)
                }
                if (op == "-" && first < second) pair(second, first, op) else pair(first, second, op)
            }
            1, 9 -> {
                val first = if (kind == 1) number(11, 99) else number(101, 999)
                val second = if (kind == 1) number(11, 99) else number(101, 999)
                pair(first, second, if (first > second) "-" else "+")
            }
            2 -> pair(number(101, 999), number(101, 999), "+")
            3 -> {
                val difference = number(1, 898)
                val second = number(101, 999 - difference)
                pair(second + difference, second, "-")
            }
            4 -> pair(number(11, 99), number(2, 9), "×")
            5, 15 -> pair(number(11, 99), number(11, 99), "×")
            6 -> pair(number(101, 999), number(2, 9), "/")
            7 -> pair(number(100, 999), number(2, 9), "×")
            8 -> Question(kind, number(10, 99), number(10, 99), "+", number(10, 99), number(10, 99))
            10 -> number(11, 30).let { pair(it, it, "×") }
            11 -> pair(number(101, 999), number(11, 99), "/")
            12 -> {
                val second = number(30, 89)
                val addHundreds = number(1, 4) != 1
                val hundreds = number(1, 8) * 100
                val offset = if (addHundreds) hundreds else 0
                pair(100 + offset, second + offset, "-")
            }
            13, 14 -> pair(number(11, 99), if (kind == 13) 11 else 15, "×")
            16 -> pair(number(10001, 99999), number(101, 999), "/")
            17 -> {
                val firstDigits = pick(listOf(2, 3, 4))
                val secondDigits = pick(listOf(2, 3, 4))
                pair(digits(firstDigits), digits(secondDigits), if (random() > 0.5) "+" else "-")
            }
            18 -> pair(number(101, 999), number(1000, 9999), "/")
            else -> error("Unknown practice type $kind")
        }
    }

    fun keyboard(mode: String): List<Int> {
        val numbers = (1..9).toMutableList()
        if (mode == "random") {
            for (i in numbers.lastIndex downTo 1) {
                val j = (random() * (i + 1)).toInt()
                val previous = numbers[i]
                numbers[i] = numbers[j]
                numbers[j] = previous
            }
        }
        return (if (mode == "reversed") listOf(7,8,9,4,5,6,1,2,3) else numbers) + 0
    }
}

internal data class Standards(val pass: Int, val good: Int, val excellent: Int)

internal fun Practice.standards(): Standards {
    val weights = when (kind) {
        1, 10, 12 -> listOf(2.8, 2.2, 1.8)
        2, 3, 4, 6, 13, 14 -> listOf(3.8, 3.0, 2.4)
        5, 8, 11, 16, 18 -> listOf(9.0, 7.5, 6.0)
        7 -> listOf(6.0, 5.0, 4.0)
        9 -> listOf(4.0, 3.2, 2.6)
        15 -> listOf(4.8, 4.0, 3.2)
        17 -> listOf(4.2, 3.4, 2.8)
        else -> {
            val base = if (kind == -1) power.baseTime() else custom.baseTime()
            listOf(base, 0.85 * base, 0.7 * base)
        }
    }.map { (count * it).toInt() }
    return Standards(weights[0], weights[1], weights[2])
}

private fun Power.baseTime(): Double {
    val cube = "cube" in modes
    val upper = if (range) maximum.toDoubleOrNull()?.takeUnless { it == 0.0 } ?: 999.0 else when (digits) { 1 -> 10.0; 2 -> 100.0; else -> 999.0 }
    val time = when {
        upper <= 10 -> if (cube) 3.5 else 2.5
        upper <= 30 -> if (cube) 6.0 else 4.0
        upper <= 50 -> if (cube) 9.0 else 6.0
        upper <= 100 -> if (cube) 13.0 else 8.0
        else -> if (cube) 18.0 else 12.0
    }
    return if (modes.size == 2) time * 1.15 else time
}

private fun Custom.baseTime(): Double {
    val fixedOperand = secondType == "fixed"
    val digits = when (secondType) {
        "fixed" -> fixed.length
        "range" -> floor(log10((minimum.toInt() + maximum.toInt()) / 2.0)).toInt() + 1
        else -> secondDigits
    }
    return operators.map { op ->
        when (op) {
            "+", "-" -> (when (max(firstDigits, digits)) { 2 -> 2.8; 3 -> 3.8; 4 -> 4.2; else -> 4.5 }) * if (fixedOperand) 0.9 else 1.0
            "×" -> (when (firstDigits to digits) {
                2 to 2 -> 4.8
                3 to 1 -> 6.0
                2 to 1 -> 4.0
                4 to 1, 3 to 2 -> 7.0
                4 to 2 -> 8.0
                else -> when (firstDigits + digits) { in 0..3 -> 4.0; 4 -> 5.0; 5 -> 6.5; 6 -> 8.0; else -> 9.0 }
            }) * if (fixedOperand) 0.85 else 1.0
            else -> (when {
                digits == 1 -> when (firstDigits) { 2 -> 3.0; 3 -> 3.8; 4 -> 4.5; else -> 5.0 }
                (firstDigits to digits) in listOf(3 to 2, 5 to 3, 3 to 4, 4 to 2, 4 to 3) -> 9.0
                firstDigits == 2 && digits == 2 -> 8.0
                firstDigits - digits >= 2 -> 7.0
                firstDigits - digits == 1 -> 8.5
                else -> 9.0
            }) * if (fixedOperand) 0.9 else 1.0
        }
    }.average()
}

internal fun Practice.rating(correct: Int, total: Int, seconds: Int): String {
    // v93 looks up -1 at index -2 when saving or displaying a completed power quiz.
    if (correct != total || kind == -1) return "加油"
    val thresholds = standards()
    return when {
        seconds <= thresholds.excellent -> "优秀"
        seconds <= thresholds.good -> "良好"
        seconds <= thresholds.pass -> "合格"
        else -> "加油"
    }
}

// The printable worksheet uses independently drawn operands for subtraction; the interactive
// quiz draws the difference first. Retain both original random streams.
internal fun Generator.worksheet(config: Practice): Question {
    if (config.kind == 3) {
        val first = 101 + jsRound(random() * 898).toInt()
        val second = 101 + jsRound(random() * 898).toInt()
        return Question(3, maxOf(first,second), minOf(first,second), "-")
    }
    val item = generate(config)
    return if (item.operator == "/") item.copy(operator = "÷") else item
}

