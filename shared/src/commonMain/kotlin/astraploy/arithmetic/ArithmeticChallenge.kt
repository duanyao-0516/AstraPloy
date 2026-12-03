package astraploy.arithmetic

import astraploy.platform.PracticeStore
import kotlinx.serialization.json.*
import kotlin.math.abs

private fun titleTolerance(title: String): Double? = when (title) {
    "三位数除以一位数" -> 0.01
    "三位数除以两位数", "五位数除以三位数" -> 0.03
    "乘法估算" -> 0.05
    else -> null
}

private fun JsonObject.withFields(vararg fields: Pair<String, JsonElement>) = JsonObject(this + fields.toMap())

internal class Challenge private constructor(val source: JsonObject) {
    val title = source.field("tixing")
    val id = source.field("pkId")
    val invitation = source.getValue("originalHistory").jsonObject
    var original = invitation
        private set
    val questions = source.questions()
    val answers = mutableListOf<JsonObject>()
    val current: JsonObject get() = questions[answers.size]
    val finished get() = answers.size == questions.size
    val correct get() = answers.count { it.field("isCorrect") == "true" }
    val score get() = (correct.toDouble() / questions.size * 100.0).fixed(1)
    private var range: Double? = null

    fun register(store: PracticeStore, now: Long, outgoing: Boolean = false) {
        val saved = store.readList("pk_records")
        var record = saved.firstOrNull { it.field("id") == id }
        if (record == null) {
            val receivedRange = source["errorRange"]?.let { it as? JsonPrimitive }?.doubleOrNull
            val history = original.withFields("errorRange" to (receivedRange?.let(::JsonPrimitive) ?: JsonNull))
            record = buildJsonObject {
                put("id",id)
                put("originalHistory",history)
                put("questions", JsonArray(questions.map { it.withFields("tihao" to source.getValue("tihao")) }))
                put("status","waiting")
                put("challenger",JsonNull)
                put("createTime",now)
            }
            store.put("pk_records", JsonArray(saved.takeLast(if (outgoing) 99 else 49) + record).toString())
        }
        val savedHistory = record["originalHistory"] as? JsonObject
        original = savedHistory?.takeIf { it.field("accuracy").toDoubleOrNull()?.isFinite() == true } ?: invitation
        range = savedHistory?.field("errorRange")?.toDoubleOrNull()?.takeUnless { it == 0.0 } ?: titleTolerance(title)
    }

    fun submit(raw: String): Boolean {
        if (finished) return false
        val value = parseAnswer(raw) / if (title == "三位数除以四位数") 100.0 else 1.0
        val answer = current.field("correctAnswer").toDouble()
        val fraction = range
        val judged = if (fraction == null) abs(value - answer) < 0.0001 else abs((value - answer) / answer) <= fraction
        val typed = if (title != "三位数除以四位数") raw else if (value.isFinite() && value.toLong().toDouble() == value) value.toLong().toString() else value.toString()
        answers += current.withFields(
            "userAnswer" to JsonPrimitive(typed.ifEmpty { "未作答" }),
            "isCorrect" to JsonPrimitive(judged)
        )
        return judged
    }

    fun result(seconds: Int): String {
        val opponent = original.field("accuracy").toDouble()
        val otherSeconds = parseSeconds(original.field("timeTaken"))
        return when {
            score.toDouble() > opponent -> "恭喜你赢了！"
            score.toDouble() < opponent -> "继续加油！"
            seconds < otherSeconds -> "恭喜你赢了！用时更短！"
            seconds > otherSeconds -> "继续加油！对方用时更短！"
            else -> "平局！"
        }
    }
    fun saveResult(store: PracticeStore, seconds: Int) {
        val challenger = buildJsonObject {
            put("score",score)
            put("correctCount",correct)
            put("totalCount",questions.size)
            put("answers",JsonArray(answers))
            put("timeTaken",secondsText(seconds))
        }
        store.put("pk_records", JsonArray(store.readList("pk_records").map {
            if (it.field("id") != id) it else it.withFields("status" to JsonPrimitive("completed"), "challenger" to challenger)
        }).toString())
    }

    companion object {
        fun parse(raw: String): Challenge? {
            if (raw.length > 128 * 1024) return null
            val obj = runCatching { Json.parseToJsonElement(raw) as? JsonObject }.getOrNull() ?: return null
            fun isString(value: JsonElement?) = (value as? JsonPrimitive)?.isString == true
            fun number(value: JsonElement?) = (value as? JsonPrimitive)?.takeUnless { it.isString }?.doubleOrNull?.takeIf { it.isFinite() }
            val title = obj["tixing"]
            val kind = number(obj["tihao"]) ?: return null
            val original = obj["originalHistory"] as? JsonObject ?: return null
            val accuracy = number(original["accuracy"]) ?: return null
            val questions = obj["questions"] as? JsonArray ?: return null
            if (!isString(obj["pkId"]) || !Regex("pk_[0-9]{1,16}").matches(obj.field("pkId"))
                || !isString(title) || obj.field("tixing").length > 128 || kind != kind.toInt().toDouble() || kind !in -1.0..18.0
                || accuracy !in 0.0..100.0 || !isString(original["timeTaken"]) || original.field("timeTaken").length > 32
                || questions.size !in 1..100 || questions.any { item -> item !is JsonObject || !isString(item["question"])
                    || item.field("question").length !in 1..384 || number(item["correctAnswer"]) == null }) return null
            return Challenge(obj)
        }
        fun create(history: JsonObject, now: Long): Challenge? {
            if (history.field("mode") in listOf("1-back", "2-back")) return null
            val title = history.field("tixing")
            val fraction = if (title == "三位数除以四位数") 0.03 else titleTolerance(title)
            val error = fraction?.let(::JsonPrimitive) ?: JsonNull
            val kind = history["tihao"] ?: return null
            return parse(buildJsonObject {
                put("pkId","pk_$now")
                put("tixing",title)
                put("tihao",kind)
                put("errorRange",error)
                put("questions",JsonArray(history.questions().map { it.withFields("tihao" to kind, "errorRange" to error) }))
                put("originalHistory",history.withFields("errorRange" to error))
            }.toString())
        }
    }
}

private fun uriEncode(text: String): String = buildString {
    val hex = "0123456789ABCDEF"
    for (byte in text.encodeToByteArray()) {
        val value = byte.toInt() and 255
        val char = value.toChar()
        if (char in 'a'..'z' || char in 'A'..'Z' || char in '0'..'9' || char in "-_.!~*'()") append(char)
        else { append('%'); append(hex[value / 16]); append(hex[value % 16]) }
    }
}

internal fun Challenge.shareText(): String {
    val route = "/pages/calc/calc?pkData=" + uriEncode(source.toString())
    return "来挑战${title}题目！\nastraploy://practice?route=" + uriEncode(route)
}
