package astraploy.reasoning

import kotlin.test.Test
import kotlin.test.assertEquals

class LegacyReasoningParityTest {
    @Test
    fun legacyPagesMatchSequenceOptionsFormulaAndDrawCount() {
        for ((kind, assertions) in legacyOracle) {
            for ((index, expected) in assertions.withIndex()) {
                if (expected == null) continue
                var state = (index + 1).toUInt() * 2654435761u
                var draws = 0
                val generator = LegacySequenceGenerator {
                    check(++draws <= 100000) { "Unbounded retry on $kind seed $index" }
                    state = 1664525u * state + 1013904223u
                    state.toDouble() / 4294967296.0
                }
                val q = generator.next(kind)
                val trace =
                    listOf(
                            draws,
                            q.numbers.joinToString(","),
                            q.questionAt,
                            q.answer,
                            q.options.joinToString(","),
                            q.formula,
                            q.originalAnswer,
                            q.original.joinToString(","),
                        )
                        .joinToString("\u001e")
                assertEquals(expected, trace.hashCode(), "$kind seed $index\n$trace")
            }
        }
    }
}
