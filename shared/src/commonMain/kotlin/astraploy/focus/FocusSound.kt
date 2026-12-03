package astraploy.focus

import kotlin.math.roundToInt
import kotlin.random.Random

enum class FocusSound(val label: String) {
    SILENT("静音"), BIRDS("鸟鸣"), STREAM("流水"), FIELD("田野"), CRICKETS("蛐蛐"), RAIN("雨声"), SEA("海面"), RANDOM("随机");

    internal fun trackForPlayback(draw: () -> Double = Random.Default::nextDouble): FocusSound? = when (this) {
        SILENT -> null
        // v93 uses Math.round(random * 5), so the first and last tracks have half-width intervals.
        RANDOM -> tracks[(draw() * tracks.lastIndex).roundToInt()]
        else -> this
    }

    companion object {
        val tracks = listOf(BIRDS, STREAM, FIELD, CRICKETS, RAIN, SEA)
        internal val labels = entries.map { it.label }
    }
}
