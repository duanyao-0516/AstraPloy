package astraploy.platform

import android.content.Context
import android.graphics.*
import com.duanyao.astraploy.shared.R

internal fun savePracticeSheet(context: Context, title: String, rows: List<String>, answers: List<String>, notes: String): Boolean {
    if (rows.size !in 1..75 || rows.size != answers.size) return false
    val bitmap = Bitmap.createBitmap(794, 1123, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bitmap)
    val paint = Paint(Paint.ANTI_ALIAS_FLAG)
    fun text(value: String, x: Int, y: Float, size: Int = 14, color: Int = Color.BLACK) {
        paint.textSize = size.toFloat()
        paint.color = color
        canvas.drawText(value, x.toFloat(), y, paint)
    }
    fun rule(y: Float) {
        paint.color = Color.DKGRAY
        canvas.drawLine(40f, y, 754f, y, paint)
    }
    canvas.drawColor(Color.WHITE)
    canvas.save()
    canvas.translate(397f, 160f + 1123f / 3)
    canvas.rotate(-30f)
    paint.textAlign = Paint.Align.CENTER
    text("行测小助手", 0, 39f, 120, Color.argb(51,200,200,200))
    paint.textAlign = Paint.Align.LEFT
    canvas.restore()
    text("行测小助手", 40, 62f, 22)
    text("口算练习题 - " + title, 40, 97f, 18)
    rule(112f)
    notes.lines().take(2).forEachIndexed { i, note -> text(note, 40, 132f + i * 25f) }
    BitmapFactory.decodeResource(context.resources, R.drawable.qrcode)?.also {
        canvas.drawBitmap(it, null, Rect(654,40,754,140), paint)
        it.recycle()
    }
    rule(160f)
    val rowHeight = maxOf(22f, 30f - .2f * maxOf(0, rows.size - 20))
    rows.forEachIndexed { i, value ->
        val x = 40 + 238 * (i % 3)
        val y = 185f + (i / 3) * rowHeight
        text("(${i+1})", x, y, color = Color.DKGRAY)
        text("$value = ", x + 35, y)
    }
    val divider = minOf(943f, 185f + (rows.size / 3 + 2) * rowHeight)
    rule(divider)
    text("参考答案：", 40, divider + 25, 18)
    answers.forEachIndexed { i, value ->
        val x = 40 + 119 * (i % 6)
        val y = divider + 50 + (i / 6) * maxOf(20f, rowHeight - 5)
        text("(${i+1})", x, y, color = Color.DKGRAY)
        text(value, x + 30, y)
    }
    return try { savePracticeBitmap(context,bitmap) } finally { bitmap.recycle() }
}
