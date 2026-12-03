package astraploy.reasoning


import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.text.font.FontWeight

// These colors belong to the printed diagram (including its missing-value highlight).
private val leaf = Color(0xFF4CAF50)
private val mint = Color(0xFFE9F7EB)
private val lightLeaf = Color(0xFFC7EDCC)
private val charcoal = Color(0xFF333333)
private val grayText = Color(0xFF666666)

@Composable
internal fun ReasoningDiagramView(graph: ReasoningDiagram) {
    val large = graph.shape == "grid16" || graph.shape == "grid9"
    Box(
        Modifier.fillMaxWidth()
            .panel(12, Color(0xfffafafa))
            .heightIn(min = 240.rpx)
            .padding(horizontal = 15.rpx, vertical = 30.rpx),
        contentAlignment = Alignment.Center,
    ) {
        if (large) Box(Modifier.padding(20.rpx)) { GridFigure(graph.figures.first(), true) }
        else
            FlowRow(
                Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(28.rpx, Alignment.CenterHorizontally),
                verticalArrangement = Arrangement.spacedBy(28.rpx),
                itemVerticalAlignment = Alignment.CenterVertically,
            ) {
                graph.figures.forEachIndexed { i, rows ->
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        RText(
                            (i + 1).toString(),
                            18,
                            Modifier.panel(10, Color.White, shadowSize = 2)
                                .padding(horizontal = 10.rpx, vertical = 2.rpx),
                            grayText,
                        )
                        Gap(6)
                        when (graph.shape) {
                            "circle" -> CircleFigure(rows)
                            "grid4" -> GridFigure(rows, false)
                            else -> TriangleFigure(rows)
                        }
                    }
                }
            }
    }
}

@Composable
private fun GridFigure(rows: List<List<String>>, large: Boolean) {
    val radius = if (large) 12 else 8
    val size = if (!large) 44 else if (rows.size == 4) 72 else 92
    Column(
        Modifier.panel(radius, Color.White, shadowSize = 5)
            .border(if (large) 3.rpx else 2.rpx, leaf, RoundedCornerShape(radius.rpx))
            .padding(if (large) 3.rpx else 2.rpx)
            .clip(RoundedCornerShape((radius - 2).rpx))
    ) {
        rows.forEach { row ->
            Row {
                for (cell in row) Box(
                    Modifier.size(size.rpx)
                        .background(if (cell == "?") Color(0xffdcefe1) else Color(0xfffafafa))
                        .border(1.rpx, Color(0xffe8e8e8)),
                    contentAlignment = Alignment.Center,
                ) {
                    val font = if (!large) 20 else if (rows.size == 4) 26 else 32
                    RText(
                        cell,
                        if (cell == "?") font * 1.2 else font,
                        color = if (cell == "?") leaf else charcoal,
                        weight = FontWeight.SemiBold,
                    )
                }
            }
        }
    }
}

@Composable
private fun Vertex(
    value: String,
    font: Int,
    modifier: Modifier = Modifier,
    triangle: Boolean = false,
) {
    val missing = value == "?"
    val fill = if (triangle && !missing) lightLeaf else mint
    Box(
        modifier
            .heightIn(min = (if (triangle) 38 else 33).rpx)
            .widthIn(min = (if (triangle) 48 else 44).rpx)
            .panel(if (triangle) 10 else 8, fill),
        contentAlignment = Alignment.Center,
    ) {
        RText(
            value,
            font,
            Modifier.padding(horizontal = 3.rpx),
            color = if (missing) leaf else if (triangle) charcoal else grayText,
            weight = FontWeight.Bold,
            line = 1.2f,
        )
    }
}

@Composable
private fun CircleFigure(rows: List<List<String>>) {
    Box(Modifier.size(96.rpx)) {
        Spacer(
            Modifier.fillMaxSize()
                .background(Color(0xfffbfffb), CircleShape)
                .border(3.rpx, leaf, CircleShape)
        )
        Vertex(rows[0][0], 22, Modifier.align(Alignment.TopCenter).offset(y = (-8).rpx))
        Vertex(rows[1][0], 22, Modifier.align(Alignment.CenterStart).offset(x = (-14).rpx))
        val center = rows[1][1]
        RText(
            center,
            if (center == "?") 30 else 26,
            Modifier.align(Alignment.Center)
                .panel(6, if (center == "?") mint else Color.Transparent),
            color = if (center == "?") leaf else charcoal,
            weight = FontWeight.Bold,
        )
        Vertex(rows[1][2], 22, Modifier.align(Alignment.CenterEnd).offset(x = 14.rpx))
        Vertex(rows[2][0], 22, Modifier.align(Alignment.BottomCenter).offset(y = 8.rpx))
    }
}

@Composable
private fun TriangleFigure(rows: List<List<String>>) {
    Box(Modifier.size(100.rpx, 124.rpx)) {
        Canvas(Modifier.align(Alignment.Center).size(80.rpx, 60.rpx)) {
            fun triangle(y: Float, left: Float, right: Float, bottom: Float, color: Color) {
                val path =
                    Path().apply {
                        moveTo(size.width / 2, y)
                        lineTo(right, bottom)
                        lineTo(left, bottom)
                        close()
                    }
                drawPath(path, color)
            }
            triangle(0f, 0f, size.width, size.height, leaf)
            triangle(
                size.height * .067f,
                size.width * .05f,
                size.width * .95f,
                size.height * .967f,
                if (rows.size == 3) Color.White else Color(0xfffafafa),
            )
        }
        Vertex(rows[0][0], 20, Modifier.align(Alignment.TopCenter), true)
        Vertex(rows.last()[0], 20, Modifier.align(Alignment.BottomStart), true)
        Vertex(rows.last()[1], 20, Modifier.align(Alignment.BottomEnd), true)
        if (rows.size == 3)
            RText(
                rows[1][0],
                20,
                Modifier.align(Alignment.Center).offset(y = 8.rpx),
                color = if (rows[1][0] == "?") leaf else charcoal,
                weight = FontWeight.Bold,
                line = 1.2f,
            )
    }
}
