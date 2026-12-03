package astraploy.thinking

import kotlin.math.abs
import kotlin.math.floor

internal data class TwentyFour(val numbers: List<Int>, val hint: String) {
    companion object {
        fun generate(hard: Boolean, random: GameRandom): TwentyFour {
            while (true) {
                val numbers = List(4) { floor((if (hard) 13 else 8) * random.fraction() + 1.5).toInt() }
                if (hard && numbers.none { it > 9 }) continue
                val hint = firstSolution(numbers) ?: continue
                return TwentyFour(numbers, hint)
            }
        }

        fun firstSolution(numbers: List<Int>): String? {
            val ops = "-+÷×"
            // v93 exposes the first solution in this permutation/operator/grouping order.
            for (i in numbers.indices) for (j in numbers.indices) for (k in numbers.indices) for (l in numbers.indices) {
                if ((1 shl i or (1 shl j) or (1 shl k) or (1 shl l)) != 15) continue
                val a = numbers[i]; val b = numbers[j]; val c = numbers[k]; val d = numbers[l]
                val av=a.toDouble(); val bv=b.toDouble(); val cv=c.toDouble(); val dv=d.toDouble()
                for (x in ops) for (y in ops) for (z in ops) {
                    val ab = calculate(av,x,bv)
                    val bc = calculate(bv,y,cv)
                    val cd = calculate(cv,z,dv)
                    fun wins(n: Double) = abs(n-24) < .00001
                    if (wins(calculate(calculate(ab,y,cv),z,dv))) return "(($a$x$b)$y$c)$z$d"
                    if (wins(calculate(av,x,calculate(bc,z,dv)))) return "$a$x(($b$y$c)$z$d)"
                    if (wins(calculate(calculate(av,x,bc),z,dv))) return "($a$x($b$y$c))$z$d"
                    if (wins(calculate(av,x,calculate(bv,y,cd)))) return "$a$x($b$y($c$z$d))"
                    if (wins(calculate(ab,y,cd))) return "($a$x$b)$y($c$z$d)"
                }
            }
            return null
        }
        fun calculate(a: Double, op: Char, b: Double) = when(op) {
            '+' -> a+b
            '-' -> a-b
            '×' -> a*b
            '÷' -> a/b
            else -> error("Unknown operator $op")
        }
        fun won(value: Double) = abs(value - 24) < .001
    }
}

internal data class TwentyFourResult(val gameMode: Int, val timecost: Long, val avgcost: Double)

internal data class TwentyFourRound(
    val started: Long,
    val hard: Boolean,
    val question: TwentyFour,
    val values: List<Double?> = question.numbers.map(Int::toDouble),
    val selected: Int = -1,
    val operator: Char? = null,
    val progress: Int = 0
) {
    fun clearBoard(next: TwentyFour = question) =
        copy(question = next, values = next.numbers.map(Int::toDouble), selected = -1)

    fun selectOperator(op: Char) = copy(operator = op.takeUnless { op == operator })

    fun selectNumber(index: Int): TwentyFourRound {
        val second = values[index] ?: return this
        if (selected == index) return copy(selected = -1)
        if (selected < 0 || operator == null) return copy(selected = index)
        val value = TwentyFour.calculate(values[selected]!!, operator, second)
        val updated = values.toMutableList()
        updated[selected] = null
        updated[index] = value
        val solved = updated.count { it != null } == 1 && TwentyFour.won(value)
        return copy(values = updated, selected = index, operator = null, progress = progress + if (solved) 1 else 0)
    }

    fun result(epoch: Long): TwentyFourResult {
        check(progress == 5)
        val spent = epoch - started
        return TwentyFourResult(if (hard) 1 else 0, spent, spent / 5.0)
    }
}
