package astraploy.focus

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull

class FocusSoundTest {
    @Test
    fun pickerAndFixedTracksMatchV93() {
        assertEquals(listOf("静音", "鸟鸣", "流水", "田野", "蛐蛐", "雨声", "海面", "随机"),
            FocusSound.entries.map { it.label })
        assertNull(FocusSound.SILENT.trackForPlayback { error("silent mode should not draw") })
        for (track in FocusSound.entries.filter { it != FocusSound.SILENT && it != FocusSound.RANDOM }) {
            assertEquals(track, track.trackForPlayback { error("fixed tracks should not draw") })
        }
    }

    @Test
    fun randomUsesTheOriginalRoundedIntervalsAtEveryDraw() {
        // v93 calculates Math.round(random * 5) both when entering random mode and on each ending.
        val inputs = listOf(0.0, .0999, .1, .2999, .3, .4999, .5, .6999, .7, .8999, .9, .9999)
        val tracks = inputs.map { sample -> FocusSound.RANDOM.trackForPlayback { sample } }
        assertEquals(listOf(FocusSound.BIRDS, FocusSound.BIRDS, FocusSound.STREAM, FocusSound.STREAM,
            FocusSound.FIELD, FocusSound.FIELD, FocusSound.CRICKETS, FocusSound.CRICKETS,
            FocusSound.RAIN, FocusSound.RAIN, FocusSound.SEA, FocusSound.SEA), tracks)
    }
}
