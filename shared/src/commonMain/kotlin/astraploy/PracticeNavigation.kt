package astraploy

internal val shareEntries = setOf("/pages/home/home", "/pages/choose/choose", "/pages/index/index",
    "/pages/youxi/youxi", "/pages/ziliao/ziliao", "/pages/ziliao/xuanze/index/index",
    "/package-shutui/pages/shutui/index", "/pages/tomato/index/index")

private val arithmeticPages = setOf("pages/choose/choose", "pages/calc/calc", "pages/calcnback/calc",
    "pages/customcalc/customcalc", "pages/wait/wait", "pages/calchistory/history")
private val archivePages = setOf("pages/grid/grid", "pages/tabone/tabone", "pages/chucun/chucun",
    "pages/logs/logs", "pages/today/today", "pages/learn/learn")

internal fun practiceDestination(route: String?): String {
    val path = route?.substringBefore('?')?.trimStart('/') ?: return "home"
    return when {
        path in arithmeticPages -> "arithmetic"
        path in archivePages -> "archive"
        path.startsWith("package-shutui/pages/shutui/") -> "reasoning"
        path.startsWith("pages/ziliao/xuanze/") -> "choice"
        path == "pages/suiji/suiji" || path.startsWith("pages/ziliao/") -> "fill"
        path.startsWith("pages/tomato/") -> "focus"
        path.startsWith("pages/quantity/") -> "quantity"
        path in gameDestinations || path == "pages/youxi/youxi" -> "thinking"
        else -> "home"
    }
}

internal val gameDestinations = mapOf(
    "pages/index/index" to "舒尔特方格", "pages/game/game" to "舒尔特方格",
    "pages/youxi/memory/memory" to "滚动舒尔特", "pages/youxi/memory/game/game" to "滚动舒尔特",
    "pages/youxi/zhaocha/zhaochaselect" to "文字找茬", "pages/youxi/zhaocha/zhaocha" to "文字找茬",
    "pages/shudu/shudu" to "数独", "pages/shudu/game/game" to "数独",
    "pages/guessnum/guessnum" to "猜数字", "pages/guessnum/game/game" to "猜数字",
    "pages/twentyfour/index" to "24点", "pages/twentyfour/success" to "24点",
    "pages/youxi/immediate/immediate" to "瞬间记忆", "pages/youxi/immediate/game/game" to "瞬间记忆",
    "pages/youxi/lightning/lightning" to "闪电心算", "pages/youxi/stroop/stroop" to "斯特鲁普",
    "pages/youxi/rotate/rotate" to "图形旋转"
)

internal fun routeOptions(raw: String?): Map<String,String> {
    fun decode(value: String): String {
        val bytes = mutableListOf<Byte>(); var i = 0
        while (i < value.length) {
            if (value[i] == '%' && i+2 < value.length) {
                val num = value.substring(i+1,i+3).toIntOrNull(16)
                if (num != null) { bytes += num.toByte(); i += 3; continue }
            }
            val start = i++
            while (i < value.length && value[i] != '%') i++
            bytes.addAll(value.substring(start,i).encodeToByteArray().toList())
        }
        return bytes.toByteArray().decodeToString()
    }
    return raw.orEmpty().substringAfter('?',"").split('&').filter { '=' in it }.associate {
        decode(it.substringBefore('=')) to decode(it.substringAfter('='))
    }
}
