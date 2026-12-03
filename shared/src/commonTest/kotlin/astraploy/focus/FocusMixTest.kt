package astraploy.focus

import kotlin.math.abs
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class FocusMixTest {
    @Test fun manualMixKeepsIndependentLevelsAndRemovesOnlyTheRequestedTrack() {
        val one = FocusMix.Random.toggle(FocusSound.BIRDS).withVolume(FocusSound.BIRDS, .27f)
        val two = one.toggle(FocusSound.RAIN).withVolume(FocusSound.RAIN, 0f)
        assertEquals(false, two.random)
        assertEquals(mapOf(FocusSound.BIRDS to .27f, FocusSound.RAIN to 0f), two.levels)
        assertEquals(one.levels, two.toggle(FocusSound.RAIN).levels)
        assertTrue(one.toggle(FocusSound.BIRDS).isSilent)
        assertEquals(one, one.withVolume(FocusSound.SEA, .9f))
    }

    @Test fun gainsSurviveRemovalSilenceAndRandomWithinTheSession() {
        val mix = FocusMix.Silent.toggle(FocusSound.RAIN).withVolume(FocusSound.RAIN, .17f)
            .toggle(FocusSound.SEA).withVolume(FocusSound.SEA, 0f)
        assertEquals(1f, FocusMix.Silent.toggle(FocusSound.RAIN).levels[FocusSound.RAIN])
        val stopped = mix.toggle(FocusSound.RAIN).toggle(FocusSound.SEA)
        assertTrue(stopped.isSilent)
        for (mode in listOf(stopped, mix.silence(), mix.randomize(), mix.randomize().silence())) {
            val restored = mode.toggle(FocusSound.RAIN).toggle(FocusSound.SEA)
            assertEquals(mix.levels, restored.levels)
        }
    }

    @Test fun zeroGainVoiceKeepsNativeOutputClockAndPreservesOtherVoicesLoudPeaks() {
        val pcm = shortArrayOf(32100, -32200, 31800, -31900)
        val sum = FloatArray(pcm.size)
        val first = AmbientPcm.addVoice(sum, pcm, 1f, 1f)
        val silent = AmbientPcm.addVoice(sum, pcm, 0f, 0f)
        assertTrue(first && !silent)
        AmbientPcm.finishMix(sum, listOf(first, silent).count { it })
        assertEquals(pcm.map { it / 32768f }, sum.toList())
    }

    @Test fun pcmMixIsLinearBelowTheKneeAndBoundsLoudCoincidentPeaks() {
        for (level in listOf(-.5f, -.1f, 0f, .4f, .8f)) assertEquals(level, AmbientPcm.limit(level))
        for (level in listOf(.9f, 1f, 1.2f, 3f, 6f)) {
            assertTrue(AmbientPcm.limit(level) in .8f..1f)
            assertEquals(-AmbientPcm.limit(level), AmbientPcm.limit(-level))
        }
    }

    @Test fun loopOverlapJoinsAdjacentPcmOnBothChannels() {
        val tail = ShortArray(512) { if (it % 2 == 0) 4000 else -1800 }
        val head = ShortArray(512) { if (it % 2 == 0) -2000 else 1600 }
        AmbientPcm.crossfade(tail, head)
        assertEquals(4000, tail[0].toInt()); assertEquals(-1800, tail[1].toInt())
        assertEquals(-2000, tail[510].toInt()); assertEquals(1600, tail[511].toInt())
        for (n in 2 until tail.size) assertTrue(abs(tail[n].toInt() - tail[n - 2]) < 40)
    }
}
