package astraploy.analysis

import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.doubleOrNull

// v93 applies JavaScript + directly to the raw record field. Fraction records store tishu as a string.
private fun addStoredValues(records: List<JsonObject>, key: String): JsonPrimitive {
    var number = 0.0
    var concatenation: String? = null
    for (record in records) {
        val field = record[key] as? JsonPrimitive
        if (concatenation != null || field?.isString == true) {
            concatenation = (concatenation ?: decimal(number)) + (field?.content ?: "undefined")
        } else {
            number += field?.doubleOrNull ?: if (field?.content == "null") 0.0 else Double.NaN
        }
    }
    return concatenation?.let(::JsonPrimitive) ?: JsonPrimitive(number)
}

internal fun fillHistoryRate(records: List<JsonObject>): String {
    val total = addStoredValues(records, "tishu")
    if (!total.isString && total.doubleOrNull == 0.0) return "0"
    val correct = addStoredValues(records, "duishu").doubleOrNull ?: Double.NaN
    return fixed(correct / (total.doubleOrNull ?: Double.NaN) * 100, 2)
}

// WebView Date.parse accepts both the en-US local display and the year-first format used by Chinese devices.
internal fun fillHistoryDate(value: String): Long? {
    val parts = Regex("[0-9]+").findAll(value).toList().map { it.value.toIntOrNull() ?: return null }
    if (parts.size !in 3..7) return null
    val yearFirst = parts[0] >= 1000
    val year = if (yearFirst) parts[0] else parts[2]
    val month = if (yearFirst) parts[1] else parts[0]
    val day = if (yearFirst) parts[2] else parts[1]
    val hour = parts.getOrElse(3) { 0 }
    val minute = parts.getOrElse(4) { 0 }
    val second = parts.getOrElse(5) { 0 }
    if (year < 1000 || month !in 1..12 || day !in 1..31 || hour !in 0..23 || minute !in 0..59 || second !in 0..59) return null
    val normalizedHour = when {
        value.contains("PM", ignoreCase = true) -> hour % 12 + 12
        value.contains("AM", ignoreCase = true) -> hour % 12
        else -> hour
    }
    return (((((year.toLong() * 13 + month) * 32 + day) * 24 + normalizedHour) * 60 + minute) * 60 + second)
}
