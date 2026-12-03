package astraploy.analysis

internal data class AnalysisRoute(val page: String, val options: Map<String,String>, val fill: String = "")
internal fun analysisRoute(raw: String?, section: String?): AnalysisRoute {
    val path = raw.orEmpty().substringBefore('?').trimStart('/')
    val options = astraploy.routeOptions(raw)
    val fill = when (path.removePrefix("pages/ziliao/")) {
        "calc" -> FillType.BASE
        "zengliang" -> FillType.INCREASE
        "baihuafen" -> FillType.TO_PERCENT
        "fenhuabai" -> FillType.TO_FRACTION
        "column" -> FillType.YEAR_RATE
        "pingjunshu" -> FillType.AVG
        "fenshu/fenshu" -> when (options["type"]) { "fenshu_gt" -> FillType.LARGE_FRACTION; "jiqibizhong" -> FillType.PAST_SHARE; else -> FillType.SMALL_FRACTION }
        "bidaxiao/bidaxiao" -> when (options["type"]) { "jiqi" -> FillType.COMPARE_BASE; "fenshu" -> FillType.COMPARE_FRACTION; else -> FillType.COMPARE_INCREASE }
        else -> null
    }
    if (fill != null) return AnalysisRoute("fillPractice",options,fill.name)
    if (path == "pages/suiji/suiji") return AnalysisRoute("fillPractice",options,"table")
    return AnalysisRoute(when (path) {
        "pages/ziliao/ziliao" -> "fill"
        "pages/ziliao/history/history" -> "fillHistory"
        "pages/ziliao/xuanze/index/index" -> "choice"
        "pages/ziliao/xuanze/problem/index" -> "start"
        "pages/ziliao/xuanze/result/index" -> "result"
        "pages/ziliao/xuanze/history/index" -> "history"
        "pages/ziliao/xuanze/history/detail/index" -> "detail"
        else -> section ?: "menu"
    },options)
}
