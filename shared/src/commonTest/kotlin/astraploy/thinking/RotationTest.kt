package astraploy.thinking

import kotlin.test.Test
import kotlin.test.assertEquals

class RotationTest {
    @Test fun seededRoundsMatchV93() {
        val configs = listOf(1 to 0, 2 to 0, 3 to 0, 4 to 0, 4 to 8, 4 to 16)
        fun encode(tile: Tile) = listOf(tile.cells.joinToString("") { if (it) "1" else "0" },tile.angle,tile.side,tile.pair).joinToString("/")
        configs.forEachIndexed { index, (level, matched) ->
            var hash = 2166136261u
            repeat(48) { iteration ->
                var seed = (938 + iteration).toUInt()
                val gen = RotationGenerator { seed = seed * 1664525u + 1013904223u; seed.toDouble() / 4294967296.0 }
                val round = gen.generate(level,matched)
                val line = round?.let { listOf(
                    it.source.joinToString(";", transform = ::encode), it.options.joinToString(";", transform = ::encode), it.answers.joinToString(",")
                ).joinToString("|") } ?: "failed"
                for (char in line + "\n") hash = (hash xor char.code.toUInt()) * 16777619u
            }
            assertEquals(rotationOracle[index],hash.toLong(),"level $level matched $matched")
        }
    }
}
