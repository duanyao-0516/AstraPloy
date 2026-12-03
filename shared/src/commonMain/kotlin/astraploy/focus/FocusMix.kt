package astraploy.focus

import kotlin.math.abs
import kotlin.math.roundToInt

/** A selected track at zero gain stays selected until the user switches it off. */
@ConsistentCopyVisibility
data class FocusMix private constructor(
    val random: Boolean,
    val levels: Map<FocusSound, Float>,
    private val savedLevels: Map<FocusSound, Float>,
) {
    val isSilent: Boolean get() = !random && levels.isEmpty()
    fun silence(): FocusMix = if (isSilent) this else FocusMix(false, emptyMap(), savedLevels)
    fun randomize(): FocusMix = if (random) this else FocusMix(true, emptyMap(), savedLevels)

    val label: String get() = when {
        random -> FocusSound.RANDOM.label
        levels.isEmpty() -> FocusSound.SILENT.label
        levels.size == 1 -> levels.keys.first().label
        else -> "混音 · ${levels.size} 轨"
    }

    fun toggle(track: FocusSound): FocusMix {
        require(track in FocusSound.tracks)
        val next = if (track in levels) levels - track else levels + (track to (savedLevels[track] ?: 1f))
        return FocusMix(false, next, savedLevels)
    }

    fun withVolume(track: FocusSound, level: Float): FocusMix {
        if (track !in levels || !level.isFinite()) return this
        val bounded = level.coerceIn(0f, 1f)
        return if (levels[track] == bounded) this else FocusMix(false, levels + (track to bounded), savedLevels + (track to bounded))
    }

    companion object {
        val Silent = FocusMix(false, emptyMap(), emptyMap())
        val Random = FocusMix(true, emptyMap(), emptyMap())
    }
}

internal object AmbientPcm {
    /** Returns whether this voice contributed gain to this block, including the ramp to zero. */
    fun addVoice(sum: FloatArray, pcm: ShortArray, before: Float, after: Float): Boolean {
        if (before == 0f && after == 0f) return false
        val frames = pcm.size / 2
        val increment = (after - before) / frames
        var level = before
        var i = 0
        while (i < pcm.size) {
            level += increment
            val scale = level * (1f / 32768f)
            sum[i] += pcm[i] * scale
            sum[i + 1] += pcm[i + 1] * scale
            i += 2
        }
        return true
    }

    fun finishMix(samples: FloatArray, audibleVoices: Int) {
        if (audibleVoices > 1) for (index in samples.indices) samples[index] = limit(samples[index])
    }

    // Unity throughout normal listening levels. A smooth knee prevents coincident full-volume
    // peaks from clipping, without turning down every other voice while one slider is dragged.
    fun limit(sample: Float): Float {
        val magnitude = abs(sample)
        if (magnitude <= .85f) return sample
        val excess = magnitude - .85f
        val limited = .85f + .15f * excess / (.15f + excess)
        return if (sample < 0f) -limited else limited
    }

    /** Both buffers contain interleaved stereo PCM, with one common gain per stereo frame. */
    fun crossfade(tail: ShortArray, head: ShortArray) {
        require(tail.size == head.size && tail.size >= 4 && tail.size % 2 == 0)
        val lastFrame = tail.size / 2 - 1
        for (frame in 0..lastFrame) {
            val t = frame.toFloat() / lastFrame
            val blend = t * t * (3f - 2f * t)
            for (channel in 0..1) {
                val i = frame * 2 + channel
                tail[i] = (tail[i] + (head[i] - tail[i]) * blend).roundToInt().toShort()
            }
        }
    }
}
