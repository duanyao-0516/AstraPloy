package astraploy.thinking

import kotlinx.serialization.json.*

internal data class SchulteScore(val best: Double, val today: Double, val won: Boolean = false) {
    fun finish(seconds: Double, opponent: Double?) = SchulteScore(
        if (best == -1.0 || seconds < best) seconds else best,
        if (today == -1.0 || seconds < today) seconds else today,
        opponent != null && seconds < opponent
    )

    fun record() = buildJsonObject {
        put("best", if (best.isFinite()) JsonPrimitive(best) else JsonNull)
        put("bestToday", if (today.isFinite()) JsonPrimitive(today) else JsonNull)
    }.toString()

    companion object {
        private fun truthy(value: JsonElement?) = when {
            value == null || value === JsonNull -> false
            value !is JsonPrimitive -> true
            value.isString -> value.content.isNotEmpty()
            value.booleanOrNull != null -> value.boolean
            else -> value.doubleOrNull != 0.0
        }

        // parseFloat consumes the initial numeric prefix, including in imported string records.
        fun parse(value: JsonElement?) = (value as? JsonPrimitive)?.content?.trimStart()?.let {
            Regex("^[+-]?(?:Infinity|(?:[0-9]+(?:\\.[0-9]*)?|\\.[0-9]+)(?:[eE][+-]?[0-9]+)?)")
                .find(it)?.value?.toDoubleOrNull()
        } ?: Double.NaN

        fun load(raw: String?): SchulteScore {
            val old = raw?.let { runCatching { Json.parseToJsonElement(it) }.getOrNull() }
            if (!truthy(old)) return SchulteScore(-1.0,-1.0)
            val record = old as? JsonObject
            return SchulteScore(parse(record?.get("best")?.takeIf(::truthy) ?: old),
                record?.get("bestToday")?.takeIf(::truthy)?.let(::parse) ?: -1.0)
        }
    }
}
