package astraploy.arithmetic

import astraploy.focus.FocusMix
import kotlinx.coroutines.flow.MutableStateFlow

import kotlin.test.*
import kotlinx.serialization.json.*
import astraploy.platform.PracticeStore

class ArithmeticRulesTest {
    @Test fun generatedQuestionsAndJudgmentsMatchV93() {
        val configurations = (1..18).map { Practice(it) } + listOf(
            Practice(0, custom = Custom(3, listOf("+", "-", "×", "÷"), "range", minimum = "10", maximum = "999")),
            Practice(0, custom = Custom(2, listOf("÷","×"), "fixed", fixed = "8")),
            Practice(0, custom = Custom(1, listOf("-"), "digits", 4)),
            Practice(-1, power = Power(3, listOf("square","cube"), false)),
            Practice(-1, power = Power(modes = listOf("cube","square"), minimum = "3", maximum = "30"))
        )
        configurations.forEachIndexed { index, config ->
            var seed = 938u
            val generator = Generator { seed = seed * 1664525u + 1013904223u; seed.toDouble() / 4294967296.0 }
            var hash = 2166136261u
            repeat(128) {
                val q = generator.generate(config)
                val a = q.answer
                val answers = listOf(a, a * .95, a * .97, a * .99, a * 1.01, a * 1.03, a * 1.05, a + 1, Double.NaN)
                val flags = answers.joinToString("") { if (q.accepts(it)) "1" else "0" }
                val line = listOf(q.kind, q.first, q.second, q.third, q.fourth, q.operator, q.formatted, flags).joinToString("|") + "\n"
                for (ch in line) hash = (hash xor ch.code.toUInt()) * 16777619u
            }
            assertEquals(arithmeticOracle[index], hash.toLong(), "v93 question/answer trace, configuration $config")
        }
    }
    @Test fun wholeSessionsMatchV93Storage() {
        val configurations = listOf(
            Practice(2), Practice(6), Practice(18),
            Practice(0, custom = Custom(3, listOf("+","-","×","÷"), "range", minimum = "10", maximum = "999")),
            Practice(-1, power = Power(3, listOf("square","cube"), false)), Practice(2, back = 1), Practice(18, back = 2)
        )
        configurations.forEachIndexed { index, config ->
            var seed = 938u
            val generator = Generator { seed = seed * 1664525u + 1013904223u; seed.toDouble() / 4294967296.0 }
            val model = ArithmeticSession(config, generator, 0)
            val questions = mutableListOf<Double>()
            var now = 0L
            repeat(10 + config.back) { step ->
                questions += model.current.answer
                val target = questions.getOrNull(step - config.back) ?: 0.0
                val answer = when {
                    step < config.back || step % 4 == 3 -> ""
                    step % 4 == 2 -> "0"
                    else -> (target * if (config.kind == 18) 100 else 1).toString()
                }
                now += 1151
                model.submit(answer, now)
            }
            val seconds = (now / 1000).toInt()
            assertTrue(model.finished)
            assertEquals(Json.parseToJsonElement(arithmeticSessionOracle[index]),
                model.history("2025-1-2 3:4:" + (5 + seconds), seconds), "v93 completed game: $config")
        }
    }
    @Test fun incomingChallengesMatchV93HistoryAndTiebreaks() {
        for (fixture in arithmeticChallenges) {
            val vector = Json.parseToJsonElement(fixture).jsonObject
            val map = mutableMapOf<String,String>()
            val store = object : PracticeStore {
                override val focusMix = MutableStateFlow(FocusMix.Silent)
                override fun setFocusMix(mix: FocusMix) { focusMix.value = mix }
                override fun get(key: String) = map[key]
                override fun put(key: String, value: String) { map[key] = value }
                override fun remove(key: String) { map.remove(key) }
            }
            val pk = assertNotNull(Challenge.parse(vector.getValue("source").toString()))
            pk.register(store, 1735787045000L)
            val inputs = vector.getValue("inputs").jsonArray
            for (input in inputs) pk.submit(input.jsonPrimitive.content)
            assertTrue(pk.finished)
            pk.saveResult(store, inputs.size)
            assertEquals(vector.field("result"), pk.result(inputs.size))
            assertEquals(vector.getValue("records"), Json.parseToJsonElement(map.getValue("pk_records")))
        }
    }
    @Test fun printableExerciseQuestionsMatchV93() {
        kinds.keys.forEachIndexed { index, kind ->
            var seed = 938u
            val gen = Generator { seed = seed * 1664525u + 1013904223u; seed.toDouble() / 4294967296.0 }
            var hash = 2166136261u
            repeat(128) {
                val question = gen.worksheet(Practice(kind))
                val answer = question.formatted.trimEnd('0').trimEnd('.')
                val text = question.text + "|" + answer + "\n"
                for (char in text) hash = (hash xor char.code.toUInt()) * 16777619u
            }
            assertEquals(arithmeticWorksheet[index], hash.toLong(), "printable worksheet kind $kind")
        }
    }

    @Test fun jsFormattingRoundsTheExactBinaryValue() {
        assertEquals("2.67", 2.675.fixed(2))
        assertEquals("1.00", 1.005.fixed(2))
        assertEquals("1.13", 1.125.fixed(2))
        assertEquals("-1.13", (-1.125).fixed(2))
        assertEquals("0.000", 0.0.fixed(3))
    }
}
