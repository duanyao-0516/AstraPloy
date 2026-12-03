package astraploy.thinking

import astraploy.focus.FocusMix
import kotlinx.coroutines.flow.MutableStateFlow

import kotlin.test.Test
import kotlin.test.assertEquals

class StroopParityTest {
    @Test
    fun v93QuestionsAndMemorySchedule() {
        for ((levelIndex, fixtures) in stroopOracle.withIndex()) for ((seed, expected) in fixtures.withIndex()) {
            var state = (seed + 1).toUInt() * 2654435761u
            var draws = 0
            val generator = StroopGenerator(GameRandom {
                draws++
                state = 1664525u * state + 1013904223u
                state.toDouble() / 4294967296.0
            })
            fun words(items: List<StroopWord>) = items.joinToString("|") { "${it.text},${it.color},${it.frame}" }
            val level = levelIndex + 1
            val trace = if (level == 9) {
                val memory = generator.memory()
                listOf(draws, words(memory.words), memory.questions.joinToString("|") { it.prompt + "=" + it.answer })
            } else {
                val q = generator.question(level)
                listOf(draws, words(q.words), q.prompt, q.answer, q.choices.joinToString(","))
            }.joinToString("\u001e")
            assertEquals(expected, trace.hashCode(), "level $level seed $seed\n$trace")
        }
    }
}

class StroopScoringTest {
    @Test
    fun twoRoundsOnSamePageRetainScoreAndLongestStreak() {
        var state = StroopScore()
        state = "1110010111".fold(state.start(1)) { s, bit -> s.answer(bit == '1') }
        assertEquals(StroopScore(7, 10, 3, 3), state)
        state = "1111111111".fold(state.start(1)) { s, bit -> s.answer(bit == '1') }
        assertEquals(StroopScore(17, 10, 10, 10), state)
        assertEquals(StroopScore(0, 10, 10, 10), state.start(8))
    }

    @Test
    fun partialRecordAndDifferentLevelKeysSurvive() {
        val data = mutableMapOf("stroop_best_records" to """[{"accuracy":70,"time":2000,"streak":3}]""")
        val store = object : astraploy.platform.PracticeStore {
            override val focusMix = MutableStateFlow(FocusMix.Silent)
            override fun setFocusMix(mix: FocusMix) { focusMix.value = mix }
            override fun get(key: String) = data[key]
            override fun put(key: String, value: String) { data[key] = value }
            override fun remove(key: String) { data.remove(key) }
            override fun shareText(text: String) {}
        }
        val records = StroopRecords(store)
        assertEquals(false, records.submit(1, 6, 3, 60, 400))
        assertEquals(false, records.submit(1, 7, 4, 70, 2000))
        assertEquals(true, records.submit(1, 7, 4, 70, 1900))
        assertEquals(true, records.submit(8, 25, 0, 100, 15000))
        assertEquals(false, records.submit(8, 32, 0, 100, 16000))
        val old = data["stroop_best_records"]
        assertEquals(false, records.submit(9, 0, 0, 80, 800))
        assertEquals(true, records.submit(9, 0, 0, 100, 1300))
        assertEquals(old, data["stroop_best_records"])
        assertEquals(1300L, records.best(9))
        assertEquals(null, StroopRecords(store).best(9))
    }
}
