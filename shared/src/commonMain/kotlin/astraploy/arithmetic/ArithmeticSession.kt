package astraploy.arithmetic

import astraploy.platform.PracticeStore
import kotlinx.serialization.json.*

internal fun secondsText(seconds: Int) = "${seconds / 3600}:${seconds / 60 % 60}:${seconds % 60}"
internal fun parseSeconds(time: String): Int {
    val parts = time.split(':').map { it.toIntOrNull() ?: return 0 }
    return if (parts.size == 3) parts[0] * 3600 + parts[1] * 60 + parts[2] else 0
}
internal fun JsonObject.field(name: String): String = (this[name] as? JsonPrimitive)?.contentOrNull.orEmpty()
internal fun JsonObject.questions(): List<JsonObject> = (this["questions"] as? JsonArray)?.filterIsInstance<JsonObject>().orEmpty()

internal fun PracticeStore.readList(key: String): List<JsonObject> {
    val raw = get(key) ?: return emptyList()
    val parsed = runCatching { Json.parseToJsonElement(raw) }.getOrNull()
    val value = if (parsed is JsonPrimitive && parsed.isString) {
        runCatching { Json.parseToJsonElement(parsed.content) }.getOrNull()
    } else parsed
    return (value as? JsonArray)?.filterIsInstance<JsonObject>().orEmpty()
}

internal data class Response(
    val question: Question, val elapsed: Double?, val entered: Double? = null, val correct: Boolean? = null
)

private val inputPrefix = Regex("""^[+-]?(?:(?:[0-9]+\.?[0-9]*|\.[0-9]+)(?:[eE][+-]?[0-9]+)?|Infinity)""")
internal fun parseAnswer(value: String): Double = inputPrefix.find(value.trimStart())?.value?.toDoubleOrNull() ?: Double.NaN

internal class ArithmeticSession(
    val config: Practice, val generator: Generator, startedAt: Long, keyboardMode: String = "normal",
    restarting: Boolean = false
) {
    var current: Question
        private set
    val keyboard: List<Int>
    init {
        // Initial load generates the first problem before laying out the keyboard. Restart
        // regenerates the keyboard first, which matters when both consume the random stream.
        if (restarting) {
            keyboard = generator.keyboard(keyboardMode)
            current = generator.generate(config)
        } else {
            current = generator.generate(config)
            keyboard = generator.keyboard(keyboardMode)
        }
    }
    var number = 1
        private set
    var questionStart = startedAt
        private set
    var finished = false
        private set
    var lastCorrect: Boolean? = null
        private set
    val responses = mutableListOf<Response>()
    val warmUp: Boolean get() = number <= config.back
    val correctCount: Int get() = responses.count { it.correct == true }
    fun submit(input: String, now: Long) {
        if (finished) return
        val value = parseAnswer(input) / if (config.kind == 18) 100.0 else 1.0
        val elapsed = ((now - questionStart) / 1000.0).fixed(1).toDouble()
        if (config.back == 0) {
            lastCorrect = current.accepts(value)
            responses += Response(current, elapsed, value, lastCorrect)
            // The original calls init even after the final answer, before it captures errorRange.
            current = generator.generate(config)
            finished = number >= config.count
        } else {
            if (warmUp) {
                responses += Response(current, elapsed)
            } else {
                val index = number - config.back - 1
                val target = responses[index]
                lastCorrect = target.question.accepts(value)
                responses[index] = target.copy(entered = value, correct = lastCorrect)
                if (number < config.count + config.back) responses += Response(current, null)
            }
            finished = number >= config.count + config.back
            if (!finished) current = generator.generate(config)
        }
        number++
        questionStart = now
    }

    fun history(date: String, seconds: Int): JsonObject {
        val answered = responses.filter { it.correct != null }
        return buildJsonObject {
            put("date", date)
            put("accuracy", if (answered.isEmpty()) 0 else jsRound(correctCount.toDouble() / answered.size * 100))
            put("tishu", answered.size)
            put("duishu", correctCount)
            put("timeTaken", secondsText(seconds))
            put("tixing", config.title)
            put("evaluation", config.rating(correctCount, answered.size, seconds))
            put("tihao", config.kind)
            put("errorRange", tolerance(config.kind, current.operator)?.let(::JsonPrimitive) ?: JsonNull)
            put("mode", if (config.back == 0) "" else "${config.back}-back")
            put("nback", config.back)
            put("questions", buildJsonArray {
                for (item in answered) add(buildJsonObject {
                    put("question", item.question.text)
                    val user = item.entered
                    put("userAnswer", when {
                        user == null || user == 0.0 || user.isNaN() -> JsonPrimitive("未作答")
                        !user.isFinite() -> JsonNull
                        else -> numberJson(user)
                    })
                    put("correctAnswer", if (config.back == 0) numberJson(item.question.answer) else JsonPrimitive(item.question.formatted))
                    put("isCorrect", item.correct == true)
                    put("tihao", config.kind)
                    put("questionTime", item.elapsed?.takeUnless { it == 0.0 }?.let(::numberJson) ?: JsonNull)
                })
            })
        }
    }
}

private fun numberJson(number: Double): JsonElement = when {
    !number.isFinite() -> JsonNull
    number >= Long.MIN_VALUE.toDouble() && number < Long.MAX_VALUE.toDouble() && number.toLong().toDouble() == number -> JsonPrimitive(number.toLong())
    else -> JsonPrimitive(number)
}

private val summaryKeys = setOf("date", "accuracy", "tishu", "duishu", "timeTaken", "tixing",
    "evaluation", "tihao", "errorRange", "mode", "_hid", "isExpanded")
private fun JsonObject.compact() = JsonObject(filterKeys { it in summaryKeys })

internal class History(private val store: PracticeStore) {
    private var aboveLimit = false
    private var writes = 0

    fun append(record: JsonObject) {
        val previous = store.readList("quiz_histories").toMutableList()
        val total = previous.sumOf { it.field("tishu").toIntOrNull() ?: 0 }
        val retained = when {
            total <= 1500 && previous.size <= 1500 -> {
                aboveLimit = false
                writes = 0
                previous
            }
            !aboveLimit -> {
                aboveLimit = true
                writes = 0
                previous.indices.filter { previous[it]["questions"] is JsonArray }.take(3).forEach { previous[it] = previous[it].compact() }
                previous
            }
            ++writes % 10 == 0 -> compact(previous)
            else -> previous
        }
        store.put("quiz_histories", JsonPrimitive(JsonArray(retained + record).toString()).toString())
    }

    fun load(): List<JsonObject> {
        val previous = store.readList("quiz_histories")
        val normalized = previous.mapIndexed { index, record ->
            val questions = record.questions()
            val kind = record.field("tihao").toIntOrNull() ?: questions.firstOrNull()?.field("tihao")?.toIntOrNull() ?: 1
            val title = record.field("tixing").ifEmpty { questions.firstOrNull()?.field("tixing").orEmpty().ifEmpty { "未知题型" } }
            val date = record.field("date")
            buildJsonObject {
                for ((k,v) in record) put(k,v)
                put("questions",JsonArray(questions))
                put("tishu",record.field("tishu").toIntOrNull() ?: questions.size)
                put("duishu",record.field("duishu").toIntOrNull() ?: questions.count { it.field("isCorrect") == "true" })
                put("tihao",kind)
                put("tixing",title)
                put("date",date)
                put("evaluation", record.field("evaluation"))
                put("timeTaken", record.field("timeTaken"))
                put("errorRange", record["errorRange"] ?: JsonNull)
                put("mode", record.field("mode"))
                put("_hid", record.field("_hid").ifEmpty { record.field("id").ifEmpty { "${date}_${kind}_${title}_$index" } })
                put("isExpanded",false)
            }
        }
        val restricted = compact(normalized)
        if (restricted != normalized) store.put("quiz_histories", JsonPrimitive(JsonArray(restricted).toString()).toString())
        return restricted.asReversed()
    }

    private fun compact(records: List<JsonObject>): List<JsonObject> {
        if (records.size <= 1500 && records.sumOf { it.field("tishu").toIntOrNull() ?: 0 } <= 1500) return records
        var sum = 0
        var cutoff = 0
        for (index in records.indices.reversed()) {
            sum += records[index].field("tishu").toIntOrNull() ?: 0
            if (sum > 1500) { cutoff = index + 1; break }
        }
        if (sum <= 1500 && records.size > 1500) cutoff = records.size - 1500
        return records.mapIndexed { index, record ->
            if (index < cutoff && record["questions"] is JsonArray) record.compact() else record
        }.takeLast(1500)
    }
}
