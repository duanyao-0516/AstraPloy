package astraploy.thinking

import kotlin.test.Test
import kotlin.test.assertEquals

class TwentyFourSessionTest {
    private val puzzle = TwentyFour(listOf(1, 2, 3, 4), "((1+2)+3)×4")

    @Test fun fiveRoundsProduceOriginalSuccessPayload() {
        var game = TwentyFourRound(1000, true, puzzle)
        repeat(5) { i ->
            game = game.selectNumber(0).selectOperator('+').selectNumber(1)
                .selectOperator('+').selectNumber(2).selectOperator('×').selectNumber(3)
            assertEquals(i+1, game.progress)
            if (i < 4) game = game.clearBoard()
        }
        assertEquals(TwentyFourResult(1, 1003L, 200.6), game.result(2003))
        assertEquals(listOf(null, null, null, 24.0), game.values)
    }

    @Test fun clearingOrReplacingNumbersPreservesTheSelectedOperator() {
        val selected = TwentyFourRound(1000, false, puzzle).selectNumber(0).selectOperator('÷')
        val reset = selected.clearBoard()
        assertEquals(-1, reset.selected)
        assertEquals('÷', reset.operator)
        val result = reset.selectNumber(2).selectNumber(1)
        assertEquals(listOf(1.0, 1.5, null, 4.0), result.values)
        assertEquals(null, result.operator)
        assertEquals(1, result.selected)
        assertEquals(-1, result.selectNumber(1).selected)
        assertEquals(0, result.progress)
    }
}
