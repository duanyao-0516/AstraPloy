package astraploy.analysis

import astraploy.platform.v93RandomSort
import kotlin.math.abs
import kotlin.math.floor
import kotlin.math.pow
import kotlin.random.Random

internal val questionTypes = listOf("随机", "基期量", "基期差", "增长量", "增长率", "间隔增长率", "平均数增长率", "混合增长率", "差值增长率", "年均增长率", "本期比重", "基期比重", "两期比重差", "部分量", "平均值", "增长贡献率", "拉动增长")
internal val difficulties = listOf("简单", "一般", "困难")
internal data class OutputRow(val id: Int, val year: Int, val amount: Int, val rate: String)
internal data class Options(val correctIndex: Int, val choices: List<String>)
internal data class AnalysisQuestion(
    val name: String, val material: String, val prompt: String, val formula: String,
    val answers: Options, val hint: String = "", val table: List<OutputRow>? = null,
)

internal fun decimal(value: Double): String =
    if (value == value.toLong().toDouble()) value.toLong().toString() else value.toString()

// The archive uses Number.toFixed. Scaling the binary significand before rounding
// preserves cases such as 2.55.toFixed(1), where rounding value * 10 would change the result.
internal fun fixed(value: Double, places: Int): String {
    if (!value.isFinite()) return value.toString()
    if (value == 0.0) return if (places == 0) "0" else "0." + "0".repeat(places)
    if (abs(value) >= 1e21) {
        val scientific = value.toString().lowercase().split('e')
        return scientific[0].removeSuffix(".0") + "e+" + scientific[1].toInt()
    }
    val bits = abs(value).toBits()
    val exponent = ((bits ushr 52) and 2047).toInt() - 1023 - 52
    val significand = (bits and ((1L shl 52) - 1)) or (1L shl 52)
    val scale = when (places) { 0 -> 1L; 1 -> 10L; 2 -> 100L; 3 -> 1000L; 4 -> 10000L; else -> error("Unexpected precision $places") }
    val numerator = significand * (scale shr places)
    val shift = -exponent - places
    val sign = if (value < 0) "-" else ""
    if (shift < 0 && numerator > (Long.MAX_VALUE shr -shift)) {
        val digits = numerator.toString().reversed().map { it.digitToInt() }.toMutableList()
        repeat(-shift) {
            var carry = 0
            for (index in digits.indices) {
                val twice = digits[index] * 2 + carry
                digits[index] = twice % 10
                carry = twice / 10
            }
            if (carry != 0) digits += carry
        }
        val exact = digits.reversed().joinToString("")
        return sign + if (places == 0) exact else exact.dropLast(places) + "." + exact.takeLast(places)
    }
    val rounded = when {
        shift > 62 -> 0L
        shift <= 0 -> numerator shl -shift
        else -> (numerator shr shift) + if ((numerator and ((1L shl shift) - 1)) >= (1L shl (shift - 1))) 1L else 0L
    }
    return if (places == 0) sign + rounded else sign + (rounded / scale) + "." + (rounded % scale).toString().padStart(places, '0')
}

private fun fraction(a: Any, b: Any) = "\\frac{$a}{$b}"
private fun percent(rate: Double) = decimal(rate) + "\\%"
private fun factor(rate: Double) = "1" + (if (rate >= 0) "+" else "") + percent(rate)
private fun signedPercent(rate: Double, zeroPositive: Boolean = false): String =
    if (rate > 0 || zeroPositive && rate == 0.0) percent(rate) else "\\left(" + percent(rate) + "\\right)"
private fun trend(rate: Double, period: String = "同比") =
    "，$period" + (if (rate >= 0) "增长" else "减少") + decimal(abs(rate)) + "%"

internal class AnalysisGenerator(private val random: () -> Double = { Random.nextDouble() }) {
    private fun draw(low: Number, high: Number): Int =
        floor(random() * (high.toDouble() - low.toDouble()) + low.toDouble() + 0.5).toInt()
    private fun index(size: Int) = floor(random() * size + 1).toInt() - 1
    private fun year() = draw(2010, 2022)
    private fun periods() = listOf("上半年", "下半年", "", "1-${draw(3, 10)}月", "${draw(1, 12)}月", "第${draw(1, 4)}季度")
    private fun material(rows: List<List<String>>, periods: List<String> = listOf("")): Pair<List<String>, String> =
        rows[index(rows.size)] to periods[index(periods.size)]

    private enum class Spacing { STANDARD, SMALL, NARROW }
    private fun options(value: Double, difficulty: String, places: Int = 0, spacing: Spacing = Spacing.STANDARD): Options {
        val correct = draw(0, 3)
        val level = difficulties.indexOf(difficulty).takeIf { it >= 0 } ?: 1
        val positive = when (spacing) {
            Spacing.STANDARD -> listOf(600, 2000, 6000)
            Spacing.SMALL -> listOf(300, 800, 1500)
            Spacing.NARROW -> listOf(600, 1500, 2500)
        }[level]
        val negative = if (spacing == Spacing.SMALL) listOf(400, 1200, 2000)[level] else positive
        val alternatives = mutableListOf<Double>()
        for (step in 1..3) alternatives += value * (1 + step * draw(90, 125).toDouble() / positive)
        for (step in 1..3) alternatives += value * (1 - step * draw(90, 125).toDouble() / negative)
        v93RandomSort(alternatives, random)
        var other = 0
        return Options(correct, List(4) { pos ->
            val number = if (pos == correct) value else alternatives[other++]
            "${'A' + pos} ${fixed(number, places)}"
        })
    }

    fun next(type: String, difficulty: String): AnalysisQuestion {
        val selected = if (type == "随机") questionTypes[draw(0, 15) + 1] else type
        return when (selected) {
            "基期量", "增长量" -> quantity(selected, difficulty)
            "基期差" -> baseDifference(difficulty)
            "部分量" -> portion(difficulty)
            "增长率", "年均增长率", "平均值" -> tableQuestion(selected, difficulty)
            "平均数增长率" -> meanRate(difficulty)
            "增长贡献率", "拉动增长" -> contribution(selected, difficulty)
            "混合增长率", "差值增长率" -> aggregate(selected, difficulty)
            "本期比重", "基期比重", "两期比重差" -> share(selected, difficulty)
            "间隔增长率" -> interval(difficulty)
            else -> error("未知资料分析题型 $selected")
        }
    }

    private fun quantity(name: String, difficulty: String): AnalysisQuestion {
        val base = name == "基期量"
        val variant = draw(1, 5)
        val amount = draw(100, if (base) 99999 else 9999)
        val rate = draw(-300, 500) / 10.0
        val answer = if (base) amount / (1 + rate / 100) else amount * (rate / 100 / (1 + rate / 100))
        val choices = options(answer, difficulty, if (base) 0 else 1)
        val formula = if (base) fraction(amount, factor(rate)) else "$amount\\times" + fraction(percent(rate), factor(rate))
        val templates = when { !base -> AnalysisMaterials.increase; variant == 1 -> AnalysisMaterials.base; else -> AnalysisMaterials.base1 }
        val periods = when (variant) {
            1 -> {
                val month = draw(2, 12)
                val quarter = draw(2, 4)
                listOf("下半年", "${month}月", "第${quarter}季度") to listOf("上半年", "${month-1}月", "第${quarter-1}季度")
            }
            2 -> listOf("上半年", "1月", "第1季度") to listOf("下半年", "12月", "第4季度")
            else -> periods() to emptyList()
        }
        val row = templates[index(templates.size)]
        val period = index(periods.first.size)
        val now = periods.first[period]
        val year = year()
        val text = "${year}年$now${row[0]}$amount${row[1]}" + if (variant <= 2)
            "，同比增长${decimal(draw(20, 400) / 10.0)}%" + trend(rate, "环比") + "。" else trend(rate) + "。"
        val prompt = if (base) {
            val before = if (variant <= 2) periods.second[period] else now
            "${if (variant == 1) year else year - 1}年$before${row[0]}多少${row[1]}?"
        } else {
            val before = when (variant) { 1 -> periods.second[period]; 2 -> "${year - 1}年${periods.second[period]}"; else -> "${year - 1}年同期" }
            "${year}年$now${row[2]}${before}多多少${row[1]}?"
        }
        return AnalysisQuestion(name, text, prompt, formula, choices, if (base) AnalysisMaterials.baseHint else "")
    }

    private fun portion(difficulty: String): AnalysisQuestion {
        val whole = draw(100, 99999)
        val offset = draw(-980, -1)
        val value = whole * (1 + offset / 10.0 / 100)
        val choices = options(value, difficulty)
        val (row, _) = material(AnalysisMaterials.portion)
        val year = year()
        val rate = (1000 + offset) / 10.0
        return AnalysisQuestion("部分量", "${year}年${row[0]}$whole${row[1]}${row[2]}${fixed(rate, 1)}%。",
            "${year}年${row[3]}多少${row[1]}?", "$whole\\times${percent(rate)}", choices)
    }

    private fun baseDifference(difficulty: String): AnalysisQuestion {
        val total = draw(10000, 99999)
        val totalRate = draw(-200, 400) / 10.0
        val part = draw(1000, 0.7 * total)
        val partRate = draw(-200, 400) / 10.0
        val choices = options(total / (1 + totalRate / 100) - part / (1 + partRate / 100), difficulty, spacing = Spacing.NARROW)
        val (row, _) = material(AnalysisMaterials.difference)
        val year = year()
        return AnalysisQuestion("基期差", "${year}年${row[0].replace("{sum}", (total + part).toString())}$total${row[1]}${trend(totalRate)}。${row[2]}$part${row[1]}${trend(partRate)}。",
            "${year - 1}年${row[3]}多少${row[1]}?", fraction(total, factor(totalRate)) + "-" + fraction(part, factor(partRate)), choices)
    }

    private fun aggregate(name: String, difficulty: String): AnalysisQuestion {
        val combined = name == "混合增长率"
        val firstRate = draw(if (combined) -50 else -60, if (combined) 300 else 200)
        val secondRate = draw(if (combined) -50 else -60, if (combined) 300 else 200)
        val first = if (combined) draw(100, 9999) else draw(6000, 9999)
        val second = if (combined) draw(100, 9999) else draw(2000, 4000)
        val sign = if (combined) 1 else -1
        val op = if (combined) "+" else "-"
        val value = 100 * ((first + sign * second) / (first / (1 + firstRate / 1000.0) + sign * (second / (1 + secondRate / 1000.0))) - 1)
        val choices = options(value, difficulty, 2, Spacing.SMALL)
        val rate1 = firstRate / 10.0
        val rate2 = secondRate / 10.0
        val formula = fraction("$first$op$second", fraction(first, factor(rate1)) + op + fraction(second, factor(rate2))) + "-1"
        val (row, _) = material(if (combined) AnalysisMaterials.combined else AnalysisMaterials.net)
        val year = year()
        val text = "${year}年${row[0].replace("{sum}", (first + second).toString())}$first${row[1]}${trend(rate1)}" +
                (if (combined) "；" else "。") + "${row[2]}$second${row[1]}${trend(rate2)}。"
        return AnalysisQuestion(name, text, "${year}年${row[3]}多少?", formula, choices, if (combined) AnalysisMaterials.combinedHint else AnalysisMaterials.netHint)
    }

    private fun contribution(name: String, difficulty: String): AnalysisQuestion {
        val pull = name == "拉动增长"
        val part = if (pull) draw(500, 1800) else draw(200, 1500)
        val partRate: Double
        val totalRate: Double
        val total: Int
        if (pull) {
            totalRate = draw(50, 999) / 10.0
            partRate = draw(50, 999) / 10.0
            total = draw(2000, 5000)
        } else {
            partRate = draw(50, 600) / 10.0
            total = draw(3000, 9999)
            totalRate = draw(40, 500) / 10.0
        }
        val numerator = part * (partRate / 100 / (1 + partRate / 100))
        val denominator = if (pull) total / (1 + totalRate / 100) else total * (totalRate / 100 / (1 + totalRate / 100))
        val choices = options(numerator * 100 / denominator, difficulty, 2, Spacing.SMALL)
        val formula = fraction("$part\\times" + fraction(percent(partRate), factor(partRate)), if (pull) fraction(total, factor(totalRate)) else "$total\\times" + fraction(percent(totalRate), factor(totalRate)))
        val (row, _) = material(if (pull) AnalysisMaterials.pull else AnalysisMaterials.contribution)
        val year = year()
        return AnalysisQuestion(name, "${year}年${row[0]}$total${row[1]}${trend(totalRate)}。${row[2]}$part${row[1]}${trend(partRate)}。",
            "${year}年${row[3]}" + (if (pull) "多少个百分点?" else "?"), formula, choices)
    }

    private fun interval(difficulty: String): AnalysisQuestion {
        val variant = draw(1, 4)
        val amount = draw(400, 9999)
        val secondAmount = if (variant == 2) draw(1300, 6888) else null
        val rate1 = draw(-150, 400) / 10.0
        val rate2 = draw(-150, 400) / 10.0
        val combined = 100 * (rate1 / 100 + rate2 / 100 + rate1 * rate2 / 10000)
        val choices = if (variant == 1) options(rate2, difficulty, 1, Spacing.SMALL) else options(combined, difficulty, 2)
        val firstFormula = signedPercent(rate1)
        val secondFormula = signedPercent(rate2)
        val combinedText = fixed(combined, 1)
        val formula = if (variant == 1) {
            val combinedFormula = if (combinedText.toDouble() > 0) "$combinedText\\%" else "\\left($combinedText\\%\\right)"
            "$firstFormula+?+$firstFormula\\times?=$combinedFormula"
        } else "$firstFormula+$secondFormula+$firstFormula\\times$secondFormula"
        val (row, period) = if (variant == 2) material(AnalysisMaterials.interval1) else material(AnalysisMaterials.interval, periods())
        val year = year()
        val start = "${year}年$period${row[0]}$amount${row[1]}${trend(rate1)}"
        val text: String
        val prompt: String
        when (variant) {
            1 -> {
                val rounded = combinedText.toDouble()
                val change = if (rounded >= 0) "增长$combinedText" else "减少${decimal(-rounded)}"
                text = "$start，较${year - 2}年同期$change%。"
                prompt = "${year - 1}年$period${row[0]}同比约增长了多少?"
            }
            2 -> {
                text = "$start；${row[2]}$secondAmount${row[4]}${trend(rate2)}。"
                prompt = "${year}年$period${row[3]}多少?"
            }
            else -> {
                val difference = rate2 - rate1
                text = "$start，增幅同比" + (if (difference < 0) "提高" else "降低") + fixed(abs(difference), 1) + "个百分点。"
                prompt = "${year}年$period${row[0]}与${year - 2}年同期相比约增长了多少?"
            }
        }
        return AnalysisQuestion("间隔增长率", text, prompt, formula, choices)
    }

    private fun meanRate(difficulty: String): AnalysisQuestion {
        val numerator = draw(600, 9999)
        val denominator = draw(600, 9999)
        val rate1 = draw(-150, 400) / 10.0
        val rate2 = draw(-200, 300) / 10.0
        val choices = options(100 * (rate1 / 100 - rate2 / 100) / (1 + rate2 / 100), difficulty, 2)
        // The v93 templates draw both values even when the investment material isn't selected.
        val investment = draw(600, 9999)
        val investmentRate = draw(30, 600) / 10.0
        val (row, _) = material(AnalysisMaterials.meanRate)
        val year = year()
        val text = "${year}年${row[0]}$denominator${row[1]}${trend(rate2)}；${row[2]}$numerator${row[4]}${trend(rate1)}。"
            .replace("{investment}", investment.toString()).replace("{investmentRate}", decimal(investmentRate))
        return AnalysisQuestion("平均数增长率", text, "${year}年${row[3]}多少?",
            fraction(signedPercent(rate1, true) + "-" + signedPercent(rate2, true), "1+" + signedPercent(rate2, true)), choices)
    }

    private fun share(name: String, difficulty: String): AnalysisQuestion {
        val change = name == "两期比重差"
        val variant = when (name) { "本期比重" -> draw(1, 3); "两期比重差" -> draw(1, 5); else -> 0 }
        val reverse = change && variant == 1
        val subShare = name == "本期比重" && variant == 1
        val rate1 = if (change) draw(40, 400) else draw(50, 300)
        val rate2 = if (change) draw(40, 400) else draw(50, 300)
        val weight = if (subShare) 100.0 * draw(50, 950) / 1000 else 100.0
        val part = if (change) draw(800, 5000) else draw(100, 5000)
        val total = if (name == "基期比重") draw(1.2 * part, 9999) else draw(1.1 * part, if (change) 6000 else 9999)
        val ratio = part.toDouble() / total
        val delta = ratio * (rate1 / 10.0 - rate2 / 10.0) / (1 + rate1 / 1000.0)
        val value = when {
            reverse -> rate1 / 10.0
            change -> delta
            name == "基期比重" -> ratio * 100 * (1 + rate2 / 1000.0) / (1 + rate1 / 1000.0)
            else -> part * weight / total
        }
        val choices = options(value, difficulty, if (reverse) 1 else 2, if (change) Spacing.SMALL else Spacing.STANDARD)
        val deltaText = fixed(delta, 1)
        val formula = fraction(part, total) + when {
            reverse -> "\\times" + fraction("?\\%-" + percent(rate2 / 10.0), "1+?\\%") + "=$deltaText\\%"
            change -> "\\times" + fraction(percent(rate1 / 10.0) + "-" + percent(rate2 / 10.0), factor(rate1 / 10.0))
            subShare -> "\\times" + percent(weight)
            name == "基期比重" -> "\\times" + fraction(factor(rate2 / 10.0), factor(rate1 / 10.0))
            else -> ""
        }
        val rows = when { reverse -> AnalysisMaterials.changeShare; change -> AnalysisMaterials.changeShare1; subShare -> AnalysisMaterials.share; else -> AnalysisMaterials.share1 }
        val (row, period) = material(rows, if (change) periods() else listOf(""))
        val year = year()
        val first = "${year}年$period${row[0]}$total${row[1]}${trend(rate2 / 10.0)}"
        val text = if (subShare) "$first，${row[2]}${decimal(weight)}%；${row[3]}$part${row[1]}${trend(rate1 / 10.0)}。"
            else if (reverse) {
                val rounded = deltaText.toDouble()
                val magnitude = if (rounded >= 0) "提高$deltaText" else "降低${decimal(-rounded)}"
                "$first；${row[2]}$part${row[1]}${row[3]}${fixed(100.0 * part / total, 1)}%${row[4]}${magnitude}个百分点。"
            } else "$first；${row[2]}$part${row[1]}${trend(rate1 / 10.0)}。"
        val prompt = when {
            reverse -> "${year}年$period${row[5]}增速是多少?"
            change -> "${year}年$period${row[3]}${year - 1}年${period}相比约提高多少个百分点?"
            else -> "${if (name == "基期比重") year - 1 else year}年$period${row[if (subShare) 4 else 3]}多少?"
        }
        return AnalysisQuestion(if (reverse) "两期比重差逆向" else name, text, prompt, formula, choices)
    }

    private fun tableQuestion(name: String, difficulty: String): AnalysisQuestion {
        val rows = mutableListOf<OutputRow>()
        if (name == "平均值") {
            val amounts = List(5) { draw(2000, 6999) }
            val choices = options(amounts.sum() / 5.0, difficulty)
            var previous = draw(2000, 6999)
            val year = draw(2008, 2018)
            amounts.forEachIndexed { i, amount ->
                rows += OutputRow(1, year + i, amount, fixed(amount.toDouble() / previous * 100 - 100, 1))
                previous = amount
            }
            return AnalysisQuestion(name, "B市从${year}年到${year+5}年的机械零件产值分别为${amounts.joinToString("、")}万元。",
                "${year}年到${year + 4}年，B市平均每年机械零件产值为多少万元？", fraction(amounts.joinToString("+"), 5), choices, table = rows)
        }
        if (name == "年均增长率") {
            val years = draw(3, 5)
            val first = draw(100, 9999)
            val last = draw(1.5 * first, 3 * first)
            var previous = draw(0.8 * first, first)
            val choices = options(100 * ((last.toDouble() / first).pow(1.0 / years) - 1), difficulty, 2)
            val year = draw(2008, 2017)
            var current = first
            repeat(years) { i ->
                rows += OutputRow(1, year + i, current, fixed(current.toDouble() / previous * 100 - 100, 1))
                previous = current
                current = draw(first, last)
            }
            rows += OutputRow(years, year + years, last, fixed(last.toDouble() / previous * 100 - 100, 1))
            return AnalysisQuestion(name, "${year + years}年B市机械零件产值为${last}万元，${year}年为${first}万元。",
                "${year}年到${year + years}年，B市机械零件产值的年均增长率为多少？", "\\sqrt[$years]{" + fraction(last, first) + "}-1", choices, table = rows)
        }
        val first = draw(300, 999)
        val last = first + draw(-100, 300)
        val choices = options(100.0 * (last - first) / first, difficulty, 2)
        var previous = draw(300, 999)
        val year = draw(2008, 2017)
        var current = draw(300, 999)
        repeat(5) { i ->
            rows += OutputRow(i + 1, year + i, current, fixed(current.toDouble() / previous * 100 - 100, 1))
            previous = current
            current = draw(300, 999)
        }
        val i = draw(1, 4)
        rows[i] = OutputRow(i, year + i, first, fixed(100.0 * first / rows[i-1].amount - 100, 1))
        val lastRow = OutputRow(i + 1, year + i + 1, last, "?")
        if (i + 1 == rows.size) rows += lastRow else rows[i+1] = lastRow
        return AnalysisQuestion(name, "${year+i+1}年B市机械零件产值为${last}万元，${year+i}年产值为${first}万元。",
            "${year+i+1}年B市机械零件产值同比增速是多少？", fraction("$last-$first", first), choices, table = rows)
    }
}
