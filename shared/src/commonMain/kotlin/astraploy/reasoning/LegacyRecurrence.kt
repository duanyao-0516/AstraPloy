package astraploy.reasoning

internal fun LegacySequenceGenerator.recurrence(c: LegacyConstants): Pair<List<Double>, String> {
    val rule = index(26)
    var a: Double
    var b: Double
    do {
        val values: Pair<Number, Number> =
            when (rule) {
                0,
                14 -> {
                    val parity = index(2)
                    2 * index(10) + parity to 2 * index(10) + parity
                }
                1 -> rounded(2, 9) to 2 * rounded(1, 4)
                2 -> rounded(1, 4) to 3
                3 -> index(20) + 1 to index(20) + 1
                4,
                12 -> rounded(1, 3) to rounded(1, 3)
                5 -> index(10) + 1 to 2 * rounded(1, 9)
                6 -> 2 * rounded(20, 50) to 4 * rounded(7, 20)
                7 -> rounded(80, 130) to rounded(60, 120) / 2.0
                8 -> 2 * rounded(1, 6) to index(10) + 1
                9,
                10,
                13 -> index(10) + 1 to index(10) + 1
                11 -> rounded(3, 10) to rounded(-5, 5)
                15,
                16 -> 2 * index(5) + 1 to index(10) + 1
                17 -> rounded(-1, 5) to index(5) + 1
                18,
                22 -> index(5) + 1 to index(5) + 1
                19 -> rounded(1, 7) to rounded(1, 7)
                20 -> rounded(1, 8) to rounded(4, 7)
                21 -> rounded(3, 7) to rounded(3, 7)
                23 -> rounded(-1, 5).let { it to c.two * it + c.three }
                24 -> rounded(1, 5).let { it to c.two * it - c.three }
                else -> rounded(20, 89).let { it to it + digits(it) }
            }
        a = values.first.toDouble()
        b = values.second.toDouble()
    } while (a == b || a == 0.0 || b == 0.0)
    val seq = mutableListOf(a, b)
    var formula = ""
    repeat(4) {
        val (value, description) =
            when (rule) {
                0 -> (a + b) / 2 + c.offset to "(a + b) / 2 + ${c.offset}"
                1 -> a * b / 2 to "(a * b) / 2"
                2 -> a * a - b to "a² - b"
                3 -> (b - a) * c.two to "(b - a) * ${c.two}"
                4 -> a * (a + b) to "a * (a + b)"
                5 -> a + b / 2 to "a + (b / 2)"
                6 -> a - b / 2 to "a - (b / 2)"
                7 -> a - 2 * b to "a - (b * 2)"
                8 -> a / 2 + b to "(a / 2) + b"
                9 -> a * c.two - b to " (a * ${c.two}) - b"
                10 -> a - b * c.two to "a - (b * ${c.two})"
                11 -> a + b * c.two to "a + (b * ${c.two} )"
                12 -> a * b + c.three to "(a * b) + ${c.three}"
                13 -> (a + b) * c.two + c.offset to "(a + b) * ${c.two} + ${c.offset}"
                14 -> (a - b) / 2 to "(a - b) / 2"
                15 -> b - a / 2 to "b - (a / 2)"
                16 -> a - (b - c.one) to "a - (b - ${c.one})"
                17 -> c.two * a + b + c.offset to "(${c.two} * a) + b + ${c.offset} "
                18 -> a + c.two * b to "a + (${c.two} * b)"
                19 -> a * a + b to "(a * a) + b"
                20 -> a * (b - c.one) to "a * (b - ${c.one} )"
                21 -> (a - c.zero) * b to "(a - ${c.zero} ) * b"
                22 -> 3 * a - b to "(3 * a) - b"
                23 -> c.two * b + c.three to "(${c.two} * a) + ${c.three}"
                24 -> c.two * b - c.three to "(${c.two} * a) - ${c.three}"
                else -> b + digits(b.toInt()) to "a + 各位数字之和"
            }
        seq += value
        formula = description
        a = b
        b = value
    }
    return seq to formula
}

private fun digits(n: Int) = n % 10 + n % 100 / 10 + n % 1000 / 100
