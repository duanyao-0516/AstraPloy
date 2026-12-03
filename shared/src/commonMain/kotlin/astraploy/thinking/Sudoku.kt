package astraploy.thinking

internal data class Sudoku(val solution: List<Int>, val clues: List<Int>, val attempts: Int) {
    companion object {
        fun generate(level: Int, random: GameRandom): Sudoku {
            var attempts = 0
            while (true) {
                val layout = solution(random)
                val clues = IntArray(81) { if (level < random.index(4) + if (level < 4) 1 else 2) layout[it] else 0 }
                for (r in 0..7) for (s in r+1..8) for (c in 0..7) for (d in c+1..8) {
                    val corners = intArrayOf(9*r+c,9*r+d,9*s+c,9*s+d)
                    if (layout[corners[0]] == layout[corners[3]] && layout[corners[1]] == layout[corners[2]] &&
                        corners.all { clues[it] == 0 }) {
                        val pos = corners[random.index(4)]
                        clues[pos] = layout[pos]
                    }
                }
                attempts++
                if (unique(clues) || attempts == 250) return Sudoku(layout.toList(), clues.toList(), attempts)
            }
        }
        private val peers = Array(81) { i ->
            (0..80).filter { j -> i != j && (i/9 == j/9 || i%9 == j%9 || (i/27 == j/27 && i%9/3 == j%9/3)) }
        }
        private fun solution(random: GameRandom): IntArray {
            val board = IntArray(81)
            fun fill(i: Int): Boolean {
                if (i == 81) return true
                val candidates = (1..9).toMutableList()
                for (p in peers[i]) if (board[p] != 0) candidates[board[p]-1] = 0
                val sorted = List(9) { candidates.removeAt(random.index(candidates.size)) }
                for (digit in sorted) if (digit != 0) {
                    board[i] = digit
                    if (fill(i+1)) return true
                    board[i] = 0
                }
                return false
            }
            fill(0)
            return board
        }
        private fun unique(clues: IntArray): Boolean {
            val board = clues.copyOf()
            var calls = 0
            var solutions = 0
            fun visit(i: Int) {
                if (++calls >= 100000 || solutions >= 2) return
                if (i == 81) { solutions++; return }
                if (board[i] != 0) { visit(i+1); return }
                for (digit in 1..9) if (peers[i].none { board[it] == digit }) {
                    board[i] = digit
                    visit(i+1)
                }
                board[i] = 0
            }
            visit(0)
            return solutions == 1 && calls < 100000
        }
    }
}

/** v93 shares the displayed array with the clues after reset, or with the answer after reveal. */
internal class SudokuBoard(puzzle: Sudoku) {
    val clues = puzzle.clues.toMutableList()
    private val solution = puzzle.solution.toMutableList()
    var values = puzzle.clues.toMutableList()
        private set
    var selected = clues.indexOf(0)
        private set

    fun select(index: Int) { if (clues[index] == 0) selected = index }
    fun input(digit: Int) { if (selected in values.indices) values[selected] = digit }
    fun reset() { values = clues }
    fun reveal() { values = solution }
    fun isSolved() = values == solution
}
