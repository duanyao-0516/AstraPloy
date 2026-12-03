package astraploy.reasoning

private typealias Figure = List<List<Double>>

internal fun ReasoningEngine.graphical(): ReasoningQuestion {
    val shape = pick(listOf("circle", "triangle", "triangleNoCenter", "grid16", "grid9", "grid4"))
    if (shape == "grid16" || shape == "grid9") return largeGrid(shape == "grid16")
    val rule = integer(0, if (shape == "circle" || shape == "triangle") 4 else 3)
    val figures = mutableListOf<Figure>()
    val answers = mutableListOf<Double>()
    repeat(4) { index ->
        val figure: Figure
        val answer: Double
        when (shape) {
            "circle" -> {
                val top: Int
                val bottom: Int
                val left: Int
                val right: Int
                when (rule) {
                    0 -> {
                        top = integer(1, 9); bottom = integer(1, 9); left = integer(1, 9); right = integer(1, 9)
                        answer = (top + bottom + left + right).toDouble()
                    }
                    1 -> {
                        top = integer(2, 6); bottom = integer(2, 6); left = integer(1, 4); right = integer(1, 4)
                        answer = (top * bottom - left * right).toDouble()
                    }
                    2 -> {
                        top = integer(1, 6); bottom = integer(1, 6); left = integer(1, 5); right = integer(1, 5)
                        answer = (top + bottom) * (left + right) / 2.0
                    }
                    3 -> {
                        top = integer(2, 8); left = integer(1, 4); bottom = left * integer(1, 3); right = integer(1, 5)
                        answer = (top * bottom / left + right).toDouble()
                    }
                    else -> {
                        top = integer(1, 5); bottom = integer(1, 5); left = integer(2, 4); right = integer(1, 10)
                        answer = ((top + bottom) * left - right).toDouble()
                    }
                }
                if (answer !in 0.0..150.0) return graphical()
                figure = listOf(listOf(top.toDouble()), listOf(left.toDouble(), answer, right.toDouble()), listOf(bottom.toDouble()))
            }
            "triangle" -> {
                val top: Int
                val left: Int
                var right: Int
                when (rule) {
                    0 -> {
                        top = integer(1, 12); left = integer(1, 12); right = integer(1, 12)
                        answer = (top + left + right).toDouble()
                    }
                    1 -> {
                        top = integer(2, 7); left = integer(2, 7); right = integer(1, top * left - 1)
                        answer = (top * left - right).toDouble()
                    }
                    2 -> {
                        top = integer(1, 5); left = integer(1, 5); right = integer(2, 4)
                        answer = ((top + left) * right).toDouble()
                    }
                    3 -> {
                        right = integer(2, 5); top = integer(2, 8); left = right * integer(1, 4)
                        answer = (top * left / right).toDouble()
                    }
                    else -> {
                        top = 2 * integer(2, 10); left = integer(1, 8); right = integer(1, 8)
                        if ((top + left + right) % 2 != 0) right++
                        answer = (top + left + right) / 2.0
                    }
                }
                if (answer !in 0.0..100.0) return graphical()
                figure = listOf(listOf(top.toDouble()), listOf(answer), listOf(left.toDouble(), right.toDouble()))
            }
            "triangleNoCenter" -> {
                val top: Int
                val left: Int
                val right: Int
                when (rule) {
                    0 -> {
                        top = integer(1, 15) + 2 * index; left = integer(1, 15) + index; right = top + left
                    }
                    1 -> {
                        top = integer(2, 6); left = integer(2, 6); right = top * left - (index + 1)
                    }
                    2 -> {
                        top = integer(3, 8); left = integer(1, top * top - 1); right = top * top - left
                    }
                    else -> {
                        val total = 20 + 5 * index
                        top = integer(3, 10); left = integer(3, total - top - 3); right = total - top - left
                    }
                }
                if (right !in 0..100) return graphical()
                answer = right.toDouble()
                figure = listOf(listOf(top.toDouble()), listOf(left.toDouble(), answer))
            }
            else -> {
                val topLeft: Int
                val topRight: Int
                val bottomLeft: Int
                val bottomRight: Int
                when (rule) {
                    0 -> {
                        topLeft = integer(1, 10); topRight = integer(1, 10); bottomLeft = integer(1, 10)
                        bottomRight = topLeft + topRight + bottomLeft
                    }
                    1 -> {
                        val product = integer(12, 40)
                        val divisors = factors(product)
                        topLeft = pick(divisors); bottomRight = product / topLeft; topRight = pick(divisors); bottomLeft = product / topRight
                    }
                    2 -> {
                        topLeft = integer(2, 8); topRight = integer(2, 8); bottomLeft = integer(1, topLeft * topRight - 1)
                        bottomRight = topLeft * topRight - bottomLeft
                    }
                    else -> {
                        topLeft = integer(2, 8); topRight = integer(2, 8); bottomLeft = 2 * integer(1, 4)
                        bottomRight = (topLeft + topRight) * bottomLeft / 2
                    }
                }
                if (bottomRight !in -50..100) return graphical()
                answer = bottomRight.toDouble()
                figure = listOf(listOf(topLeft.toDouble(), topRight.toDouble()), listOf(bottomLeft.toDouble(), answer))
            }
        }
        figures.add(figure)
        answers.add(answer)
    }
    val index = if (random() < .6) 3 else integer(1, 2)
    val (prefix, rules, position) = when (shape) {
        "circle" -> Triple("【图形数列-圆形】观察每个圆形中四个方向数字与中心数字的关系。", listOf("中心 = 上 + 下 + 左 + 右", "中心 = 上×下 - 左×右", "中心 = (上+下) × (左+右) / 2", "中心 = 上×下÷左 + 右", "中心 = (上+下) × 左 - 右"), 1 to 1)
        "triangle" -> Triple("【图形数列-三角形】观察每个三角形中顶点数字与中心数字的关系。", listOf("中心 = 三个顶点之和", "中心 = 顶点1 × 顶点2 - 顶点3", "中心 = (顶点1 + 顶点2) × 顶点3", "中心 = 顶点1 × 顶点2 / 顶点3", "中心 = (三个顶点之和) / 2"), 1 to 0)
        "triangleNoCenter" -> Triple("【图形数列-三角形】观察每个三角形中三个顶点数字之间的关系。", listOf("底边右 = 顶点 + 底边左", "底边右 = 顶点 × 底边左 - 递增数", "底边右 = 顶点² - 底边左", "三个顶点之和 = 递增常数"), 1 to 1)
        else -> Triple("【图形数列-四宫格】观察每个四宫格中四个数字的关系。", listOf("右下 = 左上 + 右上 + 左下", "左上×右下 = 右上×左下（对角乘积相等）", "右下 = 左上×右上 - 左下", "右下 = (左上+右上) × 左下 / 2"), 1 to 1)
    }
    val rendered = figures.mapIndexed { i, figure -> figure.masked(if (i == index) listOf(position) else emptyList()) }
    val answer = answers[index]
    return ReasoningQuestion(emptyList(), 0, answer.display(), options(answer, listOf(answer)), "$prefix\n规律：${rules[rule]}", ReasoningDiagram(shape, rendered))
}

private fun Figure.masked(hidden: List<Pair<Int, Int>>): List<List<String>> = mapIndexed { r, row ->
    row.mapIndexed { c, value -> if (r to c in hidden) "?" else value.display() }
}

private fun ReasoningEngine.largeGrid(large: Boolean): ReasoningQuestion {
    val size = if (large) 4 else 3
    val grid = List(size) { MutableList(size) { 0.0 } }
    val hidden = mutableListOf<Pair<Int, Int>>()
    val formula: String
    if (large) {
        when (val rule = integer(0, 3)) {
            0, 1 -> {
                val horizontal = rule == 0
                val total = if (horizontal) integer(30, 50) else integer(25, 45)
                for (i in 0..3) {
                    var sum = 0
                    for (j in 0..2) {
                        val n = integer(1, 15)
                        if (horizontal) grid[i][j] = n.toDouble() else grid[j][i] = n.toDouble()
                        sum += n
                    }
                    if (horizontal) grid[i][3] = (total - sum).toDouble() else grid[3][i] = (total - sum).toDouble()
                }
                repeat(integer(1, 2)) {
                    val index = integer(0, 3)
                    val position = if (horizontal) index to 3 else 3 to index
                    if (position !in hidden) hidden.add(position)
                }
                val axis = if (horizontal) "行" else "列"
                formula = "【十六宫格】观察每${axis}数字之间的关系。\n规律：每${axis}四个数字之和 = $total"
            }
            2 -> {
                val start = integer(2, 5)
                for (r in 0..3) for (c in 0..3) {
                    grid[r][c] = when { r == c -> start + r; r + c == 3 -> 2 * start - r; else -> integer(1, 12) }.toDouble()
                }
                val index = integer(2, 3)
                hidden += index to index
                formula = "【十六宫格】观察对角线数字的规律。\n规律：主对角线数字为等差数列（公差为1）"
            }
            else -> {
                val total = integer(20, 35)
                for (row in grid) for (i in row.indices) row[i] = integer(1, 12).toDouble()
                for (r in listOf(0, 2)) for (c in listOf(0, 2)) {
                    grid[r + 1][c + 1] = total - grid[r][c] - grid[r][c + 1] - grid[r + 1][c]
                }
                hidden += (2 * integer(0, 1) + 1) to (2 * integer(0, 1) + 1)
                formula = "【十六宫格】观察2×2子块数字的规律。\n规律：每个2×2子块的四个数字之和 = $total"
            }
        }
    } else {
        when (val rule = integer(0, 4)) {
            0, 1 -> {
                val horizontal = rule == 0
                val total = integer(15, 30)
                for (i in 0..2) {
                    val a = integer(1, 10)
                    val b = integer(1, minOf(10, total - a - 1))
                    for ((j, v) in listOf(a, b, total - a - b).withIndex()) {
                        if (horizontal) grid[i][j] = v.toDouble() else grid[j][i] = v.toDouble()
                    }
                }
                hidden += if (horizontal) integer(0, 2) to 2 else 2 to integer(0, 2)
                val axis = if (horizontal) "行" else "列"
                formula = "【九宫格】观察每${axis}数字之间的关系。\n规律：每${axis}三个数字之和 = $total"
            }
            2 -> {
                val (a, b, c, d) = List(4) { integer(2, 10) }
                grid[0][0] = a.toDouble(); grid[0][2] = b.toDouble(); grid[2][0] = c.toDouble(); grid[2][2] = d.toDouble()
                grid[1][1] = (a + b + c + d) / 2.0
                for ((r, col) in listOf(0 to 1, 1 to 0, 1 to 2, 2 to 1)) grid[r][col] = integer(1, 9).toDouble()
                hidden += 1 to 1
                formula = "【九宫格】观察中心数字与四角数字的关系。\n规律：中心 = (四个角数字之和) / 2 = ($a+$b+$c+$d)/2"
            }
            3 -> {
                val total = pick(listOf(12, 18, 24, 30, 36))
                for (r in 0..2) {
                    val a = pick(factors(total))
                    val b = pick(factors(total / a))
                    grid[r][0] = a.toDouble(); grid[r][1] = b.toDouble(); grid[r][2] = (total / a / b).toDouble()
                }
                hidden += integer(0, 2) to integer(0, 2)
                formula = "【九宫格】观察每行数字之间的关系。\n规律：每行三个数字之积 = $total"
            }
            else -> {
                val total = integer(15, 25)
                val a = integer(2, 8)
                val d = integer(2, minOf(8, total - a - 2))
                val middle = total - a - d
                val b = integer(2, 8)
                val c = total - middle - b
                grid[0][0] = a.toDouble(); grid[0][2] = b.toDouble(); grid[2][0] = c.toDouble(); grid[2][2] = d.toDouble()
                grid[1][1] = middle.toDouble()
                for ((r, col) in listOf(0 to 1, 1 to 0, 1 to 2, 2 to 1)) grid[r][col] = integer(1, 9).toDouble()
                val index = integer(0, 2)
                hidden += index to index
                formula = "【九宫格】观察对角线数字的关系。\n规律：主对角线三个数字之和 = 副对角线三个数字之和 = $total"
            }
        }
    }
    val answers = hidden.map { (r, c) -> grid[r][c] }
    val answer = answers.first()
    val diagram = ReasoningDiagram(if (large) "grid16" else "grid9", listOf(grid.masked(hidden)))
    return ReasoningQuestion(emptyList(), 0, answer.display(), options(answer, answers), formula, diagram)
}
