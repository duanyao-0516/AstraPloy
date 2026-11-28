"use strict";
var t = require("../../@babel/runtime/helpers/defineProperty");
require("../../@babel/runtime/helpers/Arrayincludes");
var e = require("../../@babel/runtime/helpers/typeof");
getApp();
Page({
    data: {
        currentTab: 0, isTabBarCollapsed: !1, isIOS: !1, items: [{
                text: "随机"
            }, {
                text: "自定义"
            }], firstRefresh: !0, A: "先刷新数据", a: "", aPer: "", B: "先刷新数据", b: "", bPer: "", A1a: "", AA1a: "", B1b: "", BB1b: "", AB: "", A1aB1b: "", ABab1a: "", ABab1b: "", abab: "", AB1: "", BA1: "", ABr3: "", BAr4: "", showAnswer: !1, isChecking: !1, userA1a: "", userB1b: "", correctCount: 0, totalCount: 11, currentFormula: "", showFormula: !1, isDataRefreshed: !1, answerResults: {}, customA: "", customB: "", customR1: "", customR2: "", customA1a: "", customAA1a: "", customB1b: "", customBB1b: "", customAB: "", customA1aB1b: "", customABab1a: "", customABab1b: "", customAbab: "", customAB1: "", customBA1: "", customABr3: "", customBAr4: "", canvasshow: 0, isLPencilSelect: !1, isMPencilSelect: !1, isSPencilSelect: !0, isColorSelect: !0, isEraser: !1, isMore: !0, obvious: "black", touch: {
            distance: 0, scale: 1, baseWidth: null, baseHeight: null, scaleWidth: null, scaleHeight: null
        }, pen: 3, color: "#000000", eraser: 20, showCustomKeyboard: !1, currentInput: "", currentInputTarget: ""
    }, toggleTabBar: function () { this.setData({
        isTabBarCollapsed: !this.data.isTabBarCollapsed
    }); }, swichNav: function (t) { if (this.data.currentTab === t.target.dataset.current)
        return !1; this.setData({
        currentTab: t.target.dataset.current
    }); }, randomNum: function (t, e) { switch (arguments.length) {
        case 1: return parseInt(Math.random() * t + 1, 10);
        case 2: return parseInt(Math.random() * (e - t + 1) + t, 10);
        default: return 0;
    } }, reflashData: function () { var t = this; if (0 === this.data.currentTab)
        !this.data.firstRefresh && this.data.isDataRefreshed ? wx.showModal({
            title: "确认", content: "确定要刷新数据吗？这将清空所有已输入的答案。", success: function (e) { e.confirm && t.generateRandomData(); }
        }) : (this.generateRandomData(), this.setData({
            firstRefresh: !1
        }));
    else {
        console.log("自定义模式计算开始");
        var e = parseFloat(this.data.customA) || 0, a = parseFloat(this.data.customB) || 0, s = parseFloat(this.data.customR1) || 0, r = parseFloat(this.data.customR2) || 0, o = e / (1 + s / 100), n = a / (1 + r / 100), i = e - o, c = a - n, u = (100 * e / a).toFixed(2), l = (100 * o / n).toFixed(2), h = (100 * e / a * ((s / 100 - r / 100) / (1 + s / 100))).toFixed(2), d = ((s - r) / (1 + r / 100)).toFixed(2), m = (o + n).toFixed(2), A = (n - o).toFixed(2), b = (100 * (s / 100 + r / 100 + s / 100 * r / 100)).toFixed(2), B = (100 * ((e + a) / (o + n) - 1)).toFixed(2), f = (100 * ((a - e) / (n - o) - 1)).toFixed(2);
        this.setData({
            customA1a: o.toFixed(2), customAA1a: i.toFixed(2), customB1b: n.toFixed(2), customBB1b: c.toFixed(2), customAB: u, customA1aB1b: l, customABab1a: h, customABab1b: d, customAbab: b, customAB1: m, customBA1: A, customABr3: B, customBAr4: f
        });
    } }, generateRandomData: function () { console.log("刷新数据开始"); var t = this.randomNum(100, 1e3), e = this.randomNum(100, 1e3), a = 0, s = this.randomNum(10, 500) / 1e3, r = this.randomNum(10, 500) / 1e3; this.randomNum(1, 2) % 2 == 1 && (s = -s), t > e && (a = t, t = e, e = a); var o = s, n = r; console.log("生成的初始数据:", {
        A: t, aPer: (100 * o).toFixed(1), B: e, bPer: (100 * n).toFixed(1)
    }), this.setData({
        A: t, a: s.toFixed(2), aPer: (100 * o).toFixed(1), B: e, b: r.toFixed(2), bPer: (100 * n).toFixed(1), isDataRefreshed: !0, userA1a: "", userB1b: "", userAA1a: "", userBB1b: "", userAB: "", userA1aB1b: "", userABab1a: "", userABab1b: "", userAbab: "", userAB1: "", userBA1: "", userABr3: "", userBAr4: "", showAnswer: !1, answerResults: {}
    }); var i = t / (1 + o), c = t - i, u = e / (1 + n), l = e - u, h = (100 * t / e).toFixed(2), d = (100 * i / u).toFixed(2), m = (100 * t / e * ((o - n) / (1 + o))).toFixed(2), A = (100 * (o - n) / (1 + n)).toFixed(2), b = (100 * (o + n + o * n)).toFixed(2), B = (i + u).toFixed(2), f = (u - i).toFixed(2), g = (100 * ((t + e) / (i + u) - 1)).toFixed(2), x = (100 * ((e - t) / (u - i) - 1)).toFixed(2); this.setData({
        A1a: i.toFixed(2), AA1a: c.toFixed(2), B1b: u.toFixed(2), BB1b: l.toFixed(2), AB: h, A1aB1b: d, ABab1a: m, ABab1b: A, abab: b, AB1: B, BA1: f, ABr3: g, BAr4: x
    }); }, setA: function (t) { this.setData({
        customA: t.detail.value, userA1a: t.detail.value
    }); }, setB: function (t) { this.setData({
        customB: t.detail.value, userB1b: t.detail.value
    }); }, seta: function (t) { this.setData({
        customR1: t.detail.value, userR1: t.detail.value
    }); }, setb: function (t) { this.setData({
        customR2: t.detail.value, userR2: t.detail.value
    }); }, canvasswitch: function () { this.setData({
        canvasshow: 1
    }); }, delCanvas: function () { this.setData({
        canvasshow: 0
    }); }, colorMenu: function () { this.setData({
        isColorSelect: !this.data.isColorSelect
    }); }, hidecolor: function (t) { this.setData({
        isColorSelect: !0, obvious: t.currentTarget.dataset.param, color: t.currentTarget.dataset.param
    }); }, startX: 0, startY: 0, isEraserSelect: !1, touchStart: function (t) { console.log("触摸开始事件:", {
        touches: t.touches, changedTouches: t.changedTouches, timeStamp: t.timeStamp, type: t.type, currentTarget: t.currentTarget
    }), this.startX = t.changedTouches[0].x, this.startY = t.changedTouches[0].y, this.context = wx.createContext(), this.context.fillStyle = "#fff", this.isEraserSelect ? (this.context.setStrokeStyle("#FFFFFF"), this.context.setLineCap("round"), this.context.setLineJoin("round"), this.context.setLineWidth(this.data.eraser), this.context.save(), this.context.beginPath(), this.context.arc(this.startX, this.startY, 5, 0, 2 * Math.PI, !0), this.context.fill(), this.context.restore()) : (this.context.setStrokeStyle(this.data.color), this.context.setLineWidth(this.data.pen), this.context.setLineCap("round"), this.context.beginPath()); }, touchMove: function (t) { var e = t.changedTouches[0].x, a = t.changedTouches[0].y; this.isEraserSelect ? (this.context.save(), this.context.moveTo(this.startX, this.startY), this.context.lineTo(e, a), this.context.stroke(), this.context.restore()) : (this.context.moveTo(this.startX, this.startY), this.context.lineTo(e, a), this.context.stroke()), this.startX = e, this.startY = a, wx.drawCanvas({
        canvasId: "myCanvas", reserve: !0, actions: this.context.getActions()
    }); }, touchEnd: function () { }, clearAll: function () { this.setData({
        isMore: "true"
    }); var t = wx.createContext(); t.clearRect(0, 0, 1e3, 1e3), wx.drawCanvas({
        canvasId: "myCanvas", actions: t.getActions()
    }); }, onLoad: function () { var t = this; this.setData({
        isDataRefreshed: !1
    }), wx.getSystemInfo({
        success: function (e) { console.log("设备信息:", {
            platform: e.platform, system: e.system, model: e.model
        }); var a = "ios" === e.platform.toLowerCase(); console.log("是否为iOS设备:", a), t.setData({
            isIOS: a
        }); }
    }); }, isAnswerCorrect: function (t, e) { if (!t || !e)
        return !1; try {
        t = t.toString().trim().replace(/个百分点|%/g, ""), e = e.toString().trim().replace(/个百分点|%/g, "");
        var a = parseFloat(t), s = parseFloat(e);
        return !isNaN(a) && !isNaN(s) && Math.abs((a - s) / s) <= .05;
    }
    catch (t) {
        return console.error("答案比较出错:", t), !1;
    } }, checkEqual: function (t, a) { if (console.log("开始检查答案:", {
        userAnswer: t, correctAnswer: a, "类型": {
            userAnswer: e(t), correctAnswer: e(a)
        }
    }), !t)
        return console.log("用户未作答"), null; if (!a)
        return console.log("正确答案为空:", {
            userAnswer: t, correctAnswer: a
        }), !1; try {
        if (t = t.toString().trim(), a = a.toString().trim(), "" === t)
            return console.log("用户答案为空字符串"), null;
        console.log("清理前的答案:", {
            userAnswer: t, correctAnswer: a
        }), t = t.replace(/个百分点|%/g, ""), a = a.replace(/个百分点|%/g, ""), console.log("清理后的答案:", {
            userAnswer: t, correctAnswer: a
        });
        var s = parseFloat(t), r = parseFloat(a);
        if (isNaN(s) || isNaN(r))
            return console.log("数值转换失败:", {
                userAnswer: t, correctAnswer: a, user: s, correct: r, isUserNaN: isNaN(s), isCorrectNaN: isNaN(r)
            }), !1;
        var o = Math.abs((s - r) / r), n = o <= .05, i = .95 * r, c = 1.05 * r;
        return console.log("答案比较详情:", {
            "用户答案": s, "正确答案": r, "相对误差": (100 * o).toFixed(2) + "%", "容错范围": 5..toFixed(2) + "%", "允许范围": {
                "最小值": i.toFixed(2), "最大值": c.toFixed(2)
            }, "是否在容错范围内": n, "计算过程": {
                "相对误差计算": "|".concat(s, " - ").concat(r, "|/").concat(r, " = ").concat((100 * o).toFixed(2), "%"), "判定": "".concat((100 * o).toFixed(2), "% <= ").concat(5..toFixed(2), "% = ").concat(n), "范围判定": "".concat(i.toFixed(2), " <= ").concat(s, " <= ").concat(c.toFixed(2), " = ").concat(n)
            }
        }), n;
    }
    catch (t) {
        return console.error("答案比较出错:", t), !1;
    } }, calculateScore: function () { var t = this, e = 0, a = 0; console.log("开始计算得分..."); var s = [{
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
            name: "abab", user: this.data.userAbab, correct: this.data.abab
        }, {
            name: "AB1", user: this.data.userAB1, correct: this.data.AB1
        }, {
            name: "BA1", user: this.data.userBA1, correct: this.data.BA1
        }, {
            name: "ABr3", user: this.data.userABr3, correct: this.data.ABr3
        }, {
            name: "BAr4", user: this.data.userBAr4, correct: this.data.BAr4
        }], r = {}; return s.forEach((function (s) { console.log("检查答案 ".concat(s.name, ":"), {
        user: s.user, correct: s.correct
    }); var o = t.isAnswerCorrect(s.user, s.correct); r[s.name] = o, s.user ? (a++, o ? (e++, console.log("".concat(s.name, " 正确!"))) : console.log("".concat(s.name, " 错误!"))) : console.log("".concat(s.name, " 未作答")); })), console.log("最终得分:", e, "/", a), this.setData({
        correctCount: e, totalCount: a, answerResults: r
    }), e; }, showAnswer: function () { var t = this; console.log("开始显示答案..."), this.setData({
        isChecking: !0
    }); var e = this.calculateScore(); console.log("得分计算完成，正确题数:", e), setTimeout((function () { t.setData({
        isChecking: !1, showAnswer: !0, correctCount: e
    }), wx.showToast({
        title: "得分：".concat(e, "/").concat(t.data.totalCount), icon: "none", duration: 2e3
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
    }); }, onInputBAr4: function (t) { this.setData({
        userBAr4: t.detail.value
    }); }, onInputabab: function (t) { this.setData({
        userAbab: t.detail.value
    }); }, showFormula: function (t) { var e = this; this.formulaTimer && (clearTimeout(this.formulaTimer), this.formulaTimer = null), t ? (this.setData({
        currentFormula: t, showFormula: !0
    }), this.formulaTimer = setTimeout((function () { e.hideFormula(); }), 5e3), console.log("显示公式:", {
        formula: t, showFormula: !0
    })) : console.log("无公式内容，不显示"); }, hideFormula: function () { this.formulaTimer && (clearTimeout(this.formulaTimer), this.formulaTimer = null), this.setData({
        showFormula: !1, currentFormula: ""
    }), console.log("隐藏公式"); }, handleLabelTouchStart: function (t) { var e = t.currentTarget.dataset.formula; e && this.showFormula(e); }, handleLabelTouchEnd: function (t) { }, handleLabelLongPress: function (t) { var e = t.currentTarget.dataset.formula; e && this.showFormula(e); }, handleLabelHover: function (t) { var e = t.currentTarget.dataset.formula; e && this.showFormula(e); }, handleLabelHoverEnd: function (t) { }, handleLabelClick: function (t) { var e = t.currentTarget.dataset.formula; e && (this.data.showFormula && this.data.currentFormula === e ? this.hideFormula() : this.showFormula(e)); }, handleMaskClick: function () { this.hideFormula(); }, stopPropagation: function (t) { t.stopPropagation(); }, onHide: function () { this.formulaTimer && (clearTimeout(this.formulaTimer), this.formulaTimer = null), this.hideFormula(); }, onUnload: function () { this.formulaTimer && (clearTimeout(this.formulaTimer), this.formulaTimer = null); }, clearCustomData: function () { var t = this; wx.showModal({
        title: "确认", content: "确定要清空所有数据吗？", success: function (e) { e.confirm && (t.setData({
            customA: "", customB: "", customR1: "", customR2: "", userA1a: "", userB1b: "", userR1: "", userR2: "", customA1a: "", customAA1a: "", customB1b: "", customBB1b: "", customAB: "", customA1aB1b: "", customABab1a: "", customABab1b: "", customAbab: "", customAB1: "", customBA1: "", customABr3: "", customBAr4: ""
        }), wx.showToast({
            title: "已清空数据", icon: "success", duration: 1500
        })); }
    }); }, showKeyboard: function (t) { if (0 !== this.data.currentTab || this.data.isDataRefreshed) {
        var e = t.currentTarget.dataset.target, a = this.data[e] || "";
        this.setData({
            showCustomKeyboard: !0, currentInput: a, currentTarget: e, currentInputTarget: e
        });
    } }, hideKeyboard: function () { this.setData({
        showCustomKeyboard: !1, currentInput: "", currentInputTarget: "", currentTarget: ""
    }); }, handleKeyPress: function (e) { var a, s = e.currentTarget.dataset.key, r = this.data.currentInput, o = this.data.currentInputTarget; switch (s) {
        case "delete":
            r = r.slice(0, -1);
            break;
        case "clear":
            r = "";
            break;
        case "minus":
            r = "-" === r.charAt(0) ? r.substring(1) : "-" + r;
            break;
        case "dot":
            r.includes(".") || (r += ".");
            break;
        case "confirm": return void this.setData((a = {}, t(a, o, r), t(a, "showCustomKeyboard", !1), t(a, "currentInput", ""), t(a, "currentInputTarget", ""), t(a, "currentTarget", ""), a));
        default: r += s;
    } this.setData({
        currentInput: r
    }); }
});
