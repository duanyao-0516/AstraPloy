package astraploy.analysis

import kotlinx.serialization.json.*
import kotlin.test.*

class AnalysisSessionTest {
    @Test fun fractionKeyboardReadsBothSettingsInTheOriginalOrder() {
        val shuffled = listOf(1,6,2,8,3,7,4,9,5,0)
        val reversed = listOf(7,8,9,4,5,6,1,2,3,0)
        for (type in FillType.entries) {
            for (inverted in listOf(false, true)) {
                var draws = 0
                val keys = fillKeyboardLayout(type, randomMode = true, reversed = inverted) { draws++; .51 }
                assertEquals(if (type.subtype != null) 8 else 0, draws)
                assertEquals(when {
                    inverted && type !in listOf(FillType.YEAR_RATE, FillType.AVG) -> reversed
                    type.subtype != null -> shuffled
                    else -> (1..9).toList() + 0
                }, keys)
            }
        }
    }

    @Test fun resultsKeepTheV93UnitsForEachOfTheThreeFields() {
        for ((name, expected) in listOf(
            "增长率" to ChoiceResultUnits("%","%","%"), "基期量" to ChoiceResultUnits("","",""),
            "两期比重差" to ChoiceResultUnits("个百分点","个百分点","个百分点"),
            "差值增长率" to ChoiceResultUnits("%","",""), "两期比重差逆向" to ChoiceResultUnits("","%","%"),
            "拉动增长" to ChoiceResultUnits("个百分点","个百分点","%")
        )) assertEquals(expected, choiceResultUnits(name))
        assertEquals("123秒答对4题，快来试试吧！\nastraploy://practice?route=%2Fpages%2Fhome%2Fhome", choiceResultShare(123,4))
    }

    @Test fun worksheetMatchesRandomCustomAndPartialV93Scores() {
        var hash = 0x811c9dc5u
        for (seed in 0 until 128) {
            var state = seed.toUInt()*2654435761u
            var draws = 0
            val data = WorksheetData.random {
                draws++; state = state*1664525u+1013904223u; state.toDouble()/4294967296.0
            }
            val answers = data.solutions()
            val inputs = answers.mapIndexed { i,v -> listOf("",v,"0")[i%3] }
            val fields = listOf(decimal(data.a),decimal(data.b),fixed(data.rate1*100,1),fixed(data.rate2*100,1)) + answers +
                    listOf(inputs.indices.count { worksheetCorrect(inputs[it],answers[it]) },inputs.count { it.isNotEmpty() }) +
                    WorksheetData(seed*19.0,seed*21.0,(seed-50)/10.0,(seed-63)/10.0).solutions(true) + draws
            for (c in fields.joinToString("|")) hash = (hash xor c.code.toUInt())*16777619u
        }
        // node tests/parity/analysis-worksheet.cjs
        assertEquals("b7cc4c1b",hash.toString(16).padStart(8,'0'))
    }

    @Test fun mixedNumericAndStringHistoryCountsRetainV93CoercionAndDatesSortAcrossFormats() {
        fun record(total: JsonPrimitive) = buildJsonObject { put("tishu", total); put("duishu", 2) }
        assertEquals("0", fillHistoryRate(emptyList()))
        assertEquals("40.00", fillHistoryRate(listOf(record(JsonPrimitive(5)))))
        assertEquals("0.78", fillHistoryRate(listOf(record(JsonPrimitive(5)), record(JsonPrimitive("10")))))
        assertEquals(fillHistoryDate("12/1/2026, 5:08:37 PM"), fillHistoryDate("2026/12/1 17:08:37"))
    }

    @Test fun worksheetCustomLargeAmountsRetainToFixedPrecision() {
        assertEquals("1000000000000000128.00", fixed(1000000000000000128.0, 2))
        assertEquals("-100000000000000000000.00", fixed(-1e20, 2))
        assertEquals("1e+21", fixed(1e21, 2))
    }

    @Test fun comparisonSessionCountsAnIncorrectLastAnswerInTheSummary() {
        val answers = List(10) { JsonObject(mapOf("p" to JsonPrimitive(if (it < 7) 1 else 0))) }
        for (type in FillType.entries.filter { it.isComparison }) assertEquals(8,fillSessionCorrect(type,answers))
        assertEquals(7,fillSessionCorrect(FillType.BASE,answers))
    }

    @Test fun scoresRequireTheWholeSelectedStringAndSumSecondsEvenWhenSkipped() {
        val q = AnalysisQuestion("基期量","材料","问题","1",Options(0,listOf("A 1","B 1","C 2","D 3")))
        val result = analysisResult(listOf(q.record("A 1",5,false),q.record("B 1",3,false),q.record(null,2,true)),
            "2026-12-01 09:00:00","随机","困难")
        assertEquals(3,result.integer("allCount"))
        assertEquals(1,result.integer("correct"))
        assertEquals(10,result.integer("time"))
        assertFalse("chooseAnswer" in result.records("list").last())
    }

    @Test fun historicalAnswerIndicesRemainReadableAndInternalQueriesRetainTheirTypes() {
        val old = buildJsonObject { put("right",1); putJsonArray("selectData") { add("A 1"); add("B 2") } }
        assertEquals("B 2",old.rightChoice())
        assertEquals(FillType.LARGE_FRACTION.name, analysisRoute("/pages/ziliao/fenshu/fenshu?type=fenshu_gt",null).fill)
        assertEquals("table",analysisRoute("/pages/suiji/suiji",null).fill)
    }
}
