package astraploy.platform

import android.content.res.Resources
import astraploy.focus.AmbientPcm
import astraploy.focus.FocusSound
import java.util.concurrent.ArrayBlockingQueue
import kotlin.concurrent.thread

internal enum class VoiceBlock { EMPTY, MUTED, AUDIBLE }

/** Each voice predecodes at most half a second. A loop's old tail and new head reach the same
 * PCM queue, so decoder startup never requires stopping or seeking the audio output. */
internal class AmbientVoice(
    private val resources: Resources,
    private val mode: FocusSound,
    initialGain: Float,
    onFailure: (AmbientVoice, Exception) -> Unit,
) {
    @Volatile var gain = initialGain
    @Volatile private var closed = false
    private var renderedGain = 0f
    private val filled = ArrayBlockingQueue<ShortArray>(BLOCKS)
    private val empty = ArrayBlockingQueue<ShortArray>(BLOCKS).apply {
        repeat(BLOCKS) { add(ShortArray(SAMPLES)) }
    }
    private val worker = thread(name = "AstraPloy-${mode.name}", isDaemon = true) {
        try { decodeLoops() } catch (error: Exception) { if (!closed) onFailure(this, error) }
    }

    /** Only the single output thread reads filled buffers and this per-voice gain envelope. */
    fun mixInto(output: FloatArray): VoiceBlock {
        if (closed) return VoiceBlock.EMPTY
        val pcm = filled.poll() ?: return VoiceBlock.EMPTY
        val target = gain
        val audible = AmbientPcm.addVoice(output, pcm, renderedGain, target)
        renderedGain = target
        empty.add(pcm)
        return if (audible) VoiceBlock.AUDIBLE else VoiceBlock.MUTED
    }

    private fun decodeLoops() {
        val scratch = ShortArray(SAMPLES)
        val tail = ShortArray(OVERLAP_FRAMES * 2)
        val head = ShortArray(tail.size)
        var pending: ShortArray? = null
        var written = 0
        fun enqueue(samples: ShortArray, size: Int) {
            var at = 0
            while (at < size) {
                val out = pending ?: empty.take().also { pending = it }
                val count = minOf(size - at, SAMPLES - written)
                samples.copyInto(out, written, at, at + count)
                at += count
                written += count
                if (written == SAMPLES) {
                    filled.put(out)
                    pending = null
                    written = 0
                }
            }
        }
        var first = true
        while (!closed) {
            val source = AmbientRecording.choose(mode)
            AmbientDecoder(resources, source).use { decoder ->
                var position = 0
                if (!first) {
                    // The first play keeps the original attack. Later iterations join inside
                    // the live ambience, past the lead padding or intentional opening fade.
                    while (position < source.start) {
                        val count = minOf(FRAMES, source.start - position)
                        decoder.read(scratch, 0, count * 2)
                        position += count
                    }
                    decoder.read(head, 0, head.size)
                    position += OVERLAP_FRAMES
                    AmbientPcm.crossfade(tail, head)
                    enqueue(tail, tail.size)
                }
                val tailStart = source.end - OVERLAP_FRAMES
                while (position < tailStart) {
                    val count = minOf(FRAMES, tailStart - position)
                    decoder.read(scratch, 0, count * 2)
                    enqueue(scratch, count * 2)
                    position += count
                }
                decoder.read(tail, 0, tail.size)
            }
            first = false
        }
    }

    fun close() {
        closed = true
        worker.interrupt()
    }

    companion object {
        const val FRAMES = 512
        const val SAMPLES = FRAMES * AmbientDecoder.CHANNELS
        private const val BLOCKS = 48
        private const val OVERLAP_FRAMES = 11_025 // 250 ms at the original sample rate
    }
}
