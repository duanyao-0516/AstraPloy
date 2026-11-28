"use strict";
require("../../../../@babel/runtime/helpers/Arrayincludes");
var e, n = require("../../../../@babel/runtime/helpers/slicedToArray"), t = require("../../../../@babel/runtime/helpers/toConsumableArray"), r = (e = require("@rojer/katex-mini")) && e.__esModule ? e : {
    default: e
};
Page({
    data: {
        shuliechang: 6, questionPosition: 0, sequence: [], originalSequence: [], options: [], correctAnswer: "", originalCorrectAnswer: "", showFormulaFlag: !1, nodes: [], sequenceLatex: [], optionsLatex: [], selectedOption: -1, hasSubmitted: !1, xianshianniu: 1, correctAnswerDisplay: "", originalSequenceDisplay: "", formula: ""
    }, onLoad: function () { this.generateQuestion(); }, formatFraction: function (e, n) { return e = Number(e), 1 === (n = Number(n)) ? e.toString() : "".concat(e, "/").concat(n); }, formatFractionLatex: function (e, n) { return e = Number(e), 1 === (n = Number(n)) ? e.toString() : "\\frac{".concat(e, "}{").concat(n, "}"); }, generateQuestion: function () { var e = this, a = Math.random() < .5 ? 6 : Math.floor(3 * Math.random()) + 2, o = this.generateSequenceAndNextNumberHelper(this.data.shuliechang), i = o.sequence, c = o.originalSequence || o.sequence, u = i[a - 1], s = c[a - 1], m = this.generateOptions(u); if ([].concat(t(i), t(m)).filter((function (e) { return !e.includes("/"); })).length >= 4)
        return console.log("包含选项在内整数太多，重新生成题目"), this.generateQuestion(); var h = i.map((function (t, r) { if (r === a - 1)
        return "（ ）"; if (t.includes("/")) {
        var o = t.split("/").map(Number), i = n(o, 2), c = i[0], u = i[1];
        return e.formatFractionLatex(c, u);
    } return t; })), l = m.map((function (t) { if (t.includes("/")) {
        var a = t.split("/").map(Number), o = n(a, 2), i = o[0], c = o[1];
        return (0, r.default)(e.formatFractionLatex(i, c), {
            throwError: !0, displayMode: !1
        });
    } return (0, r.default)(t, {
        throwError: !0, displayMode: !1
    }); })), f = h.join(", "); this.setData({
        sequence: i, originalSequence: c, questionPosition: a, options: m, correctAnswer: u, originalCorrectAnswer: s, sequenceLatex: h, optionsLatex: l, selectedOption: -1, showFormulaFlag: !1, formula: o.formula, nodes: (0, r.default)(f, {
            throwError: !0, displayMode: !0
        })
    }); }, generateOptions: function (e) { var t, r, a = [e]; if (e.includes("/")) {
        var o = e.split("/").map(Number), i = n(o, 2);
        t = i[0], r = i[1];
    }
    else
        t = Number(e), r = 1; for (; a.length < 4;) {
        var c = void 0, u = void 0;
        switch (Math.floor(3 * Math.random())) {
            case 0:
                c = t + (Math.random() < .5 ? 1 : -1) * (Math.floor(2 * Math.random()) + 1), u = r;
                break;
            case 1:
                c = t, u = r + (Math.random() < .5 ? 1 : -1) * (Math.floor(2 * Math.random()) + 1);
                break;
            case 2: c = t + (Math.random() < .5 ? 1 : -1) * (Math.floor(2 * Math.random()) + 1), u = r + (Math.random() < .5 ? 1 : -1) * (Math.floor(2 * Math.random()) + 1);
        }
        if (u > 0 && c > 0) {
            var s = this.simplifyFraction(c, u), m = this.formatFraction(s.numerator, s.denominator);
            a.includes(m) || a.push(m);
        }
    } return a.sort((function () { return Math.random() - .5; })); }, onOptionSelect: function (e) { if (!this.data.hasSubmitted) {
        var n = e.currentTarget.dataset.index;
        this.setData({
            selectedOption: n, xianshianniu: !0
        });
    } }, submitAnswer: function () { var e = this; if (!this.data.hasSubmitted && -1 !== this.data.selectedOption) {
        var n = this.data.options[this.data.selectedOption] === this.data.correctAnswer, t = "";
        Array.isArray(this.data.originalSequence) && (t = this.data.originalSequence.map((function (n, t) { return t === e.data.questionPosition - 1 ? "（?）" : n; })).join(", ")), this.setData({
            hasSubmitted: !0, xianshianniu: !0, correctAnswerDisplay: this.data.originalCorrectAnswer || this.data.correctAnswer, originalSequenceDisplay: t, showFormulaFlag: !1
        }), wx.showToast({
            title: n ? "回答正确！" : "回答错误", icon: n ? "success" : "error", duration: 1500
        });
    } }, showHint: function () { this.setData({
        showFormulaFlag: !0
    }); }, nextQuestion: function () { this.generateQuestion(), this.setData({
        showFormulaFlag: !1, hasSubmitted: !1, selectedOption: -1, correctAnswerDisplay: "", originalSequenceDisplay: ""
    }); }, generateSequenceAndNextNumber: function () { var e = this.generateSequenceAndNextNumberHelper(this.data.shuliechang), t = e.sequence.slice(0, this.data.shuliechang - 1), a = e.sequence[this.data.shuliechang - 1], o = t.map((function (e) { var t = e.split("/"), r = n(t, 2), a = r[0], o = r[1]; return "\\frac{".concat(a, "}{").concat(o, "}"); })), i = a.split("/"), c = n(i, 2), u = c[0], s = c[1], m = "\\frac{".concat(u, "}{").concat(s, "}"); this.setData({
        sequence: t, nextNumber: a, formula: e.formula, sequenceLatex: o, nextNumberLatex: m, nodes: (0, r.default)(o.join(", "), {
            throwError: !0, displayMode: !0
        })
    }); }, generateSequenceAndNextNumberHelper: function (e) { var n, t = ["separatePattern", "commonDenominator", "alternatePattern", "recursivePattern", "operationPattern"]; switch (t[Math.floor(Math.random() * t.length)]) {
        case "separatePattern":
            n = this.generateSeparatePatternSequence(e);
            break;
        case "commonDenominator":
            n = this.generateCommonDenominatorSequence(e);
            break;
        case "alternatePattern":
            n = this.generateAlternatePatternSequence(e);
            break;
        case "recursivePattern":
            n = this.generateRecursivePatternSequence(e);
            break;
        case "operationPattern": n = {
            sequence: this.generateOperationPatternSequence(e), formula: "分数间做商", type: "operationPattern"
        };
    } return n; }, generateSeparatePatternSequence: function (e) { var n, t = this, r = {
        arithmetic: {
            name: "等差数列", generate: function (e, n) { var r = t.GetRandomNum(1, 3); return Array.from({
                length: n
            }, (function (n, t) { return e + t * r; })); }
        }, geometric: {
            name: "等比数列", generate: function (e, n) { var r = t.GetRandomNum(2, 3); return Array.from({
                length: n
            }, (function (n, t) { return e * Math.pow(r, t); })); }
        }, prime: {
            name: "质数列", generate: function (e, n) { var r = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47], a = t.GetRandomNum(0, r.length - n); return r.slice(a, a + n); }
        }, composite: {
            name: "合数列", generate: function (e, n) { var r = [4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 24, 25], a = t.GetRandomNum(0, r.length - n); return r.slice(a, a + n); }
        }, fibonacci: {
            name: "斐波那契数列", generate: function (e, n) { var r = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89], a = t.GetRandomNum(0, r.length - n); return r.slice(a, a + n); }
        }, square: {
            name: "平方数列", generate: function (e, n) { var t, r = ""; switch (Math.floor(4 * Math.random())) {
                case 0:
                    var a = Math.floor(5 * Math.random()) + 1;
                    t = Array(n).fill(a * (Math.random() < .5 ? 1 : -1)), r = "".concat(a > 0 ? "+" : "-").concat(Math.abs(a));
                    break;
                case 1:
                    t = Array.from({
                        length: n
                    }, (function (e, n) { return n % 2 == 0 ? 1 : -1; })), r = "±1交替";
                    break;
                case 2:
                    t = Array.from({
                        length: n
                    }, (function (e, n) { return -2 + n; })), r = "等差调整";
                    break;
                case 3: t = Array.from({
                    length: n
                }, (function (e, n) { return n + 1; })), r = "递增调整";
            } return {
                sequence: Array.from({
                    length: n
                }, (function (n, r) { return (e + r) * (e + r) + t[r]; })), adjustName: r
            }; }
        }, doubleArithmetic: {
            name: "二级等差数列", generate: function (e, n) { for (var r = t.GetRandomNum(1, 2), a = Array.from({
                length: n
            }, (function (e, n) { return r + n; })), o = [e], i = 1; i < n; i++)
                o.push(o[i - 1] + a[i - 1]); return {
                sequence: o, description: "做差后形成等差数列(首项".concat(r, "，公差1)")
            }; }
        }, doubleGeometic: {
            name: "二级等差数列", generate: function (e, n) { for (var r = t.GetRandomNum(1, 1), a = Array.from({
                length: n
            }, (function (e, n) { return r + n; })), o = [e], i = 1; i < n; i++)
                o.push(o[i - 1] * a[i - 1]); return {
                sequence: o, description: "做商后形成等差数列(首项".concat(r, "，公差1)")
            }; }
        }, doublePrime: {
            name: "二级质数列", generate: function (e, n) { for (var t = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47], r = Math.floor(5 * Math.random()), a = [e], o = 1; o < n; o++)
                a.push(a[o - 1] + t[r + o - 1]); return {
                sequence: a, description: "做差后形成质数列)"
            }; }
        }, doubleComposite: {
            name: "二级合数列", generate: function (e, n) { for (var t = [4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 24, 25], r = Math.floor(5 * Math.random()), a = [e], o = 1; o < n; o++)
                a.push(a[o - 1] + t[r + o - 1]); return {
                sequence: a, description: "做差后形成合数列)"
            }; }
        }, recursive: {
            name: "递推数列", generate: function (e, n) { for (var r = [e], a = t.GetRandomNum(2, 3), o = 2 == a ? t.GetRandomNum(1, 3) : 1 == t.GetRandomNum(1, 2) ? -1 : 1, i = 1; i < n; i++)
                r.push(r[i - 1] * a + o); return {
                sequence: r, description: "形成递推数列)"
            }; }
        }
    }, a = Object.keys(r), o = a[Math.floor(Math.random() * a.length)]; do {
        n = a[Math.floor(Math.random() * a.length)];
    } while (n === o); for (var i = this.GetRandomNum(1, 5), c = this.GetRandomNum(2, 6), u = r[o].generate(i, e), s = r[n].generate(c, e), m = u.sequence || u, h = s.sequence || s, l = u.description || "", f = s.description || "", d = [], p = [], g = 0; g < e; g++) {
        p.push("".concat(m[g], "/").concat(h[g]));
        var q = this.simplifyFraction(m[g], h[g]);
        d.push(this.formatFraction(q.numerator, q.denominator));
    } var v = "分子是".concat(r[o].name); return l && (v += "(".concat(l, ")")), v += "，分母是".concat(r[n].name), f && (v += "(".concat(f, ")")), {
        sequence: d, originalSequence: p, formula: v, type: "".concat(o, "_").concat(n)
    }; }, generateCommonDenominatorSequence: function (e) { for (var n = this, t = [12, 24, 48, 60, 84, 96, 120], r = t[Math.floor(Math.random() * t.length)], a = [{
            name: "等差数列", generate: function (e, t) { var r = 2 * n.GetRandomNum(-1, 3), a = n.GetRandomNum(1, 3); return {
                sequence: Array.from({
                    length: t
                }, (function (e, n) { return r + n * a; })), description: "首项".concat(r, "，公差").concat(a)
            }; }
        }, {
            name: "二级等差数列", generate: function (e, t) { for (var r = n.GetRandomNum(1, 2), a = Array.from({
                length: t
            }, (function (e, n) { return r + n; })), o = [e], i = 1; i < t; i++)
                o.push(o[i - 1] + a[i - 1]); return {
                sequence: o, description: "做差后形成等差数列(首项".concat(r, "，公差1)")
            }; }
        }, {
            name: "二级质数列", generate: function (e, n) { for (var t = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47], r = Math.floor(5 * Math.random()), a = [e], o = 1; o < n; o++)
                a.push(a[o - 1] + t[r + o - 1]); return {
                sequence: a, description: "做差后形成质数列)"
            }; }
        }, {
            name: "二级合数列", generate: function (e, n) { for (var t = [4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 24, 25], r = Math.floor(5 * Math.random()), a = [e], o = 1; o < n; o++)
                a.push(a[o - 1] + t[r + o - 1]); return {
                sequence: a, description: "做差后形成合数列)"
            }; }
        }, {
            name: "合数列", generate: function (e, t) { var r = [4, 6, 8, 9, 10, 12, 14, 15, 16, 18], a = n.GetRandomNum(0, r.length - t); return {
                sequence: r.slice(a, a + t), description: "合数列"
            }; }
        }, {
            name: "质数列变形", generate: function (e, t) { var r = [3, 4, 6, 8, 12, 14, 18, 20, 24, 30], a = n.GetRandomNum(0, r.length - t); return {
                sequence: r.slice(a, a + t), description: "质数列+1"
            }; }
        }], o = a[Math.floor(Math.random() * a.length)], i = o.generate(this.GetRandomNum(2, 5), e), c = i.sequence, u = [], s = [], m = [], h = function (e) { for (var n = [], t = 1; t <= e; t++)
        e % t == 0 && n.push(t); return n; }(r), l = 0; l < e; l++) {
        var f = h[Math.floor(Math.random() * h.length)], d = r / f, p = c[l] / d;
        if (Number.isInteger(p)) {
            s.push("".concat(p, "/").concat(f)), m.push("".concat(c[l], "/").concat(r));
            var g = this.simplifyFraction(p, f);
            u.push(this.formatFraction(g.numerator, g.denominator));
        }
        else
            l--;
    } var q = "通分后分子是".concat(o.name, "(").concat(i.description, ")，通分后的分母是").concat(r, "，通分后的完整数列是：").concat(m.join(", ")); return {
        sequence: u, originalSequence: s, commonSequence: m, formula: q, type: "commonDenominator"
    }; }, generateAlternatePatternSequence: function (e) { var n, t = this, r = {
        arithmetic: {
            name: "等差数列", generate: function (e, n) { var r = t.GetRandomNum(1, 3); return {
                sequence: Array.from({
                    length: n
                }, (function (n, t) { return e + t * r; })), description: "首项".concat(e, "，公差").concat(r)
            }; }
        }, geometric: {
            name: "等比数列", generate: function (e, n) { var r = t.GetRandomNum(2, 3); return {
                sequence: Array.from({
                    length: n
                }, (function (n, t) { return e * Math.pow(r, t); })), description: "首项".concat(e, "，公比").concat(r)
            }; }
        }, prime: {
            name: "质数列", generate: function (e, n) { var r = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47], a = t.GetRandomNum(0, r.length - n), o = r.slice(a, a + n); return {
                sequence: o, description: "从".concat(o[0], "开始的质数列")
            }; }
        }, composite: {
            name: "合数列", generate: function (e, n) { var r = [4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 24, 25], a = t.GetRandomNum(0, r.length - n), o = r.slice(a, a + n); return {
                sequence: o, description: "从".concat(o[0], "开始的合数列")
            }; }
        }, doubleArithmetic: {
            name: "二级等差数列", generate: function (e, n) { for (var r = t.GetRandomNum(1, 2), a = Array.from({
                length: n
            }, (function (e, n) { return r + n; })), o = [e], i = 1; i < n; i++)
                o.push(o[i - 1] + a[i - 1]); return {
                sequence: o, description: "做差后形成等差数列(首项".concat(r, "，公差1)")
            }; }
        }, doublePrime: {
            name: "二级质数列", generate: function (e, n) { for (var t = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47], r = Math.floor(5 * Math.random()), a = [e], o = 1; o < n; o++)
                a.push(a[o - 1] + t[r + o - 1]); return {
                sequence: a, description: "做差后形成质数列"
            }; }
        }, doubleComposite: {
            name: "二级合数列", generate: function (e, n) { for (var t = [4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 24, 25], r = Math.floor(5 * Math.random()), a = [e], o = 1; o < n; o++)
                a.push(a[o - 1] + t[r + o - 1]); return {
                sequence: a, description: "做差后形成合数列"
            }; }
        }, recursive: {
            name: "递推数列", generate: function (e, n) { for (var r = [e], a = t.GetRandomNum(2, 3), o = 2 == a ? t.GetRandomNum(1, 3) : 1 == t.GetRandomNum(1, 2) ? -1 : 1, i = 1; i < n; i++)
                r.push(r[i - 1] * a + o); return {
                sequence: r, description: "每项是前一项乘".concat(a).concat(o >= 0 ? "加" : "减").concat(Math.abs(o))
            }; }
        }
    }, a = Object.keys(r), o = a[Math.floor(Math.random() * a.length)]; do {
        n = a[Math.floor(Math.random() * a.length)];
    } while (n === o); var i = this.GetRandomNum(2, 5), c = this.GetRandomNum(2, 5), u = r[o].generate(i, e), s = r[n].generate(c, e); if (!u.sequence || !s.sequence || u.sequence.length < e || s.sequence.length < e)
        return this.generateAlternatePatternSequence(e); for (var m = u.sequence, h = s.sequence, l = [], f = [], d = 0; d < e; d++) {
        var p, g;
        if (p = d % 2 == 0 ? m[d] : h[d], g = d % 2 == 0 ? h[d] : m[d], "number" != typeof p || "number" != typeof g || 0 === g || isNaN(p) || isNaN(g))
            return this.generateAlternatePatternSequence(e);
        f.push("".concat(p, "/").concat(g));
        var q = this.simplifyFraction(p, g);
        l.push(this.formatFraction(q.numerator, q.denominator));
    } var v = "分数数列的交错规律：\n" + "规律一：第1项分子、第2项分母、第3项分子、第4项分母...连续构成".concat(r[o].name, "(").concat(u.description, ")；\n") + "规律二：第1项分母、第2项分子、第3项分母、第4项分子...连续构成".concat(r[n].name, "(").concat(s.description, ")。\n") + "原始数列：".concat(f.join(", "), "\n") + "提示：\n" + "1. 将分子写成一列：".concat(f.map((function (e) { return e.split("/")[0]; })).join(", "), "\n") + "2. 将分母写成一列：".concat(f.map((function (e) { return e.split("/")[1]; })).join(", "), "\n") + "3. 观察其中交错出现的规律。"; return {
        sequence: l, originalSequence: f, formula: v, type: "alternatePattern"
    }; }, generateRecursivePatternSequence: function (e) { var n = this, t = {
        numPlusDen: {
            name: "分母分子递推", generate: function (e, t) { for (var r = e, a = n.GetRandomNum(2, 6), o = [], i = [], c = 0; c < t; c++) {
                i.push("".concat(r, "/").concat(a));
                var u = n.simplifyFraction(r, a);
                o.push(n.formatFraction(u.numerator, u.denominator));
                var s = r;
                r = r + a, a = s;
            } return {
                sequence: o, originalSequence: i, description: "每项分子是上一项分子加分母，分母是上一项分子"
            }; }
        }, numMinusDen: {
            name: "分母分子递推", generate: function (e, t) { for (var r = e + n.GetRandomNum(3, 9), a = n.GetRandomNum(2, 5), o = [], i = [], c = 0; c < t; c++) {
                i.push("".concat(r, "/").concat(a));
                var u = n.simplifyFraction(r, a);
                o.push(n.formatFraction(u.numerator, u.denominator));
                var s = r;
                r = Math.abs(r - a), a = s;
            } return {
                sequence: o, originalSequence: i, description: "每项分子是上一项分子减分母的绝对值，分母是上一项分子"
            }; }
        }, reciprocalPattern: {
            name: "分母分子递推", generate: function (e, t) { var r, a = n.GetRandomNum(1, 7); r = n.GetRandomNum(3, 9); for (var o = [], i = [], c = 0; c < t; c++) {
                i.push("".concat(a, "/").concat(r));
                var u = n.simplifyFraction(a, r);
                o.push(n.formatFraction(u.numerator, u.denominator));
                var s = a;
                a = r + a, r = s;
            } return {
                sequence: o, originalSequence: i, description: "每一项先求倒数，然后整体加1得到下一项"
            }; }
        }, newPatternOne: {
            name: "分母分子递推", generate: function (e, t) { for (var r = e, a = n.GetRandomNum(2, 6), o = [], i = [], c = 0; c < t; c++) {
                i.push("".concat(r, "/").concat(a));
                var u = n.simplifyFraction(r, a);
                o.push(n.formatFraction(u.numerator, u.denominator));
                var s = r + a;
                r = r + 2 * a, a = s;
            } return {
                sequence: o, originalSequence: i, description: "下一项的分子=前一项的分子+(分母*2)，分母=前一项的分子+分母"
            }; }
        }, newPatternTwo: {
            name: "分母分子递推", generate: function (e, t) { for (var r = e, a = n.GetRandomNum(2, 6), o = [], i = [], c = 0; c < t; c++) {
                i.push("".concat(r, "/").concat(a));
                var u = n.simplifyFraction(r, a);
                o.push(n.formatFraction(u.numerator, u.denominator));
                var s = r + 2 * a;
                r = r + a, a = s;
            } return {
                sequence: o, originalSequence: i, description: "下一项的分母=分子+(分母*2)，分子=前一项的分子+分母"
            }; }
        }
    }, r = Object.keys(t), a = r[Math.floor(Math.random() * r.length)], o = t[a], i = "reciprocalPattern" === a ? 1 : this.GetRandomNum(2, 5), c = o.generate(i, e), u = "".concat(o.name, "，").concat(c.description, "，首项为").concat(c.originalSequence[0]); return {
        sequence: c.sequence, originalSequence: c.originalSequence, formula: u, type: "recursivePattern"
    }; }, generateOperationPatternSequence: function (e) { for (var n = [], t = this.GetRandomNum(3, 5), r = this.GetRandomNum(2, 7), a = this.GetRandomNum(1, 3), o = 0; o < e; o++) {
        var i = this.simplifyFraction(t, r);
        n.push(this.formatFraction(i.numerator, i.denominator)), t *= a, r *= a + 1, a++;
        var c = this.simplifyFraction(t, r);
        t = c.numerator, r = c.denominator;
    } return n; }, getGCD: function (e, n) { return 0 === n ? e : this.getGCD(n, e % n); }, simplifyFraction: function (e, n) { var t = this.getGCD(e, n); return {
        numerator: e / t, denominator: n / t
    }; }, GetRandomNum: function (e, n) { var t = n - e, r = Math.random(); return e + Math.round(r * t); }
});
