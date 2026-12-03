package astraploy.reasoning

import kotlin.test.Test
import kotlin.test.assertEquals

class ReasoningParityTest {
    @Test
    fun internalRoutesUseTheOriginalCaseSensitiveTypeAndFallback() {
        fun engine(): ReasoningEngine {
            var state = 1u
            return ReasoningEngine {
                state = 1664525u * state + 1013904223u
                state.toDouble() / 4294967296.0
            }
        }
        val route = "/package-shutui/pages/shutui/unified/unified?types=Mi%2Cmi"
        val codes = astraploy.routeOptions(route).getValue("types").split(',')
        assertEquals(listOf("Mi", "mi"), codes)
        val unknown = engine().nextFromRoute(codes)
        assertEquals("", unknown.first)
        assertEquals(engine().next(listOf(ReasoningType.jichu)).second, unknown.second)
        val known = engine().nextFromRoute(listOf("mi"))
        assertEquals("幂次数列", known.first)
        assertEquals(engine().next(listOf(ReasoningType.mi)).second, known.second)
    }

    @Test
    fun v93QuestionsAndRandomConsumption() {
        for (type in ReasoningType.entries) {
            for ((index, expected) in reasoningOracle.getValue(type.name).withIndex()) {
                var state = (index + 1).toUInt() * 2654435761u
                var draws = 0
                val engine = ReasoningEngine {
                    draws++
                    state = 1664525u * state + 1013904223u
                    state.toDouble() / 4294967296.0
                }
                val (_, q) = engine.next(listOf(type))
                val figure = q.diagram?.let { graphic ->
                    graphic.shape + ":" + graphic.figures.joinToString("|") { rows ->
                        rows.joinToString("/") { it.joinToString(",") }
                    }
                }.orEmpty()
                val trace = listOf(draws, q.sequence.joinToString(","), q.position, q.answer, q.options.joinToString(","), q.formula, figure).joinToString("\u001e")
                assertEquals(expected, trace.hashCode(), "$type seed $index\n$trace")
            }
        }
    }
}

class ReasoningStatsTest {
    @Test
    fun importsV93CountersAndPersistsDisplayPercentage() {
        var stats = ReasoningStats.read("""{"totalCount":7,"correctCount":4,"accuracyRate":" 57%","lastUpdate":1}""")
        assertEquals(ReasoningStats(7, 4, " 57%"), stats)
        stats = stats.submitted(true)
        assertEquals(ReasoningStats(8, 5, " 63%"), stats)
        assertEquals("""{"totalCount":8,"correctCount":5,"accuracyRate":" 63%","lastUpdate":864}""", stats.encode(864))
        assertEquals(ReasoningStats(), ReasoningStats.read(null))
    }
}
