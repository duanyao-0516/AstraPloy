package astraploy.thinking

import kotlin.test.*

class SchulteScoreTest {
    @Test fun priorNumericRecordsAndStrictPkTies() {
        assertEquals(SchulteScore(3.25,-1.0),SchulteScore.load("\"3.25秒\""))
        val score = SchulteScore.load("""{"best":4,"bestToday":5}""")
        assertEquals(SchulteScore(3.25,3.25,false), score.finish(3.25,3.25))
        assertEquals(SchulteScore(4.0,4.5,true),score.finish(4.5,5.0))
        assertTrue(SchulteScore.load("""{"best":0,"bestToday":0}""").best.isNaN())
    }
}
