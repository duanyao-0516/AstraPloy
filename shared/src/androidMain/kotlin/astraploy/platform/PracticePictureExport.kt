package astraploy.platform

import android.app.Activity
import android.content.ClipData
import android.content.ContentValues
import android.content.Intent
import android.graphics.*
import android.os.Environment
import android.provider.MediaStore
import androidx.core.content.FileProvider
import com.duanyao.astraploy.shared.R
import java.io.File
import kotlin.math.sqrt

internal fun exportPracticePicture(activity: Activity, picture: PracticePicture, save: Boolean): Boolean {
    if (picture.width !in 1..2048 || picture.height !in 1..20000) return false
    val scale = minOf(activity.resources.displayMetrics.density, sqrt(8_000_000f/(picture.width.toLong()*picture.height)))
    val bitmap = Bitmap.createBitmap(maxOf(1,(picture.width*scale).toInt()),maxOf(1,(picture.height*scale).toInt()),Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bitmap)
    canvas.drawColor(Color.WHITE)
    canvas.scale(scale,scale)
    val paint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)
    try {
        for (element in picture.elements) when(element) {
            is PracticePicture.Element.Label -> {
                paint.color = element.color.toInt()
                paint.textSize = element.size
                paint.textAlign = if (element.center) Paint.Align.CENTER else Paint.Align.LEFT
                paint.typeface = if (element.bold) Typeface.DEFAULT_BOLD else Typeface.DEFAULT
                canvas.save()
                canvas.rotate(element.angle,element.x,element.y)
                canvas.drawText(element.value,element.x,element.y,paint)
                canvas.restore()
            }
            is PracticePicture.Element.Box -> {
                paint.color = element.color.toInt()
                canvas.drawRect(element.x,element.y,element.x+element.width,element.y+element.height,paint)
            }
            is PracticePicture.Element.Qr -> BitmapFactory.decodeResource(activity.resources,R.drawable.qrcode)?.also {
                canvas.drawBitmap(it,null,RectF(element.x,element.y,element.x+element.size,element.y+element.size),null)
                it.recycle()
            }
        }
        if (save) return savePracticeBitmap(activity,bitmap)
        val dir = File(activity.cacheDir,"shared-images").apply { mkdirs() }
        dir.listFiles()?.filter { it.isFile && it.lastModified() < nowMillis() - 86_400_000L }?.forEach(File::delete)
        val file = File.createTempFile("practice-", ".png",dir)
        if (!file.outputStream().use { bitmap.compress(Bitmap.CompressFormat.PNG,100,it) }) { file.delete(); return false }
        val uri = FileProvider.getUriForFile(activity,activity.packageName + ".share",file)
        val share = Intent(Intent.ACTION_SEND).setType("image/png").putExtra(Intent.EXTRA_STREAM,uri)
            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        share.clipData = ClipData.newRawUri("练习记录",uri)
        activity.startActivity(Intent.createChooser(share,"分享"))
        return true
    } catch (_: java.io.IOException) {
        return false
    } catch (_: android.content.ActivityNotFoundException) {
        return false
    } finally { bitmap.recycle() }
}

internal fun savePracticeBitmap(context: android.content.Context, bitmap: Bitmap): Boolean {
    val resolver = context.contentResolver
    val values = ContentValues().apply {
        put(MediaStore.Images.Media.DISPLAY_NAME, "AstraPloy-${nowMillis()}.png")
        put(MediaStore.Images.Media.MIME_TYPE, "image/png")
        put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/AstraPloy")
        put(MediaStore.Images.Media.IS_PENDING, 1)
    }
    val uri = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values) ?: return false
    var saved = false
    try {
        val written = resolver.openOutputStream(uri)?.use { bitmap.compress(Bitmap.CompressFormat.PNG,100,it) } == true
        if (written) saved = resolver.update(uri,ContentValues().apply { put(MediaStore.Images.Media.IS_PENDING,0) },null,null) == 1
    } catch (_: java.io.IOException) {
        return false
    } finally {
        if (!saved) resolver.delete(uri,null,null)
    }
    return saved
}
