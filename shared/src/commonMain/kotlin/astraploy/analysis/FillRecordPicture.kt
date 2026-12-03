package astraploy.analysis

import astraploy.platform.PracticePicture
import kotlinx.serialization.json.*

internal data class FillDisplay(val question: String,val expected: String,val actual: String,val correct: Boolean)

internal fun JsonObject.truthy(key: String): Boolean {
    val v = get(key) as? JsonPrimitive ?: return false
    if (v is JsonNull) return false
    if (v.isString) return v.content.isNotEmpty()
    return v.booleanOrNull ?: (v.doubleOrNull?.let { it != 0.0 && !it.isNaN() } ?: true)
}
internal fun fillDisplay(type: String,q: JsonObject,export: Boolean): FillDisplay {
    fun value(key: String) = q[key]?.jsonPrimitive?.content ?: "undefined"
    fun fallback(first: String,second: String,default: String) = when {
        q.truthy(first) -> value(first); q.truthy(second) -> value(second); else -> default
    }
    var actual = fallback("c","userAnswer","未作答")
    var expected = fallback("d","correctAnswer","")
    val a = value("a"); val b = value("b")
    val question = when (type) {
        "估算前期量","分数计算（分子<分母）","分数计算（分子>分母）" -> "$a ÷ $b = ?"
        "估算增长量" -> "现期：$a，增速：$b%"
        "分化百计算" -> "$a/$b=?%"
        "百化分计算" -> "$b%=?"
        "年均增长率" -> "${a}至${b}的${value("f")}年均增长率 = ?"
        "年平均量" -> "(" + listOf("a","b","c","d","e").joinToString("+") { value(it) } + ")÷5 = ?"
        "分数比大小","基期比大小" -> "$a/$b 与 ${value("a1")}/${value("b1")} 比较"
        "基期比重" -> "$a/$b × ${value("r")}/${value("s")} = ?"
        "增量比大小" -> "A现期：$a，A增速：${value("f")}%\nB现期：${value("a1")}，B增速：${value("f1")}%"
        else -> q.string("question").ifEmpty { "$a = ?" }
    }
    if (!export) {
        when (type) {
            "估算增长量" -> if (actual != "未作答" && (expected.toDoubleOrNull() ?: 0.0) < 0) actual = "-" + actual.trimStart('-').trim()
            "分化百计算","年均增长率" -> {
                if (actual != "未作答" && !actual.endsWith('%')) actual += "%"
                if (expected.isNotEmpty() && !expected.endsWith('%')) expected += "%"
            }
            "百化分计算" -> {
                if (actual.matches(Regex("\\d+"))) actual = "1/$actual"
                if (expected.matches(Regex("\\d+"))) expected = "1/$expected"
            }
        }
    }
    if (type == "分数比大小" || type == "增量比大小" || export && type == "基期比大小") expected = q.string("c1")
    val correct = if (export) q.truthy("isCorrect") else q["p"] == JsonPrimitive(1) || q.string("e") in listOf("✓","√")
    return FillDisplay(question,expected,actual,correct)
}
internal fun fillRecordPicture(record: JsonObject): PracticePicture {
    val items = record.records("questions")
    val type = record.string("tixing")
    val height = 200 + 35 * items.size
    return PracticePicture(750,height).apply {
        rect(0f,0f,750f,height.toFloat(),0xffffffff)
        text("练习记录分享",375f,40f,24f,center=true,bold=true)
        text("($type)",375f,65f,20f,center=true)
        text("题型：$type",40f,90f,22f)
        text("答对：${record.string("duishu")}/${record.string("tishu")}",40f,120f,22f)
        text("日期：${record.string("date")}",300f,90f,22f)
        text("用时：${record.string("timeTaken")}秒",300f,120f,22f)
        text("正确率：${fixed(record.integer("duishu") * 100.0 / record.integer("tishu"),1)}%",300f,150f,22f)
        rect(40f,170f,670f,1f,0xffcccccc)
        listOf("题目" to 40f,"正确答案" to 375f,"你的答案" to 550f).forEach { (title,x) -> text(title,x,185f,20f,0xff666666,bold=true) }
        items.forEachIndexed { i,q ->
            val row = fillDisplay(type,q,true)
            val y = (210+35*i).toFloat()
            text("(${i+1})",5f,y,20f,0xff666666,bold=true)
            text(row.question.replace('\n',' '),45f,y,20f)
            text(row.expected,375f,y,20f)
            text(row.actual,550f,y,20f,if (row.correct) 0xff4caf50 else 0xfff44336)
        }
        for (x in 0 until 750 step 300) for (y in 0 until height step 200) {
            text("行测小助手",x.toFloat(),y.toFloat(),60f,0x0d000000,center=true,bold=true,angle=-30f)
        }
    }
}
