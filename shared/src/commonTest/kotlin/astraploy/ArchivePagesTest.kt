package astraploy

import kotlin.test.*
import kotlinx.serialization.json.*

class ArchivePagesTest {
    @Test fun calculatorKeepsOriginalInputTypes() {
        for(vector in taboneVectors) {
            val fixture=Json.parseToJsonElement(vector).jsonObject
            val input=fixture.getValue("input").jsonArray.map { it.jsonPrimitive.content }
            val expected=fixture.getValue("output").jsonArray.map { it.jsonPrimitive.content }
            assertEquals(expected,archiveCalculator(input[0],input[1],input[2],input[3]))
        }
    }
    @Test fun gridChecksTapOrderAndReportsElapsedWallTime() {
        var seed=938u
        val board=ArchiveGrid(10000) {seed=seed*1664525u+1013904223u;seed.toDouble()/4294967296.0}
        assertEquals(archivedCells,board.cells)
        assertNull(board.select(2,10005));assertEquals(0,board.score)
        for(i in 1..24) {
            assertNull(board.select(i,10100));assertEquals(i,board.score)
            assertNull(board.select(i,10110));assertEquals(i,board.score)
        }
        assertEquals(3.289,board.select(25,13289))
        assertNull(board.select(25,13290))
        assertEquals(archivedGridClock,listOf(0,1,59,60,3599,3600,21599,21600).map(::archiveGridClock))
    }
}
