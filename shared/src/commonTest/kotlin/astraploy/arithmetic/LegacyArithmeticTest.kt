package astraploy.arithmetic

import kotlin.test.*
import kotlinx.serialization.json.*

class LegacyArithmeticTest {
    @Test fun oldRoutesMatchTheirOwnV93GeneratorsAndRecords() {
        for (data in legacyArithmeticSessions) {
            val fixture = Json.parseToJsonElement(data).jsonObject
            val params = fixture.getValue("params").jsonObject.mapValues { it.value.jsonPrimitive.content }
            val config = assertNotNull(practiceFromRoute(params))
            val mode = params.getValue("mode")
            var seed=938u
            val quiz=LegacyQuiz(config.kind==0,config,mode,Generator { seed=seed*1664525u+1013904223u;seed.toDouble()/4294967296.0 })
            val trace=fixture.getValue("trace").jsonArray
            trace.forEach { item ->
                val row=item.jsonArray.map { it.jsonPrimitive.content }
                assertEquals(row.subList(0,3).joinToString(" "),quiz.current.text)
                quiz.submit(row.last())
            }
            assertTrue(quiz.done)
            val seconds=trace.size
            val date=if(config.kind==0) "fixture-local" else "2025-1-2 3:4:${5+seconds}"
            assertEquals(fixture.getValue("expected"),quiz.record(seconds,date,mode=="2-back"), "$config $mode")
        }
    }
}
