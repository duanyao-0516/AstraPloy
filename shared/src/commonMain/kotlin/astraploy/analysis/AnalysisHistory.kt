package astraploy.analysis

import astraploy.platform.PracticeStore
import kotlinx.serialization.json.*

internal fun JsonObject.string(key: String): String = (get(key) as? JsonPrimitive)?.contentOrNull.orEmpty()
internal fun JsonObject.integer(key: String): Int = (get(key) as? JsonPrimitive)?.intOrNull ?: 0
internal fun JsonObject.records(key: String): List<JsonObject> = (get(key) as? JsonArray)?.filterIsInstance<JsonObject>().orEmpty()
internal fun JsonObject.choices(): List<String> = (get("selectData") as? JsonArray)?.mapNotNull { (it as? JsonPrimitive)?.contentOrNull }.orEmpty()
internal fun JsonObject.rightChoice() = choices().getOrNull(listOf("answerIndex", "answer", "right").firstNotNullOfOrNull { (get(it) as? JsonPrimitive)?.intOrNull } ?: -1)

internal fun uriComponent(value: String): String = buildString {
    val digits = "0123456789ABCDEF"
    for (byte in value.encodeToByteArray()) {
        val code = byte.toInt() and 255
        val c = code.toChar()
        if (c in 'A'..'Z' || c in 'a'..'z' || c in '0'..'9' || c in "-_.!~*'()") append(c)
        else { append('%'); append(digits[code / 16]); append(digits[code % 16]) }
    }
}

internal fun AnalysisQuestion.record(answer: String?, elapsed: Int, formulaMode: Boolean): JsonObject = buildJsonObject {
    put("img", "http://towxml.17gk.cn/?tex=" + uriComponent(formula))
    put("formulaLatex", formula)
    put("timu", material)
    put("wenti", prompt)
    put("selectData", JsonArray(answers.choices.map(::JsonPrimitive)))
    put("name", name)
    put("answerIndex", answers.correctIndex)
    put("tishow", if (formulaMode) 1 else 0)
    put("tishi", hint)
    put("time", elapsed)
    answer?.let { put("chooseAnswer", it) }
    table?.let { rows ->
        putJsonArray("table") { rows.forEach { row ->
            addJsonObject { put("id", row.id); put("name", row.year); put("date", row.amount); put("address", row.rate) }
        } }
    }
}

internal fun analysisResult(items: List<JsonObject>, date: String, type: String, difficulty: String) = buildJsonObject {
    put("allCount", items.size)
    put("correct", items.count { it["chooseAnswer"] is JsonPrimitive && it.string("chooseAnswer") == it.rightChoice() })
    put("time", items.sumOf { it.integer("time") })
    put("list", JsonArray(items))
    put("date", date)
    put("tixing", type)
    put("nandu", difficulty)
}

internal object AnalysisHistory {
    private const val key = "listData"
    private var overLimit = false
    private var cleanupCount = 0
    private fun read(store: PracticeStore): List<JsonObject> = store.get(key)?.let {
        (runCatching { Json.parseToJsonElement(it) }.getOrNull() as? JsonArray)?.filterIsInstance<JsonObject>()
    }.orEmpty()

    private fun summary(record: JsonObject) = JsonObject(record.filterKeys { it in setOf("allCount", "correct", "time", "date", "tixing", "nandu") })
    private fun compact(records: List<JsonObject>, opening: Boolean): List<JsonObject> {
        var retainedQuestions = 0
        var split = records.size
        for (i in records.indices.reversed()) {
            retainedQuestions += records[i].integer("allCount")
            if (retainedQuestions > 1500) { split = i + 1; break }
        }
        if (opening && retainedQuestions <= 1500 && records.size > 1500) split = records.size - 1500
        return records.mapIndexed { index, record -> if (index < split && record.containsKey("list")) summary(record) else record }.takeLast(1500)
    }
    fun load(store: PracticeStore): List<JsonObject> {
        val records = read(store)
        if (records.sumOf { it.integer("allCount") } <= 1500 && records.size <= 1500) return records.asReversed()
        val cleaned = compact(records, true)
        // v93 mutates records in place. It persists on the history screen only when the array is shortened.
        if (cleaned.size != records.size) store.put(key, JsonArray(cleaned).toString())
        return cleaned.asReversed()
    }

    fun append(store: PracticeStore, record: JsonObject) {
        val records = read(store)
        val retained = if (records.isEmpty() || (records.sumOf { it.integer("allCount") } <= 1500 && records.size <= 1500)) {
            if (records.isNotEmpty()) { overLimit = false; cleanupCount = 0 }
            records
        } else if (!overLimit) {
            overLimit = true
            cleanupCount = 0
            var removed = 0
            records.map { if (removed < 3 && it.containsKey("list")) { removed++; summary(it) } else it }
        } else if (++cleanupCount % 10 == 0) compact(records, false) else records
        store.put(key, JsonArray(retained + record).toString())
    }
    fun clear(store: PracticeStore) = store.remove(key)
}
