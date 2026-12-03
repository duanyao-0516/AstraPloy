package astraploy.arithmetic

import kotlin.math.abs

/** Number::toString in radix ten. Java 17 can produce additional digits for the same binary64 value. */
internal fun jsDisplay(number: Double): String {
    if (!number.isFinite()) return number.toString()
    if (number == 0.0) return "0"
    if (number in Int.MIN_VALUE.toDouble()..Int.MAX_VALUE.toDouble() && number.toInt().toDouble() == number) {
        return number.toInt().toString()
    }
    val magnitude = abs(number)
    val bits = magnitude.toBits()
    val biasedExponent = (bits ushr 52).toInt()
    val fraction = bits and 0xFFFFFFFFFFFFFL
    val significand = if (biasedExponent == 0) fraction else fraction or (1L shl 52)
    val exponent = maxOf(1, biasedExponent) - 1023 - 52

    // Form the exact decimal coefficient using base 10^9 limbs. For negative binary
    // exponents, multiplying by 5^k and moving the decimal point k places is exact.
    val limbs = mutableListOf(significand % 1_000_000_000L)
    if (significand >= 1_000_000_000L) limbs += significand / 1_000_000_000L
    val multiplier = if (exponent < 0) 5L else 2L
    repeat(abs(exponent)) {
        var carry = 0L
        for (i in limbs.indices) {
            val product = limbs[i] * multiplier + carry
            limbs[i] = product % 1_000_000_000L
            carry = product / 1_000_000_000L
        }
        if (carry != 0L) limbs += carry
    }
    val coefficient = buildString {
        append(limbs.last())
        for (i in limbs.lastIndex - 1 downTo 0) append(limbs[i].toString().padStart(9, '0'))
    }
    val point = coefficient.length + minOf(0, exponent)
    val digits = coefficient.trimEnd('0')
    for (length in 1..minOf(digits.length, 17)) {
        val floor = digits.take(length).toLong()
        val next = digits.getOrElse(length) { '0' }
        val roundUp = next > '5' || next == '5' && (digits.length > length + 1 || floor % 2 != 0L)
        val nearest = if (roundUp) floor + 1 else floor
        val other = if (roundUp) floor else floor + 1
        for (candidate in listOf(nearest, other)) {
            if ("${candidate}e${point-length}".toDouble() != magnitude) continue
            val raw = candidate.toString()
            val roundedPoint = point + raw.length - length
            val shortest = raw.trimEnd('0')
            val result = when {
                roundedPoint !in -5..21 -> {
                    val power = roundedPoint - 1
                    shortest.take(1) + (if (shortest.length == 1) "" else "." + shortest.drop(1)) +
                        "e" + (if (power >= 0) "+" else "") + power
                }
                roundedPoint <= 0 -> "0." + "0".repeat(-roundedPoint) + shortest
                roundedPoint >= shortest.length -> shortest + "0".repeat(roundedPoint - shortest.length)
                else -> shortest.take(roundedPoint) + "." + shortest.drop(roundedPoint)
            }
            return (if (number < 0) "-" else "") + result
        }
    }
    error("A binary64 value must have a decimal representation with at most 17 significant digits")
}
