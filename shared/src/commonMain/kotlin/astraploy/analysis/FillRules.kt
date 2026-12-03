package astraploy.analysis

import kotlinx.serialization.json.*
import kotlin.math.*
import kotlin.random.Random

internal enum class FillType(val title: String, val historyTitle: String = title, val total: Int = 10) {
    BASE("估算前期量"), INCREASE("估算增长量"), TO_PERCENT("分化百计算"), TO_FRACTION("百化分计算"),
    COMPARE_INCREASE("增量比大小"), COMPARE_BASE("基期比大小"), YEAR_RATE("年均增长率", total = 5),
    SMALL_FRACTION("分数计算（分子＜分母）","分数计算（分子<分母）"), LARGE_FRACTION("分数计算（分子＞分母）","分数计算（分子>分母）"),
    PAST_SHARE("基期比重"), COMPARE_FRACTION("分数比大小"), AVG("年平均量", total = 5);
    val isComparison get() = this == COMPARE_INCREASE || this == COMPARE_BASE || this == COMPARE_FRACTION
    val subtype get() = when (this) { SMALL_FRACTION -> "fenshu_lt"; LARGE_FRACTION -> "fenshu_gt"; PAST_SHARE -> "jiqibizhong"; else -> null }
}

internal data class FillQuestion(val type: FillType, val values: List<Double>, val from: Int = 0, val end: Int = 0) {
    val formula: String get() {
        fun v(i: Int) = decimal(values[i])
        fun frac(a: Int,b: Int) = "\\frac{${v(a)}}{${v(b)}}"
        return when (type) {
            FillType.BASE -> "${v(0)} / ${v(1)} ≈"
            FillType.INCREASE -> "现期:${v(0)}  增长率:${fixed(values[2],1)}%"
            FillType.TO_PERCENT -> frac(0,1) + " = ?%"
            FillType.TO_FRACTION -> "${v(1)}% = " + "\\frac{1}{?}"
            FillType.SMALL_FRACTION, FillType.LARGE_FRACTION -> frac(0,1)
            FillType.PAST_SHARE -> frac(0,1) + "\\times" + frac(2,3)
            FillType.COMPARE_FRACTION -> frac(0,1) + "  ?  " + frac(2,3)
            FillType.COMPARE_BASE -> frac(0,1) + "  ?  " + frac(3,4)
            FillType.COMPARE_INCREASE -> frac(0,1) + "\\times${v(2)}%  ?  " + frac(3,4) + "\\times${v(5)}%"
            FillType.YEAR_RATE -> "求${2012 + from}~${2012 + end}的年均增长率"
            FillType.AVG -> "求2012~2016的年平均成交量"
        }
    }

    fun judge(input: String): JsonObject {
        val user = input.toDoubleOrNull() ?: Double.NaN
        val a = values[0]; val b = values[1]
        return buildJsonObject {
            fun numeric(key: String, value: Double) {
                put(key, if (!value.isFinite()) JsonNull else if (value == value.toLong().toDouble()) JsonPrimitive(value.toLong()) else JsonPrimitive(value))
            }
            fun relative(actual: Double, target: Double, tolerance: Int) = fixed(abs(actual-target) / abs(target) * 100, 2).toDouble() <= tolerance
            fun mark(ok: Boolean) { put("e", if (ok) "✓" else "×"); put("p", if (ok) 1 else 0) }
            numeric("a",a); numeric("b",b); numeric("c",user)
            when (type) {
                FillType.BASE, FillType.INCREASE -> {
                    val value = if (type == FillType.BASE) a / b else a - a / b
                    val magnitude = abs(value)
                    put("b", if (type == FillType.BASE) fixed(b, 3) else fixed(values[2],1))
                    put("d",fixed(value,2)); mark(user >= 0.97 * magnitude && user <= 1.03 * magnitude)
                }
                FillType.TO_PERCENT -> {
                    val answer = fixed(100 * a / b, 1); put("d",answer)
                    mark(relative(user,answer.toDouble(),2))
                }
                FillType.TO_FRACTION -> {
                    val answer = fixed(values[2],1)
                    val ok = relative(1/user, 1/answer.toDouble(), 2)
                    put("d","1/$answer"); put("f",if (ok) "正确" else "错误"); mark(ok)
                }
                FillType.SMALL_FRACTION, FillType.LARGE_FRACTION, FillType.PAST_SHARE -> {
                    val past = type == FillType.PAST_SHARE
                    val answer = fixed(if (past) a / b * (values[2] / values[3]) else a / b, 3)
                    if (past) { numeric("r",values[2]); numeric("s",values[3]) }
                    put("d",answer); mark(relative(user,answer.toDouble(),if (past) 3 else 2))
                }
                FillType.COMPARE_FRACTION, FillType.COMPARE_BASE, FillType.COMPARE_INCREASE -> {
                    val simple = type == FillType.COMPARE_FRACTION
                    val left = if (type == FillType.COMPARE_INCREASE) a / b * values[2]/100 else a/b
                    val right = if (simple) values[2]/values[3] else if (type == FillType.COMPARE_INCREASE) values[3]/values[4]*values[5]/100 else values[3]/values[4]
                    val symbol = if (right >= left) "<" else ">"
                    numeric("a1",if (simple) values[2] else values[3]); numeric("b1",if (simple) values[3] else values[4])
                    put("c",input); put("c1",symbol); put("d",fixed(left,3)); put("d1",fixed(right,3))
                    if (!simple) { numeric("f",values[2]); numeric("f1",values[5]) }
                    mark(right == left || symbol == input)
                }
                FillType.YEAR_RATE -> {
                    val value = fixed((values[end] / values[from]).pow(1.0 / (end - from)) - 1,3).toDouble()
                    put("a",fixed(values[from],2)); put("b",fixed(values[end],2)); put("d",fixed(100*value,1)); put("f",end-from)
                    mark(relative(user/100, value, 3))
                }
                FillType.AVG -> {
                    val target = fixed(values.sum()/5,3)
                    val ok = relative(user,target.toDouble(),1)
                    numeric("c",values[2]); numeric("d",values[3]); numeric("e",values[4]); numeric("f",user)
                    put("g",target); put("h",if (ok) "✓" else "×"); put("i", if (ok) "正确" else "错误")
                    put("j",decimal(user)+(if (ok) "=" else "≠")+target); put("p",if (ok) 1 else 0)
                }
            }
        }
    }
}

internal class FillGenerator(private val random: () -> Double = { Random.nextDouble() }) {
    private fun draw(min: Int, max: Int) = min + floor(random() * (max-min) + 0.5).toInt()
    fun next(type: FillType, restarting: Boolean = false): FillQuestion {
        fun question(vararg values: Number) = FillQuestion(type, values.map { it.toDouble() })
        when (type) {
            FillType.BASE, FillType.INCREASE -> {
                val amount = draw(1000,9999)
                val rate = if (type == FillType.BASE) draw(20,600) else draw(5,333)
                val negative = if (restarting) draw(1,2) == 1 else draw(1,8) <= 2
                val signed = if (negative) -rate else rate
                return question(amount,(1000+signed)/1000.0,signed/10.0)
            }
            FillType.TO_PERCENT -> return question(1,draw(3,19))
            FillType.TO_FRACTION -> {
                val first = restarting || random() < 0.5
                val denominator = draw(3,19)
                val converted = fixed(100.0/denominator, 1).toDouble()
                return if (first) question(1,converted,denominator) else question(1,denominator,converted)
            }
            FillType.SMALL_FRACTION, FillType.LARGE_FRACTION, FillType.PAST_SHARE -> {
                val x = draw(101,999); val y = draw(101,999)
                val lo = min(x,y); val hi = max(x,y)
                return when (type) {
                    FillType.LARGE_FRACTION -> question(hi,lo)
                    FillType.PAST_SHARE -> question(lo,hi,(1000+draw(10,300))/1000.0,(1000+draw(10,300))/1000.0)
                    else -> question(lo,hi)
                }
            }
            FillType.COMPARE_FRACTION -> {
                while (true) {
                    val a = draw(101,999); val b = draw(101,999)
                    val dx = draw(5,200); val dy = draw(5,200)
                    val sign = if (draw(1,2) == 1) -1 else 1
                    val c = (a * (1 - sign * dx / 1000.0)).toInt(); val d = (b * (1 - sign * dy / 1000.0)).toInt()
                    if (fixed(a.toDouble()/b,3) != fixed(c.toDouble()/d,3)) return question(a,b,c,d)
                }
            }
            FillType.COMPARE_INCREASE, FillType.COMPARE_BASE -> {
                val base = type == FillType.COMPARE_BASE
                val a = draw(101,999); val rate = if (base) draw(60,400) else draw(5,333)
                draw(1,2)
                val dx = if (base) draw(60,300) else draw(30,500)
                val dy = if (base) draw(100,600) else draw(30,500)
                val sign = if (draw(1,2) == 1) -1 else 1
                val b = (a * (1 + sign * dx / 1000.0)).toInt()
                val secondRate = (rate * (1 + (if (base) 1 else -1) * sign * dy / 1000.0)).toInt()
                draw(1,2)
                return question(a,(1000+rate)/1000.0,rate/10.0,b,(1000+secondRate)/1000.0,secondRate/10.0)
            }
            FillType.AVG -> {
                var value = 100 * draw(4,9) - draw(10,100)
                return FillQuestion(type,List(5) { i -> if (i != 0) value += draw(-40,80); value.toDouble() })
            }
            FillType.YEAR_RATE -> {
                val initial = draw(10,50); val step = draw(5,30)
                val from = draw(1,2)-1; val end = draw(1,2)+3
                var value = 30 * random() + initial
                return FillQuestion(type,List(6) { i -> if (i != 0) value += random() * step; value },from,end)
            }
        }
    }
}


// The comparison pages call handleGameEnd before applying the last question's error.
// The individual record retains p=0 for that answer while the session summary counts it.
internal fun fillSessionCorrect(type: FillType, records: List<JsonObject>): Int {
    val correct = records.count { it["p"] == JsonPrimitive(1) }
    return correct + if (type.isComparison && records.size == type.total && records.last()["p"] == JsonPrimitive(0)) 1 else 0
}

internal fun FillQuestion.explanation(input:String,record:JsonObject):String {
    fun v(i:Int)=decimal(values[i])
    val n=input.toDoubleOrNull() ?: Double.NaN
    val shown=decimal(n)
    val a=values[0];val b=values[1]
    fun relative(diff:Double,value:Double)=fixed(diff/abs(value)*100,2)
    return when(type) {
        FillType.BASE,FillType.INCREASE -> {
            val expected=if(type==FillType.BASE) a/b else a-a/b
            val diff=abs(expected)-n
            "题目:${v(0)} ${fixed(values[2],1)}%\n正确值为${fixed(expected,2)}，\n差值为${fixed(diff,2)}，\n误差率为${fixed(100*diff/expected,2)}%"
        }
        FillType.TO_PERCENT -> {
            val target=record.string("d");val diff=abs(n-target.toDouble())
            "${v(0)}/${v(1)}=$target%\n你的答案：$shown%\n差值：${fixed(diff,1)}\n误差率：${relative(diff,target.toDouble())}%"
        }
        FillType.TO_FRACTION -> {
            val den=fixed(values[2],1);val f=1/den.toDouble();val diff=abs(1/n-f)
            "${v(1)}%=1/$den\n你的答案：1/$shown\n差值：${fixed(diff,4)}\n误差率：${relative(diff,f)}%"
        }
        FillType.SMALL_FRACTION,FillType.LARGE_FRACTION,FillType.PAST_SHARE,FillType.AVG -> {
            val avg=type==FillType.AVG
            val left=when {avg->"("+values.joinToString("+"){decimal(it)}+")÷5";type==FillType.PAST_SHARE->"${v(0)}/${v(1)}×${v(2)}/${v(3)}";else->"${v(0)}/${v(1)}"}
            val target=record.string(if(avg)"g" else "d")
            val diff=abs(n-target.toDouble())
            "$left=$target\n你的答案：$shown\n差值：${fixed(diff,3)}\n误差率：${relative(diff,target.toDouble())}%"
        }
        FillType.YEAR_RATE -> {
            val r=fixed((values[end]/values[from]).pow(1.0/(end-from))-1,3).toDouble()
            val diff=abs(n/100-r)
            "${record.string("a")}至${record.string("b")}的${end-from}年均增长率=${fixed(100*r,1)}%\n你的答案：$shown%\n差值：${fixed(100*diff,1)}%\n误差率：${relative(diff,r)}%"
        }
        FillType.COMPARE_FRACTION -> "${v(0)}/${v(1)}=${record.string("d")}，\n${v(2)}/${v(3)}=${record.string("d1")}"
        FillType.COMPARE_BASE -> "(${v(0)}/${v(1)})=${fixed(values[0]/values[1],1)}，\n(${v(3)}/${v(4)})=${fixed(values[3]/values[4],1)}"
        FillType.COMPARE_INCREASE -> "(${v(0)}/${v(1)})×${v(2)}%=${record.string("d")}，\n(${v(3)}/${v(4)})×${v(5)}%=${record.string("d1")}"
    }
}
