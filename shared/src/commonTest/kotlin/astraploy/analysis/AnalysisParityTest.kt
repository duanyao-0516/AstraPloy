package astraploy.analysis

import kotlin.test.Test
import kotlin.test.assertEquals

class AnalysisParityTest {
    @Test fun questionsMatchTheArchivedProgram() {
        // Generated independently by node tests/parity/analysis-choice.cjs (Node 24 / Android WebView 133).
        val expected = listOf("d93d5550","58d27839","7cbef07f","bc58048f","b31078b7","040b8033","13180637","fa296c79","469fad20","66496c05","16f61881","5e696865","e034ee2a","92dcfe8c","da576d92","8ba625e5","33049902")
        questionTypes.forEachIndexed { i, type ->
            var hash = 0x811c9dc5u
            for (difficulty in difficulties) for (seed in 0 until 128) {
                var state = seed.toUInt() * 2654435761u
                var draws = 0
                val q = AnalysisGenerator {
                    draws++
                    state = state * 1664525u + 1013904223u
                    state.toDouble() / 4294967296.0
                }.next(type, difficulty)
                val rows = q.table.orEmpty().joinToString("|") { "${it.id},${it.year},${it.amount},${it.rate}" }
                val fields = listOf(q.name, q.material, q.prompt, q.formula, q.answers.correctIndex) + q.answers.choices + listOf(q.hint, rows, draws)
                for (c in fields.joinToString("\u001f").replace("\n","\\n")) hash = (hash xor c.code.toUInt()) * 16777619u
            }
            assertEquals(expected[i], hash.toString(16).padStart(8, '0'), type)
        }
    }
}
