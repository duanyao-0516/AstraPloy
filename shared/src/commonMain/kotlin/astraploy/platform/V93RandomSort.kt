package astraploy.platform

/**
 * The archived Android WebView's V8 uses TimSort for Array.sort. The archived
 * generators pass a random comparator, so its comparison order is observable.
 * Their arrays have 4, 6, or 10 elements, below the minimum merge-run size.
 */
internal fun <T> v93RandomSort(list: MutableList<T>, random: () -> Double, descendingComparator: Boolean = false) {
    if (list.size < 2) return
    fun before() = if (descendingComparator) random() > 0.5 else random() < 0.5
    val descending = before()
    var sorted = 2
    while (sorted < list.size && before() == descending) sorted++
    if (descending) list.subList(0, sorted).reverse()
    while (sorted < list.size) {
        val value = list[sorted]
        var low = 0
        var high = sorted
        while (low < high) {
            val middle = (low + high) / 2
            if (before()) high = middle else low = middle + 1
        }
        for (i in sorted downTo low + 1) list[i] = list[i - 1]
        list[low] = value
        sorted++
    }
}
