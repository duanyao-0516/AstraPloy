"use strict";
var t = require("../../../@babel/runtime/helpers/typeof"), a = require("../../../@babel/runtime/helpers/slicedToArray"), e = (getApp(), getApp());
Page({
    data: {
        motto: {
            key: "就是你了就是你", value: "456"
        }, userInfo: {}, hasUserInfo: !1, canIUse: wx.canIUse("button.open-type.getUserInfo"), A: "先刷新数据", a: "", aPer: "", B: "先刷新数据", b: "", bPer: "", A1a: "", AA1a: "", B1b: "", BB1b: "", AB: "", A1aB1b: "", ABab1a: "", ABab1b: "", abab: "", AB1: "", BA1: "", ABr3: "", BAr4: "", showAnswer: !1, isChecking: !1, userA1a: "", userB1b: "", correctCount: 0, totalCount: 11, currentFormula: "", showFormula: !1, isDataRefreshed: !1, answerResults: {}, canvasshow: 0, isLPencilSelect: !1, isMPencilSelect: !1, isSPencilSelect: !0, isColorSelect: !0, isEraser: !1, isMore: !0, obvious: "black", touch: {
            distance: 0, scale: 1, baseWidth: null, baseHeight: null, scaleWidth: null, scaleHeight: null
        }, pen: 3, color: "#000000", eraser: 20
    }, bindViewTap: function () { wx.navigateTo({
        url: "../chucun/chucun"
    }); }, onLoad: function () { this.setData({
        isDataRefreshed: !1
    }); }, onShow: function () { this.setData({
        isDataRefreshed: !1
    }); }, getUserInfo: function (t) { console.log(t), e.globalData.userInfo = t.detail.userInfo, this.setData({
        userInfo: t.detail.userInfo, hasUserInfo: !0
    }); }, randomNum: function (t, a) { switch (arguments.length) {
        case 1: return parseInt(Math.random() * t + 1, 10);
        case 2: return parseInt(Math.random() * (a - t + 1) + t, 10);
        default: return 0;
    } }, reflashData: function () { console.log("刷新数据开始"); var t = this.randomNum(100, 1e3), a = this.randomNum(100, 1e3), e = 0, s = this.randomNum(10, 500) / 1e3, r = this.randomNum(10, 500) / 1e3; this.randomNum(1, 2) % 2 == 1 && (s = -s), t > a && (e = t, t = a, a = e); var o = s, n = r; console.log("生成的初始数据:", {
        A: t, aPer: (100 * o).toFixed(1), B: a, bPer: (100 * n).toFixed(1)
    }), this.setData({
        A: t, a: s.toFixed(2), aPer: (100 * o).toFixed(1), B: a, b: r.toFixed(2), bPer: (100 * n).toFixed(1), isDataRefreshed: !0, userA1a: "", userB1b: "", userAA1a: "", userBB1b: "", userAB: "", userA1aB1b: "", userABab1a: "", userABab1b: "", userAB1: "", userBA1: "", userABr3: "", userBAr4: "", showAnswer: !1
    }); }, reflashData1: function () { var t = this.data.A, a = this.data.aPer, e = this.data.B, s = this.data.bPer, r = a, o = s, n = t / (1 + a / 100), i = t - t / (1 + a / 100), c = e / (1 + s / 100), u = e - e / (1 + s / 100), h = 100 * t / e, l = 100 * t / (1 + a / 100) / (e / (1 + s / 100)), d = 100 * t / e * ((a / 100 - s / 100) / (1 + a / 100)), A = (a - s) / (1 + s / 100), B = 100 * (a / 100 + s / 100 + a / 100 * s / 100), b = n + c, f = c - n, x = 100 * ((t + e) / (n + c) - 1), m = 100 * ((e - t) / (c - n) - 1); this.setData({
        A: t, a: a, aPer: r, B: e, b: s, bPer: o, A1a: n.toFixed(2), AA1a: i.toFixed(2), B1b: c.toFixed(2), BB1b: u.toFixed(2), AB: h.toFixed(2), A1aB1b: l.toFixed(2), ABab1a: d.toFixed(2), ABab1b: A.toFixed(2), abab: B.toFixed(2), AB1: b.toFixed(2), BA1: f.toFixed(2), ABr3: x.toFixed(2), BAr4: m.toFixed(2)
    }); }, calculateScore: function () { var t = this, a = 0, e = 0; console.log("开始计算得分..."), console.log("当前答案状态:", this.data); var s = [{
            name: "A1a", user: this.data.userA1a, correct: this.data.A1a
        }, {
            name: "B1b", user: this.data.userB1b, correct: this.data.B1b
        }, {
            name: "AA1a", user: this.data.userAA1a, correct: this.data.AA1a
        }, {
            name: "BB1b", user: this.data.userBB1b, correct: this.data.BB1b
        }, {
            name: "AB", user: this.data.userAB, correct: this.data.AB
        }, {
            name: "A1aB1b", user: this.data.userA1aB1b, correct: this.data.A1aB1b
        }, {
            name: "ABab1a", user: this.data.userABab1a, correct: this.data.ABab1a
        }, {
            name: "ABab1b", user: this.data.userABab1b, correct: this.data.ABab1b
        }, {
            name: "AB1", user: this.data.userAB1, correct: this.data.AB1
        }, {
            name: "BA1", user: this.data.userBA1, correct: this.data.BA1
        }, {
            name: "ABr3", user: this.data.userABr3, correct: this.data.ABr3
        }], r = {}; return s.forEach((function (s) { console.log("检查答案 ".concat(s.name, ":"), {
        user: s.user, correct: s.correct
    }); var o = t.checkEqual(s.user, s.correct); r[s.name] = !0 === o, null !== o ? (e++, !0 === o ? (a++, console.log("".concat(s.name, " 正确!"))) : console.log("".concat(s.name, " 错误!"))) : console.log("".concat(s.name, " 未作答")); })), console.log("最终得分:", a, "/", e), this.setData({
        totalCount: e, answerResults: r
    }), a; }, showAnswer: function () { var t = this; console.log("开始显示答案..."), this.setData({
        isChecking: !0
    }); var e = this.data.A, s = this.data.aPer, r = this.data.B, o = this.data.bPer, n = e / (1 + s / 100), i = e - e / (1 + s / 100), c = r / (1 + o / 100), u = r - r / (1 + o / 100), h = 100 * e / r, l = 100 * e / (1 + s / 100) / (r / (1 + o / 100)), d = 100 * e / r * ((s / 100 - o / 100) / (1 + s / 100)), A = (s - o) / (1 + o / 100), B = 100 * (s / 100 + o / 100 + s / 100 * o / 100), b = n + c, f = c - n, x = 100 * ((e + r) / (n + c) - 1), m = 100 * ((r - e) / (c - n) - 1); this.setData({
        A1a: n.toFixed(2), AA1a: i.toFixed(2), B1b: c.toFixed(2), BB1b: u.toFixed(2), AB: h.toFixed(2), A1aB1b: l.toFixed(2), ABab1a: d.toFixed(2), ABab1b: A.toFixed(2), abab: B.toFixed(2), AB1: b.toFixed(2), BA1: f.toFixed(2), ABr3: x.toFixed(2), BAr4: m.toFixed(2)
    }); var g = this.calculateScore(); console.log("得分计算完成，正确题数:", g), setTimeout((function () { var e = {}, s = {
        A1a: [t.data.userA1a, t.data.A1a], B1b: [t.data.userB1b, t.data.B1b], AA1a: [t.data.userAA1a, t.data.AA1a], BB1b: [t.data.userBB1b, t.data.BB1b], AB: [t.data.userAB, t.data.AB], A1aB1b: [t.data.userA1aB1b, t.data.A1aB1b], ABab1a: [t.data.userABab1a, t.data.ABab1a], ABab1b: [t.data.userABab1b, t.data.ABab1b], AB1: [t.data.userAB1, t.data.AB1], BA1: [t.data.userBA1, t.data.BA1], ABr3: [t.data.userABr3, t.data.ABr3]
    }; for (var r in s) {
        var o = a(s[r], 2), n = o[0], i = o[1];
        e[r] = !0 === t.checkEqual(n, i);
    } t.setData({
        isChecking: !1, showAnswer: !0, correctCount: g, answerResults: e
    }), wx.showToast({
        title: "得分：".concat(g, "/").concat(t.data.totalCount), icon: "none", duration: 2e3
    }); }), 500); }, onInputA1a: function (t) { this.setData({
        userA1a: t.detail.value
    }); }, onInputB1b: function (t) { this.setData({
        userB1b: t.detail.value
    }); }, onInputAA1a: function (t) { this.setData({
        userAA1a: t.detail.value
    }); }, onInputBB1b: function (t) { this.setData({
        userBB1b: t.detail.value
    }); }, onInputAB: function (t) { this.setData({
        userAB: t.detail.value
    }); }, onInputA1aB1b: function (t) { this.setData({
        userA1aB1b: t.detail.value
    }); }, onInputABab1a: function (t) { this.setData({
        userABab1a: t.detail.value
    }); }, onInputABab1b: function (t) { this.setData({
        userABab1b: t.detail.value
    }); }, onInputAB1: function (t) { this.setData({
        userAB1: t.detail.value
    }); }, onInputBA1: function (t) { this.setData({
        userBA1: t.detail.value
    }); }, onInputABr3: function (t) { this.setData({
        userABr3: t.detail.value
    }); }, checkEqual: function (a, e) { if (console.log("开始检查答案:", {
        userAnswer: a, correctAnswer: e, "类型": {
            userAnswer: t(a), correctAnswer: t(e)
        }
    }), !a)
        return console.log("用户未作答"), null; if (!e)
        return console.log("正确答案为空:", {
            userAnswer: a, correctAnswer: e
        }), !1; try {
        if (a = a.toString().trim(), e = e.toString().trim(), "" === a)
            return console.log("用户答案为空字符串"), null;
        console.log("清理前的答案:", {
            userAnswer: a, correctAnswer: e
        }), a = a.replace(/个百分点|%/g, ""), e = e.replace(/个百分点|%/g, ""), console.log("清理后的答案:", {
            userAnswer: a, correctAnswer: e
        });
        var s = parseFloat(a), r = parseFloat(e);
        if (isNaN(s) || isNaN(r))
            return console.log("数值转换失败:", {
                userAnswer: a, correctAnswer: e, user: s, correct: r, isUserNaN: isNaN(s), isCorrectNaN: isNaN(r)
            }), !1;
        var o = Math.abs((s - r) / r), n = o <= .05;
        return console.log("答案比较详情:", {
            "用户答案": s, "正确答案": r, "相对误差": (100 * o).toFixed(2) + "%", "容错范围": 5..toFixed(2) + "%", "是否在容错范围内": n, "计算过程": {
                "相对误差计算": "|".concat(s, " - ").concat(r, "|/").concat(r, " = ").concat((100 * o).toFixed(2), "%"), "判定": "".concat((100 * o).toFixed(2), "% <= ").concat(5..toFixed(2), "% = ").concat(n)
            }
        }), n;
    }
    catch (t) {
        return console.error("答案比较出错:", t), !1;
    } }, handleLabelLongPress: function (t) { var a = t.currentTarget.dataset.formula; console.log("长按显示公式:", a), this.showFormulaWithTimeout(a); }, handleLabelTouchStart: function (t) { var a = t.currentTarget.dataset.formula; console.log("触摸开始显示公式:", a), this.showFormulaWithTimeout(a); }, handleLabelTouchEnd: function () { }, showFormulaWithTimeout: function (t) { var a = this; this.formulaTimer && clearTimeout(this.formulaTimer), this.setData({
        currentFormula: t, showFormula: !0
    }), this.formulaTimer = setTimeout((function () { a.setData({
        showFormula: !1
    }); }), 2e3); }, canvasswitch: function () { this.setData({
        canvasshow: 1
    }); }, delCanvas: function () { this.setData({
        canvasshow: 0
    }); }, colorMenu: function () { this.setData({
        isColorSelect: !1
    }); }, hidecolor: function (t) { this.setData({
        isColorSelect: !0, obvious: t.currentTarget.dataset.param, color: t.currentTarget.dataset.param
    }); }, startX: 0, startY: 0, isEraserSelect: !1, touchStart: function (t) { console.log("触摸开始事件:", {
        touches: t.touches, changedTouches: t.changedTouches, timeStamp: t.timeStamp, type: t.type, currentTarget: t.currentTarget
    }), this.startX = t.changedTouches[0].x, this.startY = t.changedTouches[0].y, this.context = wx.createContext(), this.context.fillStyle = "#fff", this.isEraserSelect ? (this.context.setStrokeStyle("#FFFFFF"), this.context.setLineCap("round"), this.context.setLineJoin("round"), this.context.setLineWidth(this.data.eraser), this.context.save(), this.context.beginPath(), this.context.arc(this.startX, this.startY, 5, 0, 2 * Math.PI, !0), this.context.fill(), this.context.restore()) : (this.context.setStrokeStyle(this.data.color), this.context.setLineWidth(this.data.pen), this.context.setLineCap("round"), this.context.beginPath()); }, touchMove: function (t) { var a = t.changedTouches[0].x, e = t.changedTouches[0].y; this.isEraserSelect ? (this.context.save(), this.context.moveTo(this.startX, this.startY), this.context.lineTo(a, e), this.context.stroke(), this.context.restore(), this.startX = a, this.startY = e) : (this.context.moveTo(this.startX, this.startY), this.context.lineTo(a, e), this.context.stroke(), this.startX = a, this.startY = e), wx.drawCanvas({
        canvasId: "myCanvas", reserve: !0, actions: this.context.getActions()
    }); }, touchEnd: function () { }, clearAll: function () { this.setData({
        isMore: "true"
    }); var t = wx.createContext(); t.clearRect(100, 100, 50, 50), wx.drawCanvas({
        canvasId: "myCanvas", actions: t.getActions()
    }); }, isAnswerCorrect: function (t, a) { if (this.data.showAnswer) {
        t = t ? t.toString().trim().replace(/个百分点|%/g, "") : "", a = a ? a.toString().trim().replace(/个百分点|%/g, "") : "";
        var e = parseFloat(t), s = parseFloat(a);
        if (!isNaN(e) && !isNaN(s)) {
            return Math.abs((e - s) / s) <= .05;
        }
    } return !1; }
});
