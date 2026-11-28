"use strict";
var t = require("../../../../@babel/runtime/helpers/createForOfIteratorHelper");
require("../../../../@babel/runtime/helpers/Arrayincludes");
var e = require("../../../../@babel/runtime/helpers/slicedToArray"), a = require("../../../../@babel/runtime/helpers/toConsumableArray");
Page({
    data: {
        shuliechang: 6, inputValue: "", sequence: [], nextNumber: "", options: [], selectedOption: null, showAnswer: !1, formula: "", showFormulaFlag: !1, isReversedKeyboard: !1, isPenMode: !1, currentFeature: ""
    }, onLoad: function () { try {
        var t = wx.getStorageSync("isReversedKeyboard") || !1, e = wx.getStorageSync("isPenMode") || !1;
        this.setData({
            isReversedKeyboard: t, isPenMode: e
        }), this.generateSequence(), console.log("页面加载完成，初始数据：", this.data);
    }
    catch (t) {
        console.error("页面初始化错误：", t);
    } }, generateSequence: function () { try {
        var t = this.generateSequenceHelper(this.data.shuliechang), e = t.sequence.slice(0, this.data.shuliechang - 1), a = t.sequence[this.data.shuliechang - 1], r = this.generateOptions(a, t.type, t.subtype, t.extraInfo);
        this.setData({
            sequence: e, nextNumber: a, formula: t.formula, currentFeature: t.type, options: r, selectedOption: null, showAnswer: !1, showFormulaFlag: !1
        });
    }
    catch (t) {
        console.error("生成数列失败：", t), this.generateFallbackSequence();
    } }, generateSequenceHelper: function (t) { for (var e, a = [{
            type: "digitSum", weight: 1
        }, {
            type: "remainder", weight: .5
        }, {
            type: "internalOperation", weight: 1
        }, {
            type: "mechanicalGroup", weight: 1
        }], r = a.reduce((function (t, e) { return t + e.weight; }), 0), n = Math.random() * r, o = 0, s = 0, i = a; s < i.length; s++) {
        var h = i[s];
        if (n <= (o += h.weight)) {
            e = h.type;
            break;
        }
    } switch (e) {
        case "digitSum": return this.generateDigitSumSequence(t);
        case "remainder": return this.generateRemainderSequence(t);
        case "internalOperation": return this.generateInternalOperationSequence(t);
        case "mechanicalGroup": return this.generateMechanicalGroupSequence(t);
        default: throw new Error("未知的题型");
    } }, generateDigitSumSequence: function (t) { var e = [], a = ""; if (Math.random() < .5) {
        for (var r = this.GetRandomNum(8, 20); e.length < t;) {
            var n = this.generateNumberWithTargetSum(r);
            this.isValidNumber(n) && !e.includes(n) && e.push(n);
        }
        a = "数列中每个数的数位和都等于".concat(r);
    }
    else {
        var o, s, i = [-2, -1, 1, 2, 3], h = i[Math.floor(Math.random() * i.length)];
        3 === h ? (o = this.GetRandomNum(6, 15), s = 52) : -2 === h ? (o = this.GetRandomNum(15, 20), s = 20) : -1 === h ? (o = this.GetRandomNum(12, 17), s = 20) : 1 === h ? (o = this.GetRandomNum(8, 18), s = 30) : (o = this.GetRandomNum(8, 18), s = 48);
        var u = o + h * (t - 1);
        if (u < 4 || u > s)
            throw new Error("数位和超出合理范围");
        for (var m = 0; m < t; m++) {
            var d = o + h * m;
            if (d < 4 || d > s)
                throw new Error("数位和超出合理范围");
        }
        for (var c = 0; c < t; c++) {
            for (var l = o + h * c, p = !1, f = 0; !p && f < 50;) {
                var v = this.generateNumberWithTargetSum(l);
                this.isValidNumber(v) && !e.includes(v) && (e.push(v), p = !0), f++;
            }
            if (!p)
                throw new Error("无法生成符合条件的数字");
        }
        a = "数列中每个数的数位和形成等差数列，公差为".concat(h);
    } return {
        sequence: e, formula: a, type: "数位和"
    }; }, generateRemainderSequence: function (t) { var e = ["fixed3", "cycle3", "nine", "fixed4", "eight"], a = e[Math.floor(Math.random() * e.length)], r = [], n = ""; switch (a) {
        case "fixed3":
            for (var o = Math.floor(3 * Math.random()); r.length < t;) {
                var s = this.generateNumberWithRemainder(3, o);
                r.includes(s) || r.push(s);
            }
            n = "数列中的每个数除以3都余".concat(o);
            break;
        case "cycle3":
            for (var i = [0, 1, 2], h = 0; h < t; h++) {
                for (var u = i[h % 3], m = this.generateNumberWithRemainder(3, u); r.includes(m);)
                    m = this.generateNumberWithRemainder(3, u);
                r.push(m);
            }
            n = "数列中的数除以3的余数循环出现：0、1、2";
            break;
        case "nine":
            for (; r.length < t;) {
                var d = 9 * this.GetRandomNum(11, 111);
                r.includes(d) || r.push(d);
            }
            n = "数列中的每个数都能被9整除";
            break;
        case "fixed4":
            for (var c = Math.floor(4 * Math.random()); r.length < t;) {
                var l = this.generateNumberWithRemainder(4, c);
                r.includes(l) || r.push(l);
            }
            n = "数列中的每个数除以4都余".concat(c);
            break;
        case "eight":
            for (; r.length < t;) {
                var p = 8 * this.GetRandomNum(11, 111);
                r.includes(p) || r.push(p);
            }
            n = "数列中的每个数都能被8整除";
    } return {
        sequence: r, formula: n, type: "余数", subtype: a
    }; }, generateInternalOperationSequence: function (t) { var e = ["digitSum3", "product3", "sumEqual4", "productAdjust4", "power3", "adjustSequence4"], a = e[Math.floor(Math.random() * e.length)], r = [], n = ""; switch (a) {
        case "digitSum3":
            for (var o = ["百", "十", "个"][Math.floor(3 * Math.random())], s = [0, 0, 0, 0, 0, -1, -1, 1, 1, -2], i = s[Math.floor(Math.random() * s.length)]; r.length < t;) {
                var h = void 0;
                if ("百" === o) {
                    var u = this.GetRandomNum(0, 9), m = this.GetRandomNum(0, 9), d = (u + m + i + 10) % 10;
                    if (0 === d)
                        continue;
                    h = 100 * d + 10 * u + m;
                }
                else if ("十" === o) {
                    var c = this.GetRandomNum(1, 9), l = this.GetRandomNum(0, 9);
                    h = 100 * c + 10 * ((c + l + i + 10) % 10) + l;
                }
                else {
                    var p = this.GetRandomNum(1, 9), f = this.GetRandomNum(0, 9);
                    h = 100 * p + 10 * f + (p + f + i + 10) % 10;
                }
                r.includes(h) || r.push(h);
            }
            n = 0 === i ? "".concat(o, "位数是其他两位数之和（超过10取个位）") : "".concat(o, "位数是其他两位数之和加上").concat(i, "（超过10取个位）");
            break;
        case "product3":
            for (var v = Math.random() < .5; r.length < t;) {
                var g = void 0;
                if (v) {
                    var N = this.GetRandomNum(1, 9), R = this.GetRandomNum(0, 9);
                    g = 100 * N + 10 * R + N * R % 10;
                }
                else {
                    var G = this.GetRandomNum(1, 9), M = this.GetRandomNum(0, 9);
                    g = 100 * G + 10 * (G * M % 10) + M;
                }
                r.includes(g) || r.push(g);
            }
            n = v ? "个位数是前两位数之积的个位数" : "十位数是其他两位数之积的个位数";
            break;
        case "sumEqual4":
            for (var b = [{
                    pos: ["个", "十", "百", "千"], pairs: [[0, 1], [2, 3]]
                }, {
                    pos: ["个", "千", "百", "十"], pairs: [[0, 1], [2, 3]]
                }, {
                    pos: ["个", "百", "十", "千"], pairs: [[0, 1], [2, 3]]
                }], w = b[Math.floor(Math.random() * b.length)]; r.length < t;) {
                var S = Array(4).fill(0);
                S[w.pairs[0][0]] = this.GetRandomNum(0, 9), S[w.pairs[0][1]] = this.GetRandomNum(0, 9);
                for (var q = S[w.pairs[0][0]] + S[w.pairs[0][1]], y = 0; y < 50 && (S[w.pairs[1][0]] = this.GetRandomNum(0, 9), S[w.pairs[1][1]] = q - S[w.pairs[1][0]], !(S[w.pairs[1][1]] >= 0 && S[w.pairs[1][1]] <= 9));)
                    y++;
                if (y < 50 && 0 !== S[3]) {
                    var k = S.reduce((function (t, e, a) { return t + e * Math.pow(10, 3 - a); }), 0);
                    r.includes(k) || r.push(k);
                }
            }
            n = "".concat(w.pos[w.pairs[0][0]], "位+").concat(w.pos[w.pairs[0][1]], "位=").concat(w.pos[w.pairs[1][0]], "位+").concat(w.pos[w.pairs[1][1]], "位");
            break;
        case "productAdjust4":
            for (var I = Math.floor(3 * Math.random()), A = Math.random() < .3; r.length < t;) {
                var j = this.GetRandomNum(1, 9), x = this.GetRandomNum(1, 9), F = 1e3 * j + 100 * x + j * x + I;
                r.includes(F) || r.push(F);
            }
            A ? (n = "前两位和后两位用小数点隔开，后两位是前两位之积（不足补0）加上".concat(I), r = r.map((function (t) { var e = String(t).padStart(4, "0"); return parseFloat(e.slice(0, 2) + "." + e.slice(2)); }))) : n = "后两位是前两位之积（不足补0）加上".concat(I);
            break;
        case "power3":
            for (var O = -1, D = 0; r.length < t;) {
                var W = this.GetRandomNum(2, 9), T = 2 === W ? 5 : 3, _ = void 0;
                do {
                    (_ = this.GetRandomNum(0, T)) === O ? D++ : D = 0;
                } while (D >= 2);
                O = _;
                var E = 100 * W + 10 * _ + Math.pow(W, _) % 10;
                r.includes(E) || r.push(E);
            }
            n = "个位是百位的十位次幂的个位数";
            break;
        case "adjustSequence4":
            for (var P = Math.random() < .3, C = this.GetRandomNum(15, 25), H = this.GetRandomNum(-2, 3); r.length < t;)
                if (P) {
                    var V = this.GetRandomNum(0, 9), K = this.GetRandomNum(0, 9), L = 10 * V + K + (C + r.length * H);
                    if (L >= 10 && L < 100) {
                        var Q = 1e3 * Math.floor(L / 10) + 100 * (L % 10) + 10 * V + K;
                        r.includes(Q) || r.push(Q);
                    }
                }
                else {
                    var z = this.GetRandomNum(1, 9), B = this.GetRandomNum(0, 9), J = 10 * z + B + (C + r.length * H);
                    if (J >= 0 && J < 100) {
                        var U = 1e3 * z + 100 * B + 10 * Math.floor(J / 10) + J % 10;
                        r.includes(U) || r.push(U);
                    }
                }
            return {
                sequence: r, formula: n = P ? "前两位是后两位加上调整数，调整数从".concat(C, "开始，每次增加").concat(H) : "后两位是前两位加上调整数，调整数从".concat(C, "开始，每次增加").concat(H), type: "内部运算", subtype: a, extraInfo: {
                    startAdjust: C, adjustStep: H, sequenceLength: r.length, isReverse: P
                }
            };
    } return {
        sequence: r, formula: n, type: "内部运算", subtype: a
    }; }, generateNumberWithTargetSum: function (t) { var e = Math.random(), a = [], r = t; switch (e < .1 ? 1 : e < .25 ? 2 : e < .85 ? 3 : 4) {
        case 1: return t <= 9 ? t : this.generateNumberWithTargetSum(t);
        case 2:
            if (!(t <= 17))
                return this.generateNumberWithTargetSum(t);
            if (a[0] = this.GetRandomNum(1, Math.min(9, r - 1)), r -= a[0], a[1] = r, a[1] <= 0 || a[1] > 9)
                return this.generateNumberWithTargetSum(t);
            break;
        case 3:
            if (a[0] = this.GetRandomNum(1, Math.min(9, r - 2)), r -= a[0], a[1] = this.GetRandomNum(0, Math.min(9, r - 1)), r -= a[1], a[2] = r, a[2] <= 0 || a[2] > 9)
                return this.generateNumberWithTargetSum(t);
            break;
        case 4: if (a[0] = this.GetRandomNum(1, Math.min(9, r - 3)), r -= a[0], a[1] = this.GetRandomNum(0, Math.min(9, r - 2)), r -= a[1], a[2] = this.GetRandomNum(0, Math.min(9, r - 1)), r -= a[2], a[3] = r, a[3] <= 0 || a[3] > 9)
            return this.generateNumberWithTargetSum(t);
    } return parseInt(a.join("")); }, generateNumberWithRemainder: function (t, e) { var a, r, n, o = Math.random(); o < .1 ? (r = 10, n = 99) : o < .2 ? (r = 1e3, n = 9999) : (r = 100, n = 999); do {
        a = this.GetRandomNum(r, n);
    } while (a % t !== e); return a; }, isValidNumber: function (t) { return !(t <= 0) && !String(t).endsWith("0"); }, generateOptions: function (r, n, o, s) { var i = this, h = [r], u = new Set([r]); if ("内部运算" === n) {
        String(r).length;
        switch (o) {
            case "adjustSequence4":
                var m = String(r), d = s.startAdjust, c = s.adjustStep, l = s.isReverse, p = new Set([r]), f = [r], v = d + (Math.random() < .5 ? 1 : -1);
                if (l) {
                    var g = parseInt(m.slice(2, 3)), N = parseInt(m.slice(3)), R = 10 * g + N + v;
                    if (R >= 10 && R < 100) {
                        var G = 1e3 * Math.floor(R / 10) + 100 * (R % 10) + 10 * g + N;
                        p.has(G) || (f.push(G), p.add(G));
                    }
                }
                else {
                    var M = parseInt(m[0]), b = parseInt(m[1]), w = 10 * M + b + v;
                    if (w >= 0 && w < 100) {
                        var S = 1e3 * M + 100 * b + 10 * Math.floor(w / 10) + w % 10;
                        p.has(S) || (f.push(S), p.add(S));
                    }
                }
                var q = d + (c + (Math.random() < .5 ? 1 : -1));
                if (l) {
                    var y = parseInt(m.slice(2, 3)), k = parseInt(m.slice(3)), I = 10 * y + k + q;
                    if (I >= 10 && I < 100) {
                        var A = 1e3 * Math.floor(I / 10) + 100 * (I % 10) + 10 * y + k;
                        p.has(A) || (f.push(A), p.add(A));
                    }
                }
                else {
                    var j = parseInt(m[0]), x = parseInt(m[1]), F = 10 * j + x + q;
                    if (F >= 0 && F < 100) {
                        var O = 1e3 * j + 100 * x + 10 * Math.floor(F / 10) + F % 10;
                        p.has(O) || (f.push(O), p.add(O));
                    }
                }
                for (; f.length < 4;) {
                    var D = 1e3 * (Math.floor(9 * Math.random()) + 1) + 100 * Math.floor(10 * Math.random()) + 10 * Math.floor(10 * Math.random()) + Math.floor(10 * Math.random());
                    p.has(D) || (f.push(D), p.add(D));
                }
                return f.sort((function () { return Math.random() - .5; }));
            case "digitSum3":
                var W = String(r).split("").map(Number), T = W[0] === (W[1] + W[2]) % 10 ? 0 : W[1] === (W[0] + W[2]) % 10 ? 1 : 2, _ = a(W);
                if (_[T] = (_[T] + 1) % 10, 0 !== _[0]) {
                    var E = parseInt(_.join(""));
                    u.has(E) || (h.push(E), u.add(E));
                }
                var P = a(W), C = [0, 1, 2].filter((function (t) { return t !== T; }));
                if (P[C[0]] = (P[C[0]] + 1) % 10, 0 !== P[0]) {
                    var H = parseInt(P.join(""));
                    u.has(H) || (h.push(H), u.add(H));
                }
                for (; h.length < 4;) {
                    var V = this.GetRandomNum(1, 9), K = this.GetRandomNum(0, 9), L = this.GetRandomNum(0, 9);
                    if (V !== (K + L) % 10 && K !== (V + L) % 10 && L !== (V + K) % 10) {
                        var Q = 100 * V + 10 * K + L;
                        u.has(Q) || (h.push(Q), u.add(Q));
                    }
                }
                break;
            case "product3":
                var z = String(r).split("").map(Number), B = z[2] === z[0] * z[1] % 10, J = a(z);
                B ? J[2] = (z[0] + z[1]) % 10 : J[1] = (z[0] + z[2]) % 10;
                var U = parseInt(J.join(""));
                u.has(U) || (h.push(U), u.add(U));
                var X = a(z);
                B ? X[2] = (z[0] * z[1] + 1) % 10 : X[1] = (z[0] * z[2] + 1) % 10;
                var Y = parseInt(X.join(""));
                for (u.has(Y) || (h.push(Y), u.add(Y)); h.length < 4;) {
                    var Z = this.GetRandomNum(1, 9), $ = this.GetRandomNum(0, 9), tt = this.GetRandomNum(0, 9);
                    if (tt !== Z * $ % 10 && $ !== Z * tt % 10) {
                        var et = 100 * Z + 10 * $ + tt;
                        u.has(et) || (h.push(et), u.add(et));
                    }
                }
                break;
            case "sumEqual4":
                var at = String(r).split("").map(Number), rt = a(at);
                rt[3] = (rt[3] + 1) % 10;
                var nt = parseInt(rt.join(""));
                u.has(nt) || (h.push(nt), u.add(nt));
                var ot = a(at), st = [ot[2], ot[1]];
                ot[1] = st[0], ot[2] = st[1];
                var it = parseInt(ot.join(""));
                for (u.has(it) || (h.push(it), u.add(it)); h.length < 4;) {
                    var ht = this.GetRandomNum(1e3, 9999);
                    u.has(ht) || "0" === String(ht)[0] || (h.push(ht), u.add(ht));
                }
                break;
            case "productAdjust4":
                var ut = String(r).split("").map(Number), mt = 10 * ut[0] + ut[1], dt = 10 * ut[2] + ut[3];
                if (s) {
                    var ct = s.startAdjust, lt = s.adjustStep, pt = s.sequenceLength, ft = s.isReverse;
                    if (ft) {
                        var vt = dt + ct + lt * (pt - 1) + 1;
                        if (vt >= 10 && vt < 100) {
                            var gt = 1e3 * Math.floor(vt / 10) + 100 * (vt % 10) + 10 * ut[2] + ut[3];
                            u.has(gt) || (h.push(gt), u.add(gt));
                        }
                    }
                    else {
                        var Nt = mt + ct + lt * (pt - 1) + 1;
                        if (Nt >= 0 && Nt < 100) {
                            var Rt = Math.floor(Nt / 10), Gt = Nt % 10, Mt = 1e3 * ut[0] + 100 * ut[1] + 10 * Rt + Gt;
                            u.has(Mt) || (h.push(Mt), u.add(Mt));
                        }
                    }
                    if (ft) {
                        var bt = dt + ct + (lt + 1) * (pt - 1);
                        if (bt >= 10 && bt < 100) {
                            var wt = 1e3 * Math.floor(bt / 10) + 100 * (bt % 10) + 10 * ut[2] + ut[3];
                            u.has(wt) || (h.push(wt), u.add(wt));
                        }
                    }
                    else {
                        var St = mt + ct + (lt + 1) * (pt - 1);
                        if (St >= 0 && St < 100) {
                            var qt = Math.floor(St / 10), yt = St % 10, kt = 1e3 * ut[0] + 100 * ut[1] + 10 * qt + yt;
                            u.has(kt) || (h.push(kt), u.add(kt));
                        }
                    }
                }
                for (; h.length < 4;) {
                    var It = 1e3 * this.GetRandomNum(1, 9) + 100 * this.GetRandomNum(0, 9) + 10 * this.GetRandomNum(0, 9) + this.GetRandomNum(0, 9);
                    u.has(It) || (h.push(It), u.add(It));
                }
                break;
            case "power3": for (var At = String(r).split("").map(Number), jt = e(At, 2), xt = jt[0], Ft = jt[1]; h.length < 4;) {
                var Ot = void 0, Dt = void 0;
                do {
                    Ot = this.GetRandomNum(2, 9), Dt = this.GetRandomNum(0, 3);
                } while (Ot === xt && Dt === Ft);
                var Wt = Math.pow(Ot, Dt) % 10, Tt = void 0;
                do {
                    Tt = this.GetRandomNum(0, 9);
                } while (Tt === Wt);
                var _t = 100 * Ot + 10 * Dt + Tt;
                u.has(_t) || (h.push(_t), u.add(_t));
            }
        }
    }
    else if ("数位和" === n) {
        for (var Et = this.getDigitSum(r), Pt = String(r).length, Ct = 0; Ct < 50 && h.length < 2;) {
            var Ht = Et + (Math.random() < .5 ? 1 : -1);
            if (Ht > 0) {
                var Vt = void 0;
                if (Pt <= 2)
                    Vt = this.GetRandomNum(Math.max(1, r - 10), r + 10);
                else {
                    var Kt = Math.pow(10, Pt - 1), Lt = Math.pow(10, Pt) - 1;
                    Vt = this.GetRandomNum(Kt, Lt);
                }
                u.has(Vt) || this.getDigitSum(Vt) !== Ht || (h.push(Vt), u.add(Vt));
            }
            Ct++;
        }
        for (Ct = 0; Ct < 50 && h.length < 3;) {
            var Qt = Et + (Math.random() < .5 ? 3 : -3);
            if (Qt > 0) {
                var zt = Math.pow(10, Pt - 1), Bt = Math.pow(10, Pt) - 1, Jt = this.GetRandomNum(zt, Bt);
                u.has(Jt) || this.getDigitSum(Jt) !== Qt || (h.push(Jt), u.add(Jt));
            }
            Ct++;
        }
        for (Ct = 0; Ct < 50 && h.length < 4;) {
            var Ut = Pt + (Math.random() < .5 ? 1 : -1);
            if (Ut >= 1) {
                var Xt = Math.pow(10, Ut - 1), Yt = Math.pow(10, Ut) - 1, Zt = this.GetRandomNum(Xt, Yt);
                if (!u.has(Zt) && this.getDigitSum(Zt) !== Et) {
                    var $t = String(Zt), te = String(r);
                    ($t.includes(te.slice(0, 2)) || te.includes($t.slice(0, 2))) && (h.push(Zt), u.add(Zt));
                }
            }
            Ct++;
        }
        for (; h.length < 4;) {
            var ee = this.GetRandomNum(1, 9999);
            u.has(ee) || this.getDigitSum(ee) === Et || (h.push(ee), u.add(ee));
        }
    }
    else if ("余数" === n)
        if ("nine" === o) {
            var ae, re;
            do {
                ae = this.GetRandomNum(100, 999);
            } while (ae % 3 == 0);
            h.push(ae), u.add(ae);
            do {
                re = this.GetRandomNum(100, 999);
            } while (re % 9 == 0 || re % 3 != 0);
            for (h.push(re), u.add(re); h.length < 4;) {
                var ne = r + (Math.random() < .5 ? 1 : -1);
                u.has(ne) || ne % 3 == 0 || (h.push(ne), u.add(ne));
            }
        }
        else if ("fixed3" === o) {
            var oe = r % 3;
            for ([0, 1, 2].filter((function (t) { return t !== oe; })).forEach((function (t) { var e; do {
                e = i.GetRandomNum(100, 999);
            } while (e % 3 !== t || u.has(e)); h.push(e), u.add(e); })); h.length < 4;) {
                var se = r + (Math.random() < .5 ? 1 : -1);
                u.has(se) || se % 3 === oe || (h.push(se), u.add(se));
            }
        }
        else if ("eight" === o) {
            var ie;
            do {
                ie = this.GetRandomNum(44, 996);
            } while (ie % 8 == 0 || ie % 4 != 0);
            h.push(ie), u.add(ie);
            var he = r + (Math.random() < .5 ? 1 : -1);
            for (u.has(he) || he % 4 == 0 || (h.push(he), u.add(he)); h.length < 4;) {
                var ue = 100 * Math.floor(r / 100) + this.GetRandomNum(1, 99);
                u.has(ue) || ue % 4 == 0 || (h.push(ue), u.add(ue));
            }
        }
        else if ("fixed4" === o) {
            var me, de = r % 4, ce = [0, 1, 2, 3].filter((function (t) { return t !== de; })), le = t(ce);
            try {
                for (le.s(); !(me = le.n()).done;) {
                    var pe = me.value, fe = void 0;
                    do {
                        fe = this.GetRandomNum(100, 999);
                    } while (fe % 4 !== pe || u.has(fe));
                    h.push(fe), u.add(fe);
                }
            }
            catch (t) {
                le.e(t);
            }
            finally {
                le.f();
            }
        }
        else {
            var ve, ge = r % 3, Ne = [0, 1, 2].filter((function (t) { return t !== ge; })), Re = t(Ne);
            try {
                for (Re.s(); !(ve = Re.n()).done;) {
                    var Ge = ve.value, Me = void 0;
                    do {
                        Me = this.GetRandomNum(100, 999);
                    } while (Me % 3 !== Ge || u.has(Me));
                    h.push(Me), u.add(Me);
                }
            }
            catch (t) {
                Re.e(t);
            }
            finally {
                Re.f();
            }
            for (; h.length < 4;) {
                var be = this.GetRandomNum(100, 999);
                u.has(be) || be % 3 !== ge || be === r || (h.push(be), u.add(be));
            }
        }
    else if ("机械分组" === n) {
        String(r);
        var we = [Math.floor(r / 100), r % 100], Se = we[0], qe = we[1], ye = Se + (Math.random() < .5 ? 1 : -1);
        if (ye > 0) {
            var ke = 100 * ye + qe;
            u.has(ke) || (h.push(ke), u.add(ke));
        }
        var Ie = 100 * Se + (qe + (Math.random() < .5 ? 1 : -1) + 100) % 100;
        for (u.has(Ie) || (h.push(Ie), u.add(Ie)); h.length < 4;) {
            var Ae = 100 * this.GetRandomNum(1, 99) + this.GetRandomNum(0, 99);
            u.has(Ae) || (h.push(Ae), u.add(Ae));
        }
    } return h.sort((function () { return Math.random() - .5; })); }, generateFallbackSequence: function () { this.setData({
        sequence: [123, 234, 345, 456, 567], nextNumber: 678, formula: "这是一个简单的数列", currentFeature: "数列", options: this.generateSimpleOptions(678), selectedOption: null, showAnswer: !1, showFormulaFlag: !1
    }); }, generateSimpleOptions: function (t) { return [t, t + 1, t - 1, t + 2].sort((function () { return Math.random() - .5; })); }, getDigitSum: function (t) { return String(t).split("").reduce((function (t, e) { return t + parseInt(e); }), 0); }, GetRandomNum: function (t, e) { var a = e - t, r = Math.random(); return t + Math.round(r * a); }, checkAnswer: function () { if (null !== this.data.selectedOption) {
        var t = this.data.options[this.data.selectedOption] === this.data.nextNumber;
        wx.showToast({
            title: t ? "答对了！" : "答错了", icon: t ? "success" : "error", duration: 2e3
        }), this.setData({
            showAnswer: !0, showFormulaFlag: !0
        });
    }
    else
        wx.showToast({
            title: "请选择一个答案", icon: "none"
        }); }, showHint: function () { this.setData({
        showFormulaFlag: !0
    }); }, nextQuestion: function () { this.generateSequence(); }, selectOption: function (t) { this.setData({
        selectedOption: t.currentTarget.dataset.index
    }); }, generateMechanicalGroupSequence: function (t) { for (var e, a = this, r = [{
            type: "frontArithGeo_backArithGeo", weight: 1
        }, {
            type: "frontPrime_backComposite", weight: 1
        }, {
            type: "frontSecondPrimeComposite_backFib", weight: 1
        }, {
            type: "frontSquare_backAdjust", weight: 1.5
        }, {
            type: "frontSecond_backSquare", weight: 1.5
        }, {
            type: "crossGroup", weight: 1
        }], n = r.reduce((function (t, e) { return t + e.weight; }), 0), o = Math.random() * n, s = 0, i = 0, h = r; i < h.length; i++) {
        var u = h[i];
        if (o <= (s += u.weight)) {
            e = u.type;
            break;
        }
    } var m = [], d = "", c = function (t, e) { for (var a = [], r = Math.ceil(Math.sqrt(t)); a.length < e;)
        a.push(r * r), r++; return a; }, l = function (t, e, a, r) { for (var n = [t], o = e, s = 1; s < r; s++)
        n.push(n[s - 1] + o), o += a; return n; }, p = function (t) { if (t < 2)
        return !1; for (var e = 2; e <= Math.sqrt(t); e++)
        if (t % e == 0)
            return !1; return !0; }; switch (e) {
        case "frontArithGeo_backArithGeo":
            for (var f = Math.random() < .7, v = !!f && Math.random() < .5, g = v ? this.GetRandomNum(2, 4) : this.GetRandomNum(28, 50), N = this.GetRandomNum(-2, 5), R = this.GetRandomNum(2, 3), G = !v && f ? this.GetRandomNum(2, 4) : this.GetRandomNum(1, 50), M = this.GetRandomNum(-5, 5), b = this.GetRandomNum(2, 4), w = 0; w < t; w++) {
                var S = v ? g * Math.pow(R, w) : g + w * N, q = !v && f ? G * Math.pow(b, w) : G + w * M;
                m.push(parseInt("".concat(S).concat(q)));
            }
            d = "前半部分是".concat(v ? "首项为".concat(g, "、公比为").concat(R, "的等比数列") : "首项为".concat(g, "、公差为").concat(N, "的等差数列"), "，后半部分是").concat(!v && f ? "首项为".concat(G, "、公比为").concat(b, "的等比数列") : "首项为".concat(G, "、公差为").concat(M, "的等差数列"));
            break;
        case "frontPrime_backComposite":
            for (var y = Math.random() < .5, k = this.GetRandomNum(0, 3), I = function (t, e) { for (var a = [], r = t; a.length < e;)
                p(r) && a.push(r), r++; return a; }(2, t), A = function (t, e) { for (var a = [], r = t; a.length < e;)
                !p(r) && r > 1 && a.push(r), r++; return a; }(4, t), j = 0; j < t; j++) {
                var x = y ? I[j] + k : A[j], F = y ? A[j] : I[j] + k;
                m.push(parseInt("".concat(x).concat(F)));
            }
            d = y ? "前半部分是质数列加上".concat(k, "，后半部分是合数列") : "前半部分是合数列，后半部分是质数列加上".concat(k);
            break;
        case "frontSecondPrimeComposite_backFib":
            var O, D = Math.random() < .5, W = this.GetRandomNum(2, 3);
            2 === W ? O = this.GetRandomNum(2, 8) : 3 === W && (O = this.GetRandomNum(9, 20));
            for (var T = function (t, e, a) { for (var r = [], n = t; r.length < e;)
                (a ? a(n) : !a(n) && n > 1) && r.push(n), n++; return r; }(O, t, p), _ = [this.GetRandomNum(2, 20)], E = 0; E < t - 1; E++)
                _.push(_[E] + T[E]);
            for (var P = function (t) { for (var e = a.GetRandomNum(3, 13), r = [e, a.GetRandomNum(e + 2, e + 8)]; r.length < t;)
                r.push(r[r.length - 1] + r[r.length - 2]); return r; }(t), C = Math.random() < .5, H = 0; H < t; H++) {
                var V = C ? _[H] : P[H], K = C ? P[H] : _[H];
                m.push(parseInt("".concat(V).concat(K)));
            }
            d = C ? "前半部分做差后是".concat(D ? "合数列" : "质数列", "，后半部分是斐波那契数列") : "前半部分是斐波那契数列，后半部分做差后是".concat(D ? "合数列" : "质数列");
            break;
        case "frontSquare_backAdjust":
            for (var L = this.GetRandomNum(2, 5), Q = this.GetRandomNum(1, 3), z = this.GetRandomNum(-2, 2), B = this.GetRandomNum(1, 20), J = this.GetRandomNum(2, 5), U = 0; U < t; U++) {
                var X = Math.pow(L + U, 2) + (Q + U * z), Y = B + U * J;
                m.push(parseInt("".concat(X).concat(Y)));
            }
            d = "前半部分是从".concat(L, "开始的平方数列加上首项为").concat(Q, "、公差为").concat(z, "的等差数列，后半部分是首项为").concat(B, "、公差为").concat(J, "的等差数列");
            break;
        case "frontSecond_backSquare":
            for (var Z = this.GetRandomNum(1, 20), $ = this.GetRandomNum(2, 5), tt = this.GetRandomNum(1, 3), et = this.GetRandomNum(1, 5), at = [-1, 0, 1][Math.floor(3 * Math.random())], rt = l(Z, $, tt, t), nt = c(et, t).map((function (t) { return t + at; })), ot = 0; ot < t; ot++) {
                var st = rt[ot], it = nt[ot];
                m.push(parseInt("".concat(st).concat(it)));
            }
            d = "前半部分是二级数列（差分后是首项为".concat($, "、公差为").concat(tt, "的等差数列），后半部分是完全平方数列").concat(0 !== at ? "加上" + at : "");
            break;
        case "crossGroup":
            for (var ht = Math.random() < .5 ? "square" : "second", ut = Math.random() < .5 ? "arith" : "square", mt = this.GetRandomNum(2, 5), dt = this.GetRandomNum(1, 20), ct = this.GetRandomNum(2, 5), lt = this.GetRandomNum(1, 3), pt = this.GetRandomNum(10, 30), ft = this.GetRandomNum(2, 5), vt = this.GetRandomNum(1, 4), gt = "square" === ht ? Array.from({
                length: t
            }, (function (t, e) { return Math.pow(mt + e, 2); })) : l(dt, ct, lt, t), Nt = "arith" === ut ? Array.from({
                length: t
            }, (function (t, e) { return pt + e * ft; })) : c(vt, t), Rt = 0; Rt < t; Rt++) {
                var Gt = Rt % 2 == 0 ? gt[Rt] : Nt[Rt], Mt = Rt % 2 == 0 ? Nt[Rt] : gt[Rt];
                m.push(parseInt("".concat(Gt).concat(Mt)));
            }
            d = "交叉型分组：奇数项的前半部分是".concat("square" === ht ? "平方数列" : "二级数列", "，后半部分是").concat("arith" === ut ? "等差数列" : "完全平方数列", "，偶数项反之");
            break;
        case "frontArith_backArith":
            for (var bt = this.GetRandomNum(1, 50), wt = this.GetRandomNum(1, 5), St = this.GetRandomNum(0, 50), qt = this.GetRandomNum(1, 5), yt = [-1, 0, 1][Math.floor(3 * Math.random())], kt = 0; kt < t; kt++) {
                var It = bt + kt * wt, At = St + kt * qt + yt;
                m.push(parseInt("".concat(It).concat(At)));
            }
            d = "前半部分是首项为".concat(bt, "、公差为").concat(wt, "的等差数列，后半部分是首项为").concat(St, "、公差为").concat(qt, "的等差数列").concat(0 !== yt ? "加上" + yt : "");
    } return {
        sequence: m, formula: d, type: "机械分组", subtype: e
    }; }
});
