package astraploy.analysis

import kotlinx.serialization.json.*
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.math.abs
import kotlin.math.floor

private fun fillOracle(type: FillType, emit: (String) -> Unit) {
    for (seed in 0 until 64) {
        var state = seed.toUInt() * 2654435761u
        var draws = 0
        val q = FillGenerator {
            draws++
            state = state * 1664525u + 1013904223u
            state.toDouble() / 4294967296.0
        }.next(type)
        val zero = q.judge("0")
        val target = (zero[if (type == FillType.AVG) "g" else "d"] as? JsonPrimitive)?.content.orEmpty().removePrefix("1/").toDoubleOrNull() ?: 0.0
        val inputs = if (type.isComparison) listOf("<",">","?") else listOf("", "0") +
            listOf(0.969,0.97,0.98,0.99,1.0,1.01,1.02,1.03,1.031).map { decimal(floor(abs(target)*it*100000 + 0.5)/100000) }
        for (input in inputs) {
            val record = q.judge(input)
            val fields = record.keys.sorted().joinToString("|") { key -> "$key=" + record.getValue(key).jsonPrimitive.content }
            emit(listOf(input,record["p"]?.jsonPrimitive?.int == 1,fields,draws).joinToString("\u001f"))
        }
    }
}

class FillParityTest {
    @Test fun everyScoringRuleMatchesTheArchive() {
        val expected = listOf("2ea06d52","850ddf76","b54089a5","d9ff29ee","d83a348b","4e37a958","5080a4b2","4db769f1","2c4312f2","49033b9e","0da85f85","20d433e1")
        FillType.entries.forEachIndexed { i,type ->
            var hash = 0x811c9dc5u
            fillOracle(type) { line -> for (c in line) hash = (hash xor c.code.toUInt()) * 16777619u }
            assertEquals(expected[i],hash.toString(16).padStart(8,'0'),type.name)
        }
    }
}
