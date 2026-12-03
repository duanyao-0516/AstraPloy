package astraploy.thinking

import kotlin.test.Test
import kotlin.test.assertEquals

class BoardGamesTest {
    // Regenerate with node tests/parity/thinking.cjs. Each record includes the RNG draw count.
    @Test fun generatedRoundsMatchV93() {
        val reference = listOf(
            Triple("guess", 64, -2068006087), Triple("schulte", 64, -741263324),
            Triple("character", 64, 1889857966), Triple("memory", 64, -534144792),
            Triple("rolling", 64, 234752140), Triple("lightning", 72, -907736216),
            Triple("twentyFour", 32, 993397054), Triple("sudoku", 8, 223636327)
        )
        for ((name,count,expected) in reference) {
            var hash = 0
            repeat(count) { seed ->
                var state = (seed+1).toUInt()*2654435761u
                var draws = 0
                val random = GameRandom {
                    draws++
                    state = 1664525u*state + 1013904223u
                    state.toDouble()/4294967296.0
                }
                val fields = when(name) {
                    "guess" -> guessSecret(random).let { listOf(it,guessResult(it,"1234"),guessResult(it,"5678"),guessResult(it,it)) }
                    "schulte" -> listOf(schulteGrid(3+seed%7,random).joinToString(","))
                    "character" -> CharacterBoard.generate(6+seed%7,random).let { listOf(it.hidden+it.background,it.index) }
                    "memory" -> MemoryBoard(seed%7,random).let { listOf(it.order.joinToString(","),it.board.joinToString(",")) }
                    "rolling" -> RollingBoard(random).let { board ->
                        for (n in 1..23) board.tap(board.numbers.indexOf(n))
                        listOf(board.numbers.joinToString(","),board.next)
                    }
                    "lightning" -> LightningRound(seed%9+1,random).let { round ->
                        repeat(10) { round.draw() }
                        listOf(round.left.joinToString(","),round.right.joinToString(","),round.left.sum(),round.right.sum())
                    }
                    "twentyFour" -> TwentyFour.generate(seed%2==1,random).let { listOf(it.numbers.joinToString(","),it.hint) }
                    else -> Sudoku.generate(seed%4+1,random).let { listOf(it.solution.joinToString(""),it.clues.joinToString(""),it.attempts) }
                }
                for (c in (listOf(draws)+fields).joinToString("|")) hash=hash*31+c.code
            }
            assertEquals(expected,hash,name)
        }
    }
}
