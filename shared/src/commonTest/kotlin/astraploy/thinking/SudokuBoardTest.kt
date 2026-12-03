package astraploy.thinking

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

class SudokuBoardTest {
    @Test fun resetAndRevealPreserveTheArchivedPageArrayReferences() {
        val game = SudokuBoard(Sudoku(listOf(1,2,3),listOf(0,0,3),1))
        game.input(2)
        assertEquals(listOf(0,0,3),game.clues)
        game.reset()
        game.input(2)
        assertEquals(listOf(2,0,3),game.clues)
        game.select(1)
        game.select(0)
        assertEquals(1,game.selected)
        assertFalse(game.isSolved())
        game.reveal()
        game.input(4)
        assertTrue(game.isSolved())
    }
}
