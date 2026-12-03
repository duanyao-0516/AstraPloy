package astraploy.platform

import android.content.res.Resources
import android.media.AudioFormat
import android.media.MediaCodec
import android.media.MediaExtractor
import android.media.MediaFormat
import astraploy.focus.FocusSound
import com.duanyao.astraploy.shared.R
import java.nio.ByteOrder
import java.nio.ShortBuffer

/** Positions are stereo frames in the decoded 44.1 kHz originals. The loop bounds avoid the
 * files' encoder padding and, for birds, crickets and sea, the recording's own end fades. */
internal enum class AmbientRecording(val sound: FocusSound, val raw: Int, val start: Int, val end: Int) {
    BIRDS(FocusSound.BIRDS, R.raw.ambient_birds, 35_280, 5_234_670),
    STREAM(FocusSound.STREAM, R.raw.ambient_stream, 2_205, 15_024_525),
    FIELD(FocusSound.FIELD, R.raw.ambient_field, 2_205, 10_149_663),
    CRICKETS(FocusSound.CRICKETS, R.raw.ambient_crickets, 35_280, 5_297_398),
    RAIN(FocusSound.RAIN, R.raw.ambient_rain, 2_205, 8_817_795),
    SEA(FocusSound.SEA, R.raw.ambient_sea, 22_050, 6_266_610);

    companion object {
        fun choose(mode: FocusSound): AmbientRecording {
            val sound = checkNotNull(mode.trackForPlayback())
            return entries.first { it.sound == sound }
        }
    }
}

/** Bounded, synchronous PCM reader. The calling voice owns the decoder on its background thread. */
internal class AmbientDecoder(resources: Resources, recording: AmbientRecording) : AutoCloseable {
    private val extractor = MediaExtractor()
    private val codec: MediaCodec
    private val info = MediaCodec.BufferInfo()
    private var inputEnded = false
    private var outputEnded = false
    private var outputIndex = -1
    private var pcm: ShortBuffer? = null

    init {
        var configuring: MediaCodec? = null
        try {
            resources.openRawResourceFd(recording.raw).use { source ->
                extractor.setDataSource(source.fileDescriptor, source.startOffset, source.length)
            }
            extractor.selectTrack(0)
            val format = extractor.getTrackFormat(0)
            require(format.getInteger(MediaFormat.KEY_SAMPLE_RATE) == SAMPLE_RATE &&
                format.getInteger(MediaFormat.KEY_CHANNEL_COUNT) == CHANNELS)
            val mime = checkNotNull(format.getString(MediaFormat.KEY_MIME))
            configuring = MediaCodec.createDecoderByType(mime)
            format.setInteger(MediaFormat.KEY_PCM_ENCODING, AudioFormat.ENCODING_PCM_16BIT)
            configuring.configure(format, null, null, 0)
            configuring.start()
            codec = configuring
        } catch (error: Exception) {
            try { configuring?.release() } finally { extractor.release() }
            throw error
        }
    }

    fun read(target: ShortArray, offset: Int, size: Int) {
        var dst = offset
        val end = offset + size
        while (dst < end) {
            if (Thread.currentThread().isInterrupted) throw InterruptedException()
            val current = pcm
            if (current != null && current.hasRemaining()) {
                val count = minOf(end - dst, current.remaining())
                current.get(target, dst, count)
                dst += count
            } else {
                if (outputIndex >= 0) {
                    codec.releaseOutputBuffer(outputIndex, false)
                    outputIndex = -1
                    pcm = null
                }
                check(!outputEnded) { "Unexpected end of ambient recording" }
                feedInput()
                val index = codec.dequeueOutputBuffer(info, 2_000)
                if (index >= 0) {
                    outputIndex = index
                    outputEnded = info.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM != 0
                    val bytes = checkNotNull(codec.getOutputBuffer(index))
                    bytes.position(info.offset)
                    bytes.limit(info.offset + info.size)
                    pcm = bytes.order(ByteOrder.nativeOrder()).asShortBuffer()
                } else if (index == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                    val format = codec.outputFormat
                    require(format.getInteger(MediaFormat.KEY_SAMPLE_RATE) == SAMPLE_RATE &&
                        format.getInteger(MediaFormat.KEY_CHANNEL_COUNT) == CHANNELS &&
                        format.getInteger(MediaFormat.KEY_PCM_ENCODING, AudioFormat.ENCODING_PCM_16BIT) == AudioFormat.ENCODING_PCM_16BIT)
                }
            }
        }
    }

    private fun feedInput() {
        while (!inputEnded) {
            val index = codec.dequeueInputBuffer(0)
            if (index < 0) return
            val input = checkNotNull(codec.getInputBuffer(index))
            val size = extractor.readSampleData(input, 0)
            if (size < 0) {
                codec.queueInputBuffer(index, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM)
                inputEnded = true
            } else {
                codec.queueInputBuffer(index, 0, size, extractor.sampleTime, 0)
                extractor.advance()
            }
        }
    }

    override fun close() {
        try { codec.release() } finally { extractor.release() }
    }

    companion object {
        const val SAMPLE_RATE = 44_100
        const val CHANNELS = 2
    }
}
