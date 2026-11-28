"use strict";
var t = require("../../../../@babel/runtime/helpers/slicedToArray");
require("../../../../@babel/runtime/helpers/Arrayincludes");
var e = require("../../../../@babel/runtime/helpers/toConsumableArray");
Page({
    data: {
        sequence: [], questionPosition: -1, options: [], correctAnswer: null, formula: "", currentType: "", selectedOption: -1, hasSubmitted: !1, showHint: !1, totalCount: 0, correctCount: 0, accuracyRate: "", enabledTypes: ["jichu", "duoji", "mi", "ditui", "yinshu", "fenshu", "jixie", "duochong", "tuxing", "zhouqi"], typeNames: {
            jichu: "基础数列", duoji: "多级数列", mi: "幂次数列", ditui: "递推数列", yinshu: "因数分解", fenshu: "分数数列", jixie: "机械划分", duochong: "多重数列", tuxing: "图形数列", zhouqi: "周期数列"
        }, graphicData: null, questionIndex: -1, questionPositions: [], MAX_VALUE: 9999, MIN_VALUE: -9999, isFractionMode: !1, digitSumCache: null, digitProductCache: null, digitSquareSumCache: null
    }, onLoad: function (t) { if (t && t.types) {
        var e = t.types.split(",").filter((function (t) { return t.trim(); }));
        e.length > 0 && this.setData({
            enabledTypes: e
        });
    } this.loadStats(), this.initDigitSumCache(), this.generateQuestion(); }, initDigitSumCache: function () { if (!this.data.digitSumCache) {
        for (var t = {}, e = {}, n = {}, a = 100; a <= 999; a++) {
            var i = String(a).split("").map(Number), o = i.reduce((function (t, e) { return t + e; }), 0), c = i.reduce((function (t, e) { return t * e; }), 1), r = i.reduce((function (t, e) { return t + e * e; }), 0);
            t[o] || (t[o] = []), t[o].push(a), e[c] || (e[c] = []), e[c].push(a), n[r] || (n[r] = []), n[r].push(a);
        }
        this.setData({
            digitSumCache: t, digitProductCache: e, digitSquareSumCache: n
        });
    } }, loadStats: function () { try {
        var t = wx.getStorageSync("shutui_stats");
        t && this.setData({
            totalCount: t.totalCount || 0, correctCount: t.correctCount || 0, accuracyRate: t.accuracyRate || ""
        });
    }
    catch (t) {
        console.error("加载统计数据失败:", t);
    } }, saveStats: function () { try {
        var t = {
            totalCount: this.data.totalCount, correctCount: this.data.correctCount, accuracyRate: this.data.accuracyRate, lastUpdate: (new Date).getTime()
        };
        wx.setStorageSync("shutui_stats", t);
    }
    catch (t) {
        console.error("保存统计数据失败:", t);
    } }, getRandomNum: function (t, e) { return t + Math.floor(Math.random() * (e - t + 1)); }, gcd: function (t, e) { for (t = Math.abs(t), e = Math.abs(e); e;) {
        var n = [e, t % e];
        t = n[0], e = n[1];
    } return t; }, simplifyFraction: function (t, e) { if (0 === e)
        return {
            num: t, den: 1
        }; var n = this.gcd(t, e); return {
        num: (e < 0 ? -1 : 1) * t / n, den: Math.abs(e / n)
    }; }, formatFraction: function (t, e) { return 1 === e ? String(t) : "".concat(t, "/").concat(e); }, isPrime: function (t) { if (t < 2)
        return !1; if (2 === t)
        return !0; if (t % 2 == 0)
        return !1; for (var e = 3; e <= Math.sqrt(t); e += 2)
        if (t % e == 0)
            return !1; return !0; }, getDigitSum: function (t) { return String(Math.abs(t)).split("").reduce((function (t, e) { return t + parseInt(e); }), 0); }, isValidValue: function (t) { return t >= this.data.MIN_VALUE && t <= this.data.MAX_VALUE; }, shuffle: function (t) { for (var n = e(t), a = n.length - 1; a > 0; a--) {
        var i = Math.floor(Math.random() * (a + 1)), o = [n[i], n[a]];
        n[a] = o[0], n[i] = o[1];
    } return n; }, generatePrimeSequence: function (t, e) { var n = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71], a = Math.min(t, n.length - e); return n.slice(a, a + e); }, generateCompositeSequence: function (t, e) { var n = [4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 24, 25, 26, 27, 28], a = Math.min(t, n.length - e); return n.slice(a, a + e); }, generateArithmeticSequence: function (t, e, n) { for (var a = [], i = 0; i < n; i++)
        a.push(t + i * e); return a; }, generateGeometricSequence: function (t, e, n) { for (var a = [t], i = 1; i < n; i++) {
        var o = a[i - 1] * e;
        if (!this.isValidValue(o))
            return null;
        a.push(o);
    } return a; }, generateFibonacciSequence: function (t, e, n) { for (var a = [t, e], i = 2; i < n; i++) {
        var o = a[i - 1] + a[i - 2];
        if (!this.isValidValue(o))
            return null;
        a.push(o);
    } return a; }, generateSquareSequence: function (t, e) { for (var n = [], a = 0; a < e; a++)
        n.push((t + a) * (t + a)); return n; }, generateJichuQuestion: function () { var t, e, n = ["prime", "composite", "arithmetic", "geometric"], a = n[this.getRandomNum(0, n.length - 1)]; switch (a) {
        case "prime":
            var i = this.getRandomNum(0, 3);
            t = this.generatePrimeSequence(i, 6), e = "【质数列】只能被1和自身整除的数：2, 3, 5, 7, 11, 13, 17...";
            break;
        case "composite":
            var o = this.getRandomNum(0, 3);
            t = this.generateCompositeSequence(o, 6), e = "【合数列】除了1和自身外还有其他因数的数：4, 6, 8, 9, 10, 12, 14...";
            break;
        case "arithmetic":
            var c = this.getRandomNum(-10, 30), r = this.getRandomNum(-5, 8);
            if (0 === r)
                return this.generateJichuQuestion();
            t = this.generateArithmeticSequence(c, r, 6), e = "【等差数列】相邻两项的差相等。首项=".concat(c, "，公差=").concat(r, "，通项公式：a(n)=").concat(c, "+").concat(r, "×(n-1)");
            break;
        case "geometric":
            var s = this.getRandomNum(1, 4), u = this.getRandomNum(2, 3);
            if (!(t = this.generateGeometricSequence(s, u, 6)))
                return this.generateJichuQuestion();
            e = "【等比数列】相邻两项的比值相等。首项=".concat(s, "，公比=").concat(u, "，通项公式：a(n)=").concat(s, "×").concat(u, "^(n-1)");
    } if (Math.random() < .4 && "geometric" !== a) {
        var m = this.getRandomNum(0, 2), h = this.getRandomNum(-5, 5);
        if (0 !== h)
            switch (m) {
                case 0:
                    t = t.map((function (t) { return t + h; })), e += "。然后每项".concat(h > 0 ? "+" : "").concat(h);
                    break;
                case 1: t = t.map((function (t) { return 2 * t + h; })), e += "。然后每项×2".concat(h > 0 ? "+" : "").concat(h);
            }
    } return this.createQuestionFromSequence(t, e, "jichu"); }, generateDuojiQuestion: function () { if (Math.random() < .2)
        return this.generateSanjiQuestion(); var t, e = ["diff", "sum", "product"], n = e[this.getRandomNum(0, e.length - 1)], a = ["prime", "composite", "arithmetic", "fibonacci"], i = a[this.getRandomNum(0, a.length - 1)]; switch (i) {
        case "prime":
            t = this.generatePrimeSequence(0, 7);
            break;
        case "composite":
            t = this.generateCompositeSequence(0, 7);
            break;
        case "arithmetic":
            var o = this.getRandomNum(1, 4);
            t = this.generateArithmeticSequence(this.getRandomNum(1, 5), o, 7);
            break;
        case "fibonacci": (t = this.generateFibonacciSequence(1, 2, 7)) || (t = [1, 2, 3, 5, 8, 13, 21]);
    } var c = [], r = "", s = this.getRandomNum(1, 10); switch (n) {
        case "diff":
            c = [s];
            for (var u = 0; u < t.length; u++) {
                var m = c[u] + t[u];
                if (!this.isValidValue(m))
                    return this.generateDuojiQuestion();
                c.push(m);
            }
            for (var h = [], g = 1; g < c.length && g <= 5; g++)
                h.push(c[g] - c[g - 1]);
            r = "【二级数列-做差】相邻两项相减得到差值数列，差值数列有特殊规律。\n原数列：".concat(c.slice(0, 6).join(", "), "...\n差值（后项-前项）：").concat(h.join(", "), "...\n差值规律：这是").concat(this.getBaseTypeName(i), "\n验证：").concat(c[0], "+").concat(h[0], "=").concat(c[1], "，").concat(c[1], "+").concat(h[1], "=").concat(c[2], "...");
            break;
        case "sum":
            c = [s, s + this.getRandomNum(2, 5)];
            for (var d = 2; d < 7; d++) {
                var f = t[d - 1] - c[d - 1];
                if (!this.isValidValue(f))
                    return this.generateDuojiQuestion();
                c.push(f);
            }
            for (var l = [], N = 0; N < c.length - 1 && N < 5; N++)
                l.push(c[N] + c[N + 1]);
            r = "【二级数列-做和】相邻两项相加得到和值数列，和值有规律。\n原数列：".concat(c.slice(0, 6).join(", "), "...\n和值（相邻两项之和）：").concat(l.join(", "), "...\n验证：").concat(c[0], "+").concat(c[1], "=").concat(l[0], "，").concat(c[1], "+").concat(c[2], "=").concat(l[1], "...");
            break;
        case "product":
            c = [this.getRandomNum(2, 4)];
            for (var R = 0; R < 6; R++) {
                var p = c[R] * t[R % t.length];
                if (!this.isValidValue(p) || 0 === p)
                    return this.generateDuojiQuestion();
                c.push(p);
            }
            for (var v = [], b = 1; b < c.length && b <= 5; b++)
                v.push(c[b] / c[b - 1]);
            r = "【二级数列-做商】相邻两项相除得到商值数列，商值有规律。\n原数列：".concat(c.slice(0, 6).join(", "), "...\n商值（后项÷前项）：").concat(v.join(", "), "...\n商值规律：这是").concat(this.getBaseTypeName(i), "\n验证：").concat(c[0], "×").concat(v[0], "=").concat(c[1], "，").concat(c[1], "×").concat(v[1], "=").concat(c[2], "...");
    } return this.createQuestionFromSequence(c.slice(0, 7), r, "duoji"); }, getBaseTypeName: function (t) { return {
        prime: "质数列", composite: "合数列", arithmetic: "等差数列", fibonacci: "斐波那契数列"
    }[t] || t; }, generateMiQuestion: function () { var t, e = this, n = ["prime", "composite", "arithmetic", "fibonacci"], a = n[this.getRandomNum(0, n.length - 1)]; switch (a) {
        case "prime":
            t = this.generatePrimeSequence(0, 6);
            break;
        case "composite":
            t = this.generateCompositeSequence(0, 6);
            break;
        case "arithmetic":
            t = this.generateArithmeticSequence(1, this.getRandomNum(1, 3), 6);
            break;
        case "fibonacci": (t = this.generateFibonacciSequence(1, 2, 6)) || (t = [1, 2, 3, 5, 8, 13]);
    } var i = ["square", "cube", "squareAdj", "mixedPower", "squareMinusN", "nSquare", "powerPlusIndex", "squarePlusDoubleIndex"], o = i[this.getRandomNum(0, i.length - 1)], c = [], r = ""; switch (o) {
        case "square":
            var s = this.getRandomNum(-5, 5);
            c = t.map((function (t) { return t * t + s; }));
            var u = t.slice(0, 4).join(", ");
            r = "【幂次数列-平方】基数为(".concat(u, "...)，这是").concat(this.getBaseTypeName(a), "。各项平方").concat(0 !== s ? s > 0 ? "+" + s : s : "", "得到结果。\n计算过程：").concat(t.slice(0, 3).map((function (t) { return "".concat(t, "²").concat(0 !== s ? s > 0 ? "+" + s : s : "", "=").concat(t * t + s); })).join("，"), "...");
            break;
        case "cube":
            var m = t.filter((function (t) { return t <= 8; })).slice(0, 6);
            if (m.length < 6)
                return this.generateMiQuestion();
            var h = this.getRandomNum(-3, 3);
            c = m.map((function (t) { return t * t * t + h; })), r = "【幂次数列-立方】基数为(".concat(m.slice(0, 4).join(", "), "...)，各项立方").concat(0 !== h ? h > 0 ? "+" + h : h : "", "。\n计算过程：").concat(m.slice(0, 3).map((function (t) { return "".concat(t, "³").concat(0 !== h ? h > 0 ? "+" + h : h : "", "=").concat(t * t * t + h); })).join("，"), "...");
            break;
        case "squareAdj":
            var g = this.getRandomNum(-3, 3);
            c = t.map((function (t, e) { return t * t + g + e; })), r = "【幂次数列-变形平方】基数为(".concat(t.slice(0, 4).join(", "), "...)，各项平方后加递增数(").concat(g, ", ").concat(g + 1, ", ").concat(g + 2, "...)。\n计算过程：").concat(t.slice(0, 3).map((function (t, e) { return "".concat(t, "²+").concat(g + e, "=").concat(t * t + g + e); })).join("，"), "...");
            break;
        case "mixedPower":
            var d = 0 === this.getRandomNum(0, 1) ? 1 : -1;
            c = t.map((function (t) { return t * t + d * t; }));
            var f = d > 0 ? "+" : "-";
            r = "【幂次数列-混合】每项 = n² ".concat(f, " n，其中n取自").concat(this.getBaseTypeName(a), "(").concat(t.slice(0, 4).join(", "), "...)。\n计算过程：").concat(t.slice(0, 3).map((function (t) { return "".concat(t, "²").concat(f).concat(t, "=").concat(t * t + d * t); })).join("，"), "...");
            break;
        case "squareMinusN":
            c = t.map((function (t, e) { return t * t - (e + 1); })), r = "【幂次数列-递减修正】基数为(".concat(t.slice(0, 4).join(", "), "...)，各项平方后减去位置序号(1, 2, 3...)。\n计算过程：").concat(t.slice(0, 3).map((function (t, e) { return "".concat(t, "²-").concat(e + 1, "=").concat(t * t - (e + 1)); })).join("，"), "...");
            break;
        case "nSquare":
            var l = this.getRandomNum(-2, 2), N = this.getRandomNum(1, 4);
            c = [];
            for (var R = 0; R < 6; R++)
                c.push((N + R + l) * (N + R + l));
            r = "【幂次数列-连续平方】这是连续整数的平方：(".concat(N + l, ")², (").concat(N + l + 1, ")², (").concat(N + l + 2, ")²...\n即 ").concat(c.slice(0, 4).join(", "), "...");
            break;
        case "powerPlusIndex":
            var p = this.getRandomNum(2, 3), v = Math.random() < .5 ? 1 : -1;
            if ((c = t.map((function (t) { return Math.pow(p, t) + v * t; }))).some((function (t) { return !e.isValidValue(t) || !Number.isInteger(t); })))
                return this.generateMiQuestion();
            var b = v > 0 ? "+" : "-";
            r = "【幂次数列-复合幂次】基数取自".concat(this.getBaseTypeName(a), "(").concat(t.slice(0, 4).join(", "), "...)。\n公式：").concat(p, "^n ").concat(b, " n\n计算过程：").concat(t.slice(0, 3).map((function (e) { return "".concat(p, "^").concat(e, " ").concat(b, " ").concat(e, "=").concat(Math.pow(p, e)).concat(b).concat(e, "=").concat(c[t.indexOf(e)]); })).join("，"), "...");
            break;
        case "squarePlusDoubleIndex":
            var S = Math.random() < .5 ? 1 : -1;
            c = t.map((function (t) { return t * t + 2 * S * t; }));
            var q = S > 0 ? "+" : "-";
            r = "【幂次数列-平方变形】基数为(".concat(t.slice(0, 4).join(", "), "...)，这是").concat(this.getBaseTypeName(a), "。\n公式：n² ").concat(q, " 2n\n计算过程：").concat(t.slice(0, 3).map((function (t) { return "".concat(t, "² ").concat(q, " 2×").concat(t, "=").concat(t * t).concat(q).concat(2 * t, "=").concat(t * t + 2 * S * t); })).join("，"), "...");
    } return c.some((function (t) { return !e.isValidValue(t); })) ? this.generateMiQuestion() : this.createQuestionFromSequence(c, r, "mi"); }, generateDituiQuestion: function () { if (Math.random() < .2)
        return this.generateSantuiQuestion(); var t, e, n = [{
            name: "average", desc: "(a+b)/2", fn: function (t, e, n) { return (t + e) / 2 + n; }
        }, {
            name: "multiply", desc: "(b-a)×n", fn: function (t, e, n) { return (e - t) * n; }
        }, {
            name: "double_sub", desc: "2a-b", fn: function (t, e) { return 2 * t - e; }
        }, {
            name: "sum_times", desc: "(a+b)×n", fn: function (t, e, n) { return (t + e) * n; }
        }, {
            name: "diff_square", desc: "a²-b", fn: function (t, e) { return t * t - e; }
        }, {
            name: "triple_minus", desc: "3a-b", fn: function (t, e) { return 3 * t - e; }
        }, {
            name: "double_add", desc: "2a+b", fn: function (t, e) { return 2 * t + e; }
        }, {
            name: "sum_mod", desc: "(a+b)的个位+10", fn: function (t, e) { return (t + e) % 10 + 10; }
        }], a = n[this.getRandomNum(0, n.length - 1)], i = this.getRandomNum(2, 3), o = this.getRandomNum(-2, 2); if ("average" === a.name) {
        var c = this.getRandomNum(0, 1);
        t = 2 * this.getRandomNum(2, 8) + c, e = 2 * this.getRandomNum(2, 8) + c;
    }
    else if ("diff_square" === a.name)
        t = this.getRandomNum(2, 6), e = this.getRandomNum(1, t * t - 1);
    else
        for (t = this.getRandomNum(1, 10), e = this.getRandomNum(1, 10); t === e;)
            e = this.getRandomNum(1, 10); for (var r = [t, e], s = 0, u = 2; u < 6; u++) {
        var m = r[u - 2], h = r[u - 1], g = void 0;
        try {
            g = a.fn(m, h, a.name.includes("times") ? i : o);
        }
        catch (t) {
            return s < 3 ? (s++, this.generateDituiQuestion()) : this.generateJichuQuestion();
        }
        if (!Number.isInteger(g) || !this.isValidValue(g))
            return s < 3 ? (s++, this.generateDituiQuestion()) : this.generateJichuQuestion();
        r.push(g);
    } var d = a.desc; a.name.includes("times") && (d = d.replace("n", i)), "average" === a.name && 0 !== o && (d += (o > 0 ? "+" : "") + o); var f = "例：".concat(r[0], "和").concat(r[1], "→").concat(r[2]); return this.createQuestionFromSequence(r, "【递推数列】每一项由前两项(a, b)运算得出。规律：c = ".concat(d, "。").concat(f), "ditui"); }, generateYinshuQuestion: function () { var t, e, n, a, i = this, o = ["prime", "composite", "arithmetic", "geometric"], c = ["prime", "composite", "arithmetic", "fibonacci"]; do {
        t = o[this.getRandomNum(0, o.length - 1)], e = c[this.getRandomNum(0, c.length - 1)];
    } while (t === e); switch (t) {
        case "prime":
            n = this.generatePrimeSequence(0, 6);
            break;
        case "composite":
            n = this.generateCompositeSequence(0, 6);
            break;
        case "arithmetic":
            n = this.generateArithmeticSequence(this.getRandomNum(1, 5), this.getRandomNum(1, 3), 6);
            break;
        case "geometric": (n = this.generateGeometricSequence(this.getRandomNum(1, 3), 2, 6)) || (n = [1, 2, 4, 8, 16, 32]);
    } switch (e) {
        case "prime":
            a = this.generatePrimeSequence(0, 6);
            break;
        case "composite":
            a = this.generateCompositeSequence(0, 6);
            break;
        case "arithmetic":
            a = this.generateArithmeticSequence(this.getRandomNum(1, 5), this.getRandomNum(1, 3), 6);
            break;
        case "fibonacci": (a = this.generateFibonacciSequence(1, 1, 6)) || (a = [1, 1, 2, 3, 5, 8]);
    } var r, s = Math.random() < .4; if (s) {
        if ((r = n.map((function (t, e) { return t * a[e]; }))).some((function (t) { return !i.isValidValue(t); })))
            return this.generateYinshuQuestion();
    }
    else
        r = n.map((function (t, e) { return t + a[e]; })); var u = s ? "×" : "+", m = "【因数分解】每一项可以分解为两个数列对应项".concat(s ? "相乘" : "相加", "的结果：\n数列A（").concat(this.getBaseTypeName(t), "）：").concat(n.slice(0, 5).join(", "), "...\n数列B（").concat(this.getBaseTypeName(e), "）：").concat(a.slice(0, 5).join(", "), "...\n计算过程：").concat(n.slice(0, 3).map((function (t, e) { return "".concat(t).concat(u).concat(a[e], "=").concat(s ? t * a[e] : t + a[e]); })).join("，"), "..."); return this.createQuestionFromSequence(r, m, "yinshu"); }, generateFenshuQuestion: function () { var t = ["separate", "recursive", "alternate"], e = t[this.getRandomNum(0, t.length - 1)], n = [], a = [], i = ""; try {
        switch (e) {
            case "separate":
                var o, c, r = this.getRandomNum(0, 2), s = (r + 1 + this.getRandomNum(0, 1)) % 3;
                switch (s === r && (s = (s + 1) % 3), r) {
                    case 0:
                        o = this.generateArithmeticSequence(this.getRandomNum(1, 3), this.getRandomNum(1, 3), 6);
                        break;
                    case 1:
                        o = this.generatePrimeSequence(0, 6);
                        break;
                    case 2: o = this.generateSquareSequence(1, 6);
                }
                switch (s) {
                    case 0:
                        c = this.generateArithmeticSequence(this.getRandomNum(3, 5), this.getRandomNum(1, 2), 6);
                        break;
                    case 1:
                        c = this.generatePrimeSequence(0, 6);
                        break;
                    case 2: c = this.generateSquareSequence(2, 6);
                }
                c = c.map((function (t) { return Math.max(t, 2); }));
                for (var u = 0; u < 6; u++) {
                    a.push("".concat(o[u], "/").concat(c[u]));
                    var m = this.simplifyFraction(o[u], c[u]);
                    n.push(this.formatFraction(m.num, m.den));
                }
                var h = ["等差数列", "质数列", "平方数列"];
                i = "【分数数列-分离规律】分子和分母分别遵循独立的数列规律。\n分子数列：".concat(o.join(", "), " → ").concat(h[r], "\n分母数列：").concat(c.join(", "), " → ").concat(h[s]);
                break;
            case "recursive":
                for (var g = this.getRandomNum(1, 4), d = this.getRandomNum(g + 1, g + 4), f = 0; f < 6; f++) {
                    if (d <= 0)
                        return this.generateFenshuQuestion();
                    a.push("".concat(g, "/").concat(d));
                    var l = this.simplifyFraction(g, d);
                    n.push(this.formatFraction(l.num, l.den));
                    var N = g + d;
                    if (d = g, (g = N) > 500 || d > 500 || d <= 0)
                        return this.generateFenshuQuestion();
                }
                i = "【分数数列-递推规律】每一项的分子分母由前一项推导得出。\n规则：下一项分子 = 当前分子 + 当前分母，下一项分母 = 当前分子\n示例：".concat(a[0], " → ").concat(a[1], "（分子=").concat(a[0].split("/")[0], "+").concat(a[0].split("/")[1], "=").concat(a[1].split("/")[0], "，分母=").concat(a[0].split("/")[0], "）");
                break;
            case "alternate":
                for (var R = this.generateArithmeticSequence(this.getRandomNum(1, 3), this.getRandomNum(1, 2), 6), p = this.generateArithmeticSequence(this.getRandomNum(3, 5), this.getRandomNum(1, 2), 6), v = 0; v < 6; v++) {
                    var b = v % 2 == 0 ? R[v] : p[v], S = v % 2 == 0 ? p[v] : R[v];
                    if (S <= 0)
                        return this.generateFenshuQuestion();
                    a.push("".concat(b, "/").concat(S));
                    var q = this.simplifyFraction(b, S);
                    n.push(this.formatFraction(q.num, q.den));
                }
                i = "【分数数列-交替规律】分子和分母交替取自两个数列。\n规律一：".concat(R.join(", "), "（等差数列）\n规律二：").concat(p.join(", "), "（等差数列）\n奇数项分子取规律一，偶数项分子取规律二");
        }
    }
    catch (t) {
        return console.error("分数数列生成失败:", t), this.generateJichuQuestion();
    } return this.createFractionQuestion(n, a, i); }, createFractionQuestion: function (t, e, n) { var a, i = t[a = Math.random() < .6 ? t.length - 1 : this.getRandomNum(2, t.length - 2)], o = this.generateFractionOptions(i); return {
        sequence: t.map((function (t, e) { return e === a ? "?" : t; })), questionPosition: a, correctAnswer: i, options: o, formula: n, type: "fenshu", isFraction: !0, originalSequence: e
    }; }, generateJixieQuestion: function () { var t = ["digitSum", "remainder", "internalOp", "mechanicalGroup", "digitProduct", "digitSquareSum"], n = [], a = ""; switch (t[this.getRandomNum(0, t.length - 1)]) {
        case "digitSum":
            var i = this.getRandomNum(10, 18), o = this.data.digitSumCache[i];
            if (o && o.length >= 6)
                n = this.shuffle(e(o)).slice(0, 6);
            else
                for (; n.length < 6;) {
                    var c = this.getRandomNum(100, 999);
                    this.getDigitSum(c) !== i || n.includes(c) || n.push(c);
                }
            a = "【机械划分-数位和】每个数的各位数字相加都等于".concat(i);
            break;
        case "remainder":
            for (var r = 0 === this.getRandomNum(0, 1) ? 3 : 4, s = this.getRandomNum(0, r - 1); n.length < 6;) {
                var u = this.getRandomNum(100, 999);
                u % r !== s || n.includes(u) || n.push(u);
            }
            a = "【机械划分-余数规律】每个数除以".concat(r, "的余数都是").concat(s);
            break;
        case "internalOp":
            for (var m = this.getRandomNum(0, 2), h = ["百位", "十位", "个位"], g = ["+", "-", "*"], d = g[this.getRandomNum(0, 2)], f = 0, l = 100; n.length < 6 && f < 500;) {
                var N = String(l).split("").map(Number);
                if (3 === N.length) {
                    0 === m ? ("+" === d ? (N[1] + N[2]) % 10 : "-" === d ? Math.abs(N[1] - N[2]) % 10 : N[1] * N[2] % 10) === N[0] && 0 !== N[0] && n.push(l) : 1 === m ? ("+" === d ? (N[0] + N[2]) % 10 : "-" === d ? Math.abs(N[0] - N[2]) % 10 : N[0] * N[2] % 10) === N[1] && n.push(l) : ("+" === d ? (N[0] + N[1]) % 10 : "-" === d ? Math.abs(N[0] - N[1]) % 10 : N[0] * N[1] % 10) === N[2] && n.push(l), l++, f++;
                }
                else
                    l++, f++;
            }
            if (n.length < 6)
                return this.generateJixieQuestion();
            var R = n[0], p = String(R).split("").map(Number), v = "";
            v = 0 === m ? "".concat(h[1]).concat(d).concat(h[2], "=").concat(p[1]).concat(d).concat(p[2], "=").concat(p[0]) : 1 === m ? "".concat(h[0]).concat(d).concat(h[2], "=").concat(p[0]).concat(d).concat(p[2], "=").concat(p[1]) : "".concat(h[0]).concat(d).concat(h[1], "=").concat(p[0]).concat(d).concat(p[1], "=").concat(p[2]), a = "【机械划分-数位重组】".concat(h[m], "是其他两位的").concat(["和", "差", "积"][g.indexOf(d)], "的个位数。\n例如：").concat(R, " → ").concat(v);
            break;
        case "mechanicalGroup":
            for (var b = this.getRandomNum(10, 30), S = this.getRandomNum(2, 5), q = this.getRandomNum(10, 50), k = this.getRandomNum(2, 5), Q = 0; Q < 6; Q++) {
                var j = b + Q * S, w = q + Q * k;
                n.push(parseInt("".concat(j).concat(w < 10 ? "0" + w : w)));
            }
            a = "【机械划分-分组】前两位是等差数列(首项".concat(b, "，公差").concat(S, ")，后两位是等差数列(首项").concat(q, "，公差").concat(k, ")");
            break;
        case "digitProduct":
            var y = this.getRandomNum(8, 24), M = this.data.digitProductCache[y];
            if (M && M.length >= 6) {
                n = this.shuffle(e(M)).slice(0, 6);
            }
            else {
                for (var F = 0, x = 100; n.length < 6 && F < 500;) {
                    String(x).split("").map(Number).reduce((function (t, e) { return t * e; }), 1) !== y || n.includes(x) || n.push(x), x++, F++;
                }
                if (n.length < 6)
                    return this.generateJixieQuestion();
            }
            a = "【机械划分-数位乘积】每个数的各位数字相乘都等于".concat(y, "。\n例如：").concat(n[0], " → ").concat(String(n[0]).split("").join("×"), " = ").concat(y);
            break;
        case "digitSquareSum":
            var A = this.getRandomNum(10, 30), C = this.data.digitSquareSumCache[A];
            if (C && C.length >= 6) {
                n = this.shuffle(e(C)).slice(0, 6);
            }
            else {
                for (var V = 0, D = 100; n.length < 6 && V < 500;) {
                    String(D).split("").map(Number).reduce((function (t, e) { return t + e * e; }), 0) !== A || n.includes(D) || n.push(D), D++, V++;
                }
                if (n.length < 6)
                    return this.generateJixieQuestion();
            }
            var P = n[0], T = String(P).split("").map(Number).map((function (t) { return "".concat(t, "²"); })).join("+") + "=".concat(A);
            a = "【机械划分-数位平方和】每个数的各位数字的平方和都等于".concat(A, "。\n例如：").concat(P, " → ").concat(T);
    } return this.createQuestionFromSequence(n, a, "jixie"); }, generateDuochongQuestion: function () { var t = this, e = ["cross", "group", "oddEven"], n = [], a = ""; switch (e[this.getRandomNum(0, e.length - 1)]) {
        case "cross":
            for (var i = this.generateArithmeticSequence(this.getRandomNum(1, 10), this.getRandomNum(2, 5), 4), o = this.generateArithmeticSequence(this.getRandomNum(10, 20), this.getRandomNum(-3, -1), 4), c = 0; c < 4; c++)
                n.push(i[c]), n.push(o[c]);
            var r = i[1] - i[0], s = o[1] - o[0];
            a = "【多重数列-交叉】奇数位置和偶数位置分别形成独立的数列规律。\n奇数位置（第1,3,5,7项）：".concat(i.join(", "), " → 首项").concat(i[0], "，公差").concat(r, "的等差数列\n偶数位置（第2,4,6,8项）：").concat(o.join(", "), " → 首项").concat(o[0], "，公差").concat(s, "的等差数列");
            break;
        case "group":
            var u = 0 === this.getRandomNum(0, 1) ? 2 : 3, m = 3 === u ? 3 : 4;
            if (2 === u) {
                for (var h = this.getRandomNum(0, 2), g = this.generateArithmeticSequence(this.getRandomNum(10, 20), this.getRandomNum(2, 5), m), d = 0; d < m; d++) {
                    var f = void 0, l = void 0;
                    if (0 === h)
                        f = this.getRandomNum(1, g[d] - 1), l = g[d] - f;
                    else if (1 === h)
                        l = (f = g[d] + this.getRandomNum(1, 10)) - g[d];
                    else {
                        var N = this.getFactors(g[d]);
                        if (N.length >= 2)
                            f = N[this.getRandomNum(0, N.length - 1)], l = g[d] / f;
                        else
                            f = g[d], l = 1;
                    }
                    n.push(f, l);
                }
                for (var R = ["和", "差", "积"], p = g[1] - g[0], v = [], b = 0; b < m; b++) {
                    var S = n[2 * b], q = n[2 * b + 1];
                    v.push("(".concat(S, ", ").concat(q, ")→").concat(0 === h ? S + q : 1 === h ? S - q : S * q));
                }
                a = "【多重数列-两两分组】将数列两两分组，每组两数的".concat(R[h], "形成规律。\n分组：").concat(v.join("，"), "\n每组").concat(R[h], "：").concat(g.join(", "), " → 首项").concat(g[0], "，公差").concat(p, "的等差数列");
            }
            else {
                for (var k = this.getRandomNum(1, 3), Q = this.getRandomNum(1, 10), j = this.getRandomNum(2, 5), w = 0; w < m; w++) {
                    for (var y = 0; y < u; y++)
                        n.push(Q + y * k);
                    Q += j;
                }
                for (var M = [], F = [], x = 0; x < m; x++) {
                    var A = n.slice(3 * x, 3 * x + 3);
                    M.push("(".concat(A.join(", "), ")")), F.push(A[0]);
                }
                a = "【多重数列-三三分组】将数列三个一组划分，观察每组内部和组间的规律。\n分组：".concat(M.join("，"), "\n组内规律：每组内是公差为").concat(k, "的等差数列\n组间规律：各组首项").concat(F.join(", "), "，公差为").concat(j);
            }
            break;
        case "oddEven":
            for (var C = this.generatePrimeSequence(0, 4), V = this.generateSquareSequence(1, 4), D = 0; D < 4; D++)
                n.push(C[D]), n.push(V[D]);
            a = "【多重数列-奇偶分离】奇数位置和偶数位置分别是不同类型的数列。\n奇数位置（第1,3,5,7项）：".concat(C.join(", "), " → 质数列（只能被1和自身整除）\n偶数位置（第2,4,6,8项）：").concat(V.join(", "), " → 平方数列（1², 2², 3², 4²...）");
    } return n.some((function (e) { return !t.isValidValue(e); })) ? this.generateDuochongQuestion() : this.createQuestionFromSequence(n, a, "duochong"); }, getFactors: function (t) { for (var e = [], n = 1; n <= Math.sqrt(t); n++)
        t % n == 0 && (e.push(n), n !== t / n && e.push(t / n)); return e.sort((function (t, e) { return t - e; })); }, generateSanjiQuestion: function () { var t = this, e = ["diffDiff", "diffSum"], n = [], a = ""; switch (e[this.getRandomNum(0, e.length - 1)]) {
        case "diffDiff":
            var i, o = this.getRandomNum(0, 2);
            switch (o) {
                case 0:
                    var c = this.getRandomNum(1, 3);
                    i = this.generateArithmeticSequence(this.getRandomNum(1, 5), c, 6);
                    break;
                case 1:
                    i = this.generatePrimeSequence(0, 6);
                    break;
                case 2: i = this.generateSquareSequence(1, 6);
            }
            for (var r = [this.getRandomNum(1, 5)], s = 0; s < i.length; s++) {
                var u = r[s] + i[s];
                if (!this.isValidValue(u))
                    return this.generateSanjiQuestion();
                r.push(u);
            }
            n = [this.getRandomNum(1, 10)];
            for (var m = 0; m < r.length; m++) {
                var h = n[m] + r[m];
                if (!this.isValidValue(h))
                    return this.generateSanjiQuestion();
                n.push(h);
            }
            for (var g = [], d = [], f = 1; f < n.length && f <= 5; f++)
                g.push(n[f] - n[f - 1]);
            for (var l = 1; l < g.length && l <= 4; l++)
                d.push(g[l] - g[l - 1]);
            a = "【三级数列-做差】需要做两次差才能找到规律。\n原数列：".concat(n.slice(0, 6).join(", "), "...\n第一次做差：").concat(g.join(", "), "...\n第二次做差：").concat(d.join(", "), "... → 这是").concat(["等差数列", "质数列", "平方数列"][o], "\n规律：第二次做差后的数列有规律，反推得到原数列");
            break;
        case "diffSum":
            for (var N = this.generateArithmeticSequence(this.getRandomNum(1, 5), this.getRandomNum(1, 3), 7), R = [], p = 0; p < N.length - 1; p++)
                R.push(N[p] + N[p + 1]);
            n = [this.getRandomNum(1, 10)];
            for (var v = 0; v < R.length; v++) {
                var b = R[v] - n[v];
                if (!this.isValidValue(b))
                    return this.generateSanjiQuestion();
                n.push(b);
            }
            for (var S = [], q = [], k = 1; k < n.length && k <= 5; k++)
                S.push(n[k] - n[k - 1]);
            for (var Q = 0; Q < S.length - 1 && Q < 4; Q++)
                q.push(S[Q] + S[Q + 1]);
            a = "【三级数列-做差做和】先做差，再做和找到规律。\n原数列：".concat(n.slice(0, 6).join(", "), "...\n第一次做差：").concat(S.join(", "), "...\n相邻差值相加：").concat(q.join(", "), "... → 形成等差数列");
    } return n.some((function (e) { return !t.isValidValue(e); })) ? this.generateSanjiQuestion() : this.createQuestionFromSequence(n, a, "sanji"); }, generateSantuiQuestion: function () { for (var t = [{
            name: "sum", desc: "a+b+c", fn: function (t, e, n) { return t + e + n; }
        }, {
            name: "sumMinus", desc: "a+b-c", fn: function (t, e, n) { return t + e - n; }
        }, {
            name: "doubleSum", desc: "2a+b-c", fn: function (t, e, n) { return 2 * t + e - n; }
        }, {
            name: "sumDouble", desc: "a+2b-c", fn: function (t, e, n) { return t + 2 * e - n; }
        }, {
            name: "productSum", desc: "a×b+c", fn: function (t, e, n) { return t * e + n; }
        }, {
            name: "productMinus", desc: "a×b-c", fn: function (t, e, n) { return t * e - n; }
        }, {
            name: "squareSum", desc: "a²+b-c", fn: function (t, e, n) { return t * t + e - n; }
        }, {
            name: "average", desc: "(a+b+c)/2", fn: function (t, e, n) { return Math.round((t + e + n) / 2); }
        }], e = t[this.getRandomNum(0, t.length - 1)], n = [this.getRandomNum(1, 5), this.getRandomNum(1, 5), this.getRandomNum(1, 5)], a = 0, i = 3; i < 7; i++) {
        var o = n[i - 3], c = n[i - 2], r = n[i - 1], s = void 0;
        try {
            s = e.fn(o, c, r);
        }
        catch (t) {
            return a < 3 ? (a++, this.generateSantuiQuestion()) : this.generateJichuQuestion();
        }
        if (!Number.isInteger(s) || !this.isValidValue(s))
            return a < 3 ? (a++, this.generateSantuiQuestion()) : this.generateJichuQuestion();
        n.push(s);
    } var u = "例：".concat(n[0], "、").concat(n[1], "、").concat(n[2], "→").concat(n[3]), m = "【三项递推】每一项由前三项(a, b, c)运算得出。规律：d = ".concat(e.desc, "。").concat(u); return this.createQuestionFromSequence(n, m, "santui"); }, generateTuxingQuestion: function () { var t = this, e = ["circle", "triangle", "triangleNoCenter", "grid16", "grid9", "grid4"], n = e[this.getRandomNum(0, e.length - 1)], a = "", i = {
        type: n, items: []
    }, o = [], c = []; switch (n) {
        case "circle":
            for (var r = this.getRandomNum(0, 4), s = 0; s < 4; s++) {
                var u = void 0, m = void 0, h = void 0, g = void 0, d = void 0;
                switch (r) {
                    case 0:
                        d = (u = this.getRandomNum(1, 9)) + (m = this.getRandomNum(1, 9)) + (h = this.getRandomNum(1, 9)) + (g = this.getRandomNum(1, 9));
                        break;
                    case 1:
                        d = (u = this.getRandomNum(2, 6)) * (m = this.getRandomNum(2, 6)) - (h = this.getRandomNum(1, 4)) * (g = this.getRandomNum(1, 4));
                        break;
                    case 2:
                        d = ((u = this.getRandomNum(1, 6)) + (m = this.getRandomNum(1, 6))) * ((h = this.getRandomNum(1, 5)) + (g = this.getRandomNum(1, 5))) / 2;
                        break;
                    case 3:
                        d = (u = this.getRandomNum(2, 8)) * (m = (h = this.getRandomNum(1, 4)) * this.getRandomNum(1, 3)) / h + (g = this.getRandomNum(1, 5));
                        break;
                    case 4: d = ((u = this.getRandomNum(1, 5)) + (m = this.getRandomNum(1, 5))) * (h = this.getRandomNum(2, 4)) - (g = this.getRandomNum(1, 10));
                }
                if (d < 0 || d > 150 || d % 1 != 0 && d % .5 != 0)
                    return this.generateTuxingQuestion();
                i.items.push({
                    top: u, bottom: m, left: h, right: g, center: d
                });
            }
            var f = Math.random() < .6 ? 3 : this.getRandomNum(1, 2);
            c = [f], o = [i.items[f].center];
            a = "【图形数列-圆形】观察每个圆形中四个方向数字与中心数字的关系。\n规律：".concat(["中心 = 上 + 下 + 左 + 右", "中心 = 上×下 - 左×右", "中心 = (上+下) × (左+右) / 2", "中心 = 上×下÷左 + 右", "中心 = (上+下) × 左 - 右"][r]);
            break;
        case "triangle":
            for (var l = this.getRandomNum(0, 4), N = 0; N < 4; N++) {
                var R = void 0, p = void 0, v = void 0, b = void 0;
                switch (l) {
                    case 0:
                        b = (R = this.getRandomNum(1, 12)) + (p = this.getRandomNum(1, 12)) + (v = this.getRandomNum(1, 12));
                        break;
                    case 1:
                        b = (R = this.getRandomNum(2, 7)) * (p = this.getRandomNum(2, 7)) - (v = this.getRandomNum(1, R * p - 1));
                        break;
                    case 2:
                        b = ((R = this.getRandomNum(1, 5)) + (p = this.getRandomNum(1, 5))) * (v = this.getRandomNum(2, 4));
                        break;
                    case 3:
                        v = this.getRandomNum(2, 5), b = (R = this.getRandomNum(2, 8)) * (p = v * this.getRandomNum(1, 4)) / v;
                        break;
                    case 4: ((R = 2 * this.getRandomNum(2, 10)) + (p = this.getRandomNum(1, 8)) + (v = this.getRandomNum(1, 8))) % 2 != 0 && v++, b = (R + p + v) / 2;
                }
                if (b < 0 || b > 100 || b % 1 != 0 && b % .5 != 0)
                    return this.generateTuxingQuestion();
                i.items.push({
                    v1: R, v2: p, v3: v, center: b, hasCenter: !0
                });
            }
            var S = Math.random() < .6 ? 3 : this.getRandomNum(1, 2);
            c = [S], o = [i.items[S].center];
            a = "【图形数列-三角形】观察每个三角形中顶点数字与中心数字的关系。\n规律：".concat(["中心 = 三个顶点之和", "中心 = 顶点1 × 顶点2 - 顶点3", "中心 = (顶点1 + 顶点2) × 顶点3", "中心 = 顶点1 × 顶点2 / 顶点3", "中心 = (三个顶点之和) / 2"][l]);
            break;
        case "triangleNoCenter":
            for (var q = this.getRandomNum(0, 3), k = 0; k < 4; k++) {
                var Q = void 0, j = void 0, w = void 0;
                switch (q) {
                    case 0:
                        w = (Q = this.getRandomNum(1, 15) + 2 * k) + (j = this.getRandomNum(1, 15) + k);
                        break;
                    case 1:
                        w = (Q = this.getRandomNum(2, 6)) * (j = this.getRandomNum(2, 6)) - (k + 1);
                        break;
                    case 2:
                        w = (Q = this.getRandomNum(3, 8)) * Q - (j = this.getRandomNum(1, Q * Q - 1));
                        break;
                    case 3:
                        var y = 20 + 5 * k;
                        w = y - (Q = this.getRandomNum(3, 10)) - (j = this.getRandomNum(3, y - Q - 3));
                }
                if (w < 0 || w > 100)
                    return this.generateTuxingQuestion();
                i.items.push({
                    v1: Q, v2: j, v3: w, hasCenter: !1
                });
            }
            var M = Math.random() < .6 ? 3 : this.getRandomNum(1, 2);
            c = [M], o = [i.items[M].v3];
            a = "【图形数列-三角形】观察每个三角形中三个顶点数字之间的关系。\n规律：".concat(["底边右 = 顶点 + 底边左", "底边右 = 顶点 × 底边左 - 递增数", "底边右 = 顶点² - 底边左", "三个顶点之和 = 递增常数"][q]);
            break;
        case "grid16":
            var F = this.getRandomNum(0, 3), x = [], A = [], C = [];
            switch (F) {
                case 0:
                    for (var V = this.getRandomNum(30, 50), D = 0; D < 4; D++) {
                        for (var P = [], T = 0, I = 0; I < 3; I++) {
                            var O = this.getRandomNum(1, 15);
                            P.push(O), T += O;
                        }
                        P.push(V - T), x.push(P);
                    }
                    for (var J = this.getRandomNum(1, 2), _ = function () { var e = t.getRandomNum(0, 3); A.some((function (t) { return t.r === e && 3 === t.c; })) || (A.push({
                        r: e, c: 3
                    }), C.push(x[e][3])); }, B = 0; B < J; B++)
                        _();
                    a = "【十六宫格】观察每行数字之间的关系。\n规律：每行四个数字之和 = ".concat(V);
                    break;
                case 1:
                    for (var z = this.getRandomNum(25, 45), E = 0; E < 4; E++)
                        x.push([]);
                    for (var U = 0; U < 4; U++) {
                        for (var G = 0, H = 0; H < 3; H++) {
                            var L = this.getRandomNum(1, 15);
                            x[H][U] = L, G += L;
                        }
                        x[3][U] = z - G;
                    }
                    for (var Y = this.getRandomNum(1, 2), X = function () { var e = t.getRandomNum(0, 3); A.some((function (t) { return 3 === t.r && t.c === e; })) || (A.push({
                        r: 3, c: e
                    }), C.push(x[3][e])); }, Z = 0; Z < Y; Z++)
                        X();
                    a = "【十六宫格】观察每列数字之间的关系。\n规律：每列四个数字之和 = ".concat(z);
                    break;
                case 2:
                    for (var K = this.getRandomNum(2, 5), W = 0; W < 4; W++) {
                        for (var $ = [], tt = 0; tt < 4; tt++)
                            W === tt ? $.push(K + W) : W + tt === 3 ? $.push(2 * K - W) : $.push(this.getRandomNum(1, 12));
                        x.push($);
                    }
                    var et = [{
                            r: 0, c: 0
                        }, {
                            r: 1, c: 1
                        }, {
                            r: 2, c: 2
                        }, {
                            r: 3, c: 3
                        }][this.getRandomNum(2, 3)];
                    A.push(et), C.push(x[et.r][et.c]), a = "【十六宫格】观察对角线数字的规律。\n规律：主对角线数字为等差数列（公差为1）";
                    break;
                case 3:
                    for (var nt = this.getRandomNum(20, 35), at = 0; at < 4; at++) {
                        for (var it = [], ot = 0; ot < 4; ot++)
                            it.push(this.getRandomNum(1, 12));
                        x.push(it);
                    }
                    for (var ct = 0; ct < 2; ct++)
                        for (var rt = 0; rt < 2; rt++) {
                            var st = 2 * ct, ut = 2 * rt, mt = x[st][ut] + x[st][ut + 1] + x[st + 1][ut];
                            x[st + 1][ut + 1] = nt - mt;
                        }
                    var ht = 2 * this.getRandomNum(0, 1) + 1, gt = 2 * this.getRandomNum(0, 1) + 1;
                    A.push({
                        r: ht, c: gt
                    }), C.push(x[ht][gt]), a = "【十六宫格】观察2×2子块数字的规律。\n规律：每个2×2子块的四个数字之和 = ".concat(nt);
            }
            if (x.some((function (t) { return t.some((function (t) { return t < -50 || t > 99 || isNaN(t); })); })))
                return this.generateTuxingQuestion();
            i.items = [{
                    grid: x, size: 4
                }], c = A, o = C;
            break;
        case "grid9":
            var dt = [], ft = {
                r: 0, c: 0
            }, lt = 0;
            switch (this.getRandomNum(0, 4)) {
                case 0:
                    for (var Nt = this.getRandomNum(15, 30), Rt = 0; Rt < 3; Rt++) {
                        var pt = this.getRandomNum(1, 10), vt = this.getRandomNum(1, Math.min(10, Nt - pt - 1)), bt = Nt - pt - vt;
                        dt.push([pt, vt, bt]);
                    }
                    lt = dt[(ft = {
                        r: this.getRandomNum(0, 2), c: 2
                    }).r][ft.c], a = "【九宫格】观察每行数字之间的关系。\n规律：每行三个数字之和 = ".concat(Nt);
                    break;
                case 1:
                    for (var St = this.getRandomNum(15, 30), qt = 0; qt < 3; qt++)
                        dt.push([0, 0, 0]);
                    for (var kt = 0; kt < 3; kt++) {
                        var Qt = this.getRandomNum(1, 10), jt = this.getRandomNum(1, Math.min(10, St - Qt - 1));
                        dt[0][kt] = Qt, dt[1][kt] = jt, dt[2][kt] = St - Qt - jt;
                    }
                    lt = dt[(ft = {
                        r: 2, c: this.getRandomNum(0, 2)
                    }).r][ft.c], a = "【九宫格】观察每列数字之间的关系。\n规律：每列三个数字之和 = ".concat(St);
                    break;
                case 2:
                    var wt = this.getRandomNum(2, 10), yt = this.getRandomNum(2, 10), Mt = this.getRandomNum(2, 10), Ft = this.getRandomNum(2, 10), xt = (wt + yt + Mt + Ft) / 2;
                    dt = [[wt, this.getRandomNum(1, 9), yt], [this.getRandomNum(1, 9), xt, this.getRandomNum(1, 9)], [Mt, this.getRandomNum(1, 9), Ft]], ft = {
                        r: 1, c: 1
                    }, lt = xt, a = "【九宫格】观察中心数字与四角数字的关系。\n规律：中心 = (四个角数字之和) / 2 = (".concat(wt, "+").concat(yt, "+").concat(Mt, "+").concat(Ft, ")/2");
                    break;
                case 3:
                    for (var At = [12, 18, 24, 30, 36][this.getRandomNum(0, 4)], Ct = this.getFactors(At), Vt = 0; Vt < 3; Vt++) {
                        var Dt = Ct[this.getRandomNum(0, Ct.length - 1)], Pt = At / Dt, Tt = this.getFactors(Pt), It = Tt[this.getRandomNum(0, Tt.length - 1)], Ot = Pt / It;
                        dt.push([Dt, It, Ot]);
                    }
                    lt = dt[(ft = {
                        r: this.getRandomNum(0, 2), c: this.getRandomNum(0, 2)
                    }).r][ft.c], a = "【九宫格】观察每行数字之间的关系。\n规律：每行三个数字之积 = ".concat(At);
                    break;
                case 4:
                    var Jt = this.getRandomNum(15, 25), _t = this.getRandomNum(2, 8), Bt = this.getRandomNum(2, Math.min(8, Jt - _t - 2)), zt = Jt - _t - Bt, Et = this.getRandomNum(2, 8), Ut = Jt - zt - Et;
                    lt = (dt = [[_t, this.getRandomNum(1, 9), Et], [this.getRandomNum(1, 9), zt, this.getRandomNum(1, 9)], [Ut, this.getRandomNum(1, 9), Bt]])[(ft = [{
                            r: 0, c: 0
                        }, {
                            r: 1, c: 1
                        }, {
                            r: 2, c: 2
                        }][this.getRandomNum(0, 2)]).r][ft.c], a = "【九宫格】观察对角线数字的关系。\n规律：主对角线三个数字之和 = 副对角线三个数字之和 = ".concat(Jt);
            }
            if (dt.some((function (t) { return t.some((function (t) { return t < -50 || t > 80 || t % 1 != 0 && t % .5 != 0; })); })))
                return this.generateTuxingQuestion();
            i.items = [{
                    grid: dt, size: 3
                }], c = [ft], o = [lt];
            break;
        case "grid4":
            for (var Gt = this.getRandomNum(0, 3), Ht = 0; Ht < 4; Ht++) {
                var Lt = void 0, Yt = void 0, Xt = void 0, Zt = void 0;
                switch (Gt) {
                    case 0:
                        Zt = (Lt = this.getRandomNum(1, 10)) + (Yt = this.getRandomNum(1, 10)) + (Xt = this.getRandomNum(1, 10));
                        break;
                    case 1:
                        var Kt = this.getRandomNum(12, 40), Wt = this.getFactors(Kt);
                        Zt = Kt / (Lt = Wt[this.getRandomNum(0, Wt.length - 1)]), Xt = Kt / (Yt = Wt[this.getRandomNum(0, Wt.length - 1)]);
                        break;
                    case 2:
                        Zt = (Lt = this.getRandomNum(2, 8)) * (Yt = this.getRandomNum(2, 8)) - (Xt = this.getRandomNum(1, Lt * Yt - 1));
                        break;
                    case 3: Zt = ((Lt = this.getRandomNum(2, 8)) + (Yt = this.getRandomNum(2, 8))) * (Xt = 2 * this.getRandomNum(1, 4)) / 2;
                }
                if (Zt < -50 || Zt > 100 || Zt % 1 != 0 && Zt % .5 != 0)
                    return this.generateTuxingQuestion();
                i.items.push({
                    grid: [[Lt, Yt], [Xt, Zt]], size: 2
                });
            }
            var $t = Math.random() < .6 ? 3 : this.getRandomNum(1, 2);
            c = [$t], o = [i.items[$t].grid[1][1]];
            a = "【图形数列-四宫格】观察每个四宫格中四个数字的关系。\n规律：".concat(["右下 = 左上 + 右上 + 左下", "左上×右下 = 右上×左下（对角乘积相等）", "右下 = 左上×右上 - 左下", "右下 = (左上+右上) × 左下 / 2"][Gt]);
    } var te = o[0], ee = function (t) { return t; }, ne = this.generateOptions(te, o); return {
        sequence: [], questionPosition: 0, correctAnswer: te, correctAnswers: o.map(ee), options: ne, formula: a, type: "tuxing", isFraction: !1, graphicData: i, questionPositions: c
    }; }, generateZhouqiQuestion: function () { for (var t = this.getRandomNum(2, 4), e = [], n = 0; n < t; n++)
        e.push(this.getRandomNum(0, 9)); for (var a = [], i = 0; i < 8; i++)
        a.push(e[i % t]); var o = "【周期数列】数字按".concat(t, "为周期重复出现。\n周期规律：").concat(e.join(" → "), " → ").concat(e[0], " → ...\n完整数列：").concat(a.join(", ")); return this.createQuestionFromSequence(a, o, "zhouqi"); }, createQuestionFromSequence: function (t, e, n) { var a, i = t[a = Math.random() < .7 ? t.length - 1 : this.getRandomNum(2, t.length - 2)], o = this.generateOptions(i, t); return {
        sequence: t.map((function (t, e) { return e === a ? "?" : String(t); })), questionPosition: a, correctAnswer: i, options: o, formula: e, type: n, isFraction: !1
    }; }, generateOptions: function (t, e) { for (var n = new Set([t]); n.size < 4;) {
        var a = void 0;
        switch (this.getRandomNum(0, 4)) {
            case 0:
                a = t + this.getRandomNum(-3, 3);
                break;
            case 1:
                a = t + this.getRandomNum(-10, 10);
                break;
            case 2:
                if (e && e.length >= 2)
                    a = t + (e[1] - e[0]) * this.getRandomNum(-1, 1);
                else
                    a = t + this.getRandomNum(-5, 5);
                break;
            case 3:
                a = Math.round(t * (1 + .1 * this.getRandomNum(-2, 2)));
                break;
            case 4:
                var i = String(Math.abs(t));
                if (i.length >= 2) {
                    var o = this.getRandomNum(0, i.length - 1), c = i.split("");
                    c[o] = String((parseInt(c[o]) + this.getRandomNum(1, 3)) % 10), a = parseInt(c.join("")) * (t < 0 ? -1 : 1);
                }
                else
                    a = t + this.getRandomNum(-5, 5);
        }
        a !== t && this.isValidValue(a) && Number.isInteger(a) && n.add(a);
    } return this.shuffle(Array.from(n)); }, generateFractionOptions: function (e) { var n, a, i = new Set([e]); if (e.includes("/")) {
        var o = e.split("/").map(Number), c = t(o, 2);
        n = c[0], a = c[1];
    }
    else
        n = parseInt(e), a = 1; for (; i.size < 4;) {
        var r = n, s = a;
        switch (this.getRandomNum(0, 2)) {
            case 0:
                r = n + this.getRandomNum(-2, 2);
                break;
            case 1:
                s = a + this.getRandomNum(-2, 2);
                break;
            case 2: r = n + this.getRandomNum(-1, 1), s = a + this.getRandomNum(-1, 1);
        }
        if (s > 0 && r > 0) {
            var u = this.simplifyFraction(r, s), m = this.formatFraction(u.num, u.den);
            m !== e && i.add(m);
        }
    } return this.shuffle(Array.from(i)); }, generateQuestion: function () { var t, e = this.data.enabledTypes, n = e[this.getRandomNum(0, e.length - 1)]; switch (n) {
        case "jichu":
            t = this.generateJichuQuestion();
            break;
        case "duoji":
            t = this.generateDuojiQuestion();
            break;
        case "mi":
            t = this.generateMiQuestion();
            break;
        case "ditui":
            t = this.generateDituiQuestion();
            break;
        case "yinshu":
            t = this.generateYinshuQuestion();
            break;
        case "fenshu":
            t = this.generateFenshuQuestion();
            break;
        case "jixie":
            t = this.generateJixieQuestion();
            break;
        case "duochong":
            t = this.generateDuochongQuestion();
            break;
        case "tuxing":
            t = this.generateTuxingQuestion();
            break;
        case "zhouqi":
            t = this.generateZhouqiQuestion();
            break;
        default: t = this.generateJichuQuestion();
    } this.setData({
        sequence: t.sequence, questionPosition: t.questionPosition, correctAnswer: t.correctAnswer, options: t.options, formula: t.formula, currentType: this.data.typeNames[n], isFractionMode: t.isFraction || !1, graphicData: t.graphicData || null, questionIndex: t.questionIndex || -1, questionPositions: t.questionPositions || [], selectedOption: -1, hasSubmitted: !1, showHint: !1
    }); }, selectOption: function (t) { if (!this.data.hasSubmitted) {
        var e = t.currentTarget.dataset.index;
        this.setData({
            selectedOption: e
        });
    } }, submitAnswer: function () { if (-1 !== this.data.selectedOption) {
        if (!this.data.hasSubmitted) {
            var t = this.data.options[this.data.selectedOption] === this.data.correctAnswer || String(this.data.options[this.data.selectedOption]) === String(this.data.correctAnswer), e = this.data.totalCount + 1, n = this.data.correctCount + (t ? 1 : 0), a = Math.round(100 * n / e);
            this.setData({
                hasSubmitted: !0, totalCount: e, correctCount: n, accuracyRate: " " + a + "%"
            }), this.saveStats(), wx.showToast({
                title: t ? "回答正确！" : "回答错误", icon: t ? "success" : "error", duration: 1500
            });
        }
    }
    else
        wx.showToast({
            title: "请先选择答案", icon: "none"
        }); }, toggleHint: function () { this.setData({
        showHint: !this.data.showHint
    }); }, nextQuestion: function () { this.generateQuestion(); }, resetStats: function () { this.setData({
        totalCount: 0, correctCount: 0, accuracyRate: ""
    }); try {
        wx.removeStorageSync("shutui_stats");
    }
    catch (t) {
        console.error("清除统计数据失败:", t);
    } wx.showToast({
        title: "统计已重置", icon: "success"
    }); }, onUnload: function () { this.saveStats(); }
});
