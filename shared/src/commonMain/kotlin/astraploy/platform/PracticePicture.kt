package astraploy.platform

/** Drawing positions are v93 canvas coordinates. The host supplies the output pixel density. */
class PracticePicture(val width: Int, val height: Int) {
    internal sealed interface Element {
        data class Label(val value: String, val x: Float, val y: Float, val size: Float, val color: Long,
                         val center: Boolean, val bold: Boolean, val angle: Float): Element
        data class Box(val x: Float, val y: Float, val width: Float, val height: Float, val color: Long): Element
        data class Qr(val x: Float, val y: Float, val size: Float): Element
    }
    internal val elements = mutableListOf<Element>()

    fun text(value: String, x: Float, y: Float, size: Float, color: Long = 0xff333333,
             center: Boolean = false, bold: Boolean = false, angle: Float = 0f) {
        elements += Element.Label(value,x,y,size,color,center,bold,angle)
    }

    fun rect(x: Float, y: Float, width: Float, height: Float, color: Long) {
        elements += Element.Box(x,y,width,height,color)
    }

    fun qr(x: Float, y: Float, size: Float) { elements += Element.Qr(x,y,size) }
}
