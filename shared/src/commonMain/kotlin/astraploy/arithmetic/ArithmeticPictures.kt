package astraploy.arithmetic

import astraploy.platform.PracticePicture
import kotlinx.serialization.json.JsonObject

internal fun historyAnswer(record: JsonObject, question: JsonObject): String {
    val text = question.field("correctAnswer")
    val numeric = text.toDoubleOrNull() ?: return text
    if (numeric % 1 == 0.0) return text
    val precision = if (record.field("tihao") == "18" ||
        (record.field("tixing") == "三位数除以四位数" && record.field("mode") in listOf("1-back", "2-back"))) 3 else 2
    return numeric.fixed(precision)
}

internal fun historyPicture(record: JsonObject): PracticePicture {
    val rows = record.questions()
    return PracticePicture(750, 200 + 35 * rows.size).apply {
        rect(0f,0f,750f,height.toFloat(),0xffffffff)
        text("答题记录分享",375f,40f,24f,center=true,bold=true)
        val mode = record.field("mode")
        text(if (mode.isEmpty()) "" else "($mode)",375f,65f,20f,center=true)
        text("题型：${record.field("tixing")}",40f,90f,22f)
        text("答对：${record.field("duishu")}/${record.field("tishu")}",40f,120f,22f)
        text("评价：${record.field("evaluation")}",40f,150f,22f)
        text("日期：${record.field("date")}",300f,90f,22f)
        text("用时：${record.field("timeTaken")}秒",300f,120f,22f)
        val rate = (record.field("duishu").toDoubleOrNull() ?: 0.0) / (record.field("tishu").toDoubleOrNull() ?: 0.0) * 100
        text("正确率：${rate.fixed(1)}%",300f,150f,22f)
        rect(40f,169.5f,670f,1f,0xffcccccc)
        text("题目",40f,185f,20f,0xff666666,bold=true)
        text("正确答案",375f,185f,20f,0xff666666,bold=true)
        text("你的答案",550f,185f,20f,0xff666666,bold=true)
        rows.forEachIndexed { index, row ->
            val y = 210f + index * 35
            text("(${index + 1})",5f,y,20f,0xff666666,bold=true)
            text(row.field("question") + " = ?",45f,y,20f)
            text(historyAnswer(record, row),375f,y,20f)
            text(row.field("userAnswer").ifEmpty { "未作答" },550f,y,20f,if (row.field("isCorrect") == "true") 0xff4caf50 else 0xfff44336)
        }
        for (x in 0 until width step 300) for (y in 0 until height step 200) {
            text("行测小助手",x.toFloat(),y.toFloat(),60f,0x0d000000,center=true,bold=true,angle=-30f)
        }
        qr(610f,20f,120f)
    }
}

internal fun Challenge.picture(seconds: Int): PracticePicture {
    val height = 420f + 22.5f * answers.size
    val green = 0xff096e3f
    val gray = 0xff666666
    return PracticePicture(750,height.toInt()).apply {
        rect(0f,0f,750f,height,0xffffffff)
        rect(15f,7f,720f,2f,green)
        text("$title - PK结果",375f,45f,28f,0xff000000,center=true)
        text(result(seconds),375f,90f,16f,0xff000000,center=true)
        rect(15f,102.5f,355f,150f,0xfff0f8ff); rect(380f,102.5f,355f,150f,0xfff5f5f5)
        text("我的成绩",192.5f,137.5f,16f,green,center=true)
        text("$score%",192.5f,167.5f,30f,center=true)
        text("$correct/${questions.size}题",192.5f,187.5f,14f,gray,center=true)
        text(secondsText(seconds),192.5f,202.5f,14f,gray,center=true)
        text("对手成绩",557.5f,137.5f,16f,gray,center=true)
        text("${original.field("accuracy")}%",557.5f,167.5f,30f,center=true)
        text("${original.field("duishu")}/${original.field("tishu")}题",557.5f,187.5f,14f,gray,center=true)
        text(original.field("timeTaken"),557.5f,202.5f,14f,gray,center=true)
        rect(15f,277f,720f,37.5f,0xfffff5e6)
        text("题目",30f,299.75f,14f,center=true); text("你的答案",375f,299.75f,14f,center=true)
        text("对手答案",555f,299.75f,14f,center=true)
        val other = original.questions()
        answers.forEachIndexed { index, row ->
            val y = 322.5f + 22.5f * index
            if (index % 2 == 0) rect(15f,y - 11.25f,720f,22.5f,0xfff9f9f9)
            text("${index + 1}. ${row.field("question")}",30f,y,14f,0xff000000)
            fun response(item: JsonObject?, x: Float) {
                val right = item?.field("isCorrect") == "true"
                val answer = item?.field("userAnswer").orEmpty().ifEmpty { "未作答" }
                text(answer + if (right) "✓" else "✗",x,y,14f,if (right) green else 0xffff0000)
            }
            response(row,375f); response(other.getOrNull(index),555f)
        }
        rect(15f,height - 68f,720f,2f,green)
        text("行测小助手",375f,height - 15f,16f,0xff999999,center=true)
    }
}
