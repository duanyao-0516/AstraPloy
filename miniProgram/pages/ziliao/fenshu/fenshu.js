"use strict";
var t, e = require("../../../@babel/runtime/helpers/objectSpread2"), a = (t = require("@rojer/katex-mini")) && t.__esModule ? t : {
    default: t
};
getApp();
var i, s = require("../../../utils/device.js"), n = 1, o = "确定", r = [];
var h = {
    fenshu_lt: {
        name: "分数计算（分子<分母）", tixing: "分数计算（分子<分母）", formulaType: "simple_fraction", errorRate: 2, initialAnswer: "0.", params: {
            count: 2
        }
    }, fenshu_gt: {
        name: "分数计算（分子>分母）", tixing: "分数计算（分子>分母）", formulaType: "simple_fraction", errorRate: 2, initialAnswer: "", params: {
            count: 2
        }
    }, jiqibizhong: {
        name: "基期比重", tixing: "基期比重", formulaType: "complex_fraction", errorRate: 3, initialAnswer: "", params: {
            count: 6, hasPercentages: !0
        }
    }
};
Page({
    data: {
        isLoading: !1, list: [], haoshi: "0", daan: "", canshu1: "1", canshu2: "1", canshu3: "1", canshu4: "1", canshu5: "1", canshu6: "1", operator: "+", answer: "0.", num: "1", erorr: "0", time: "0:0:0", timer: "", total: "10", tihao: "6", title: "", questionType: "fenshu_lt", questionTypeName: "分数计算（分子<分母）", errorRate: 2, initialAnswer: "0.", formulaNodes: null, formulaString: "", deviceInfo: {}, responsiveClass: "", currentStyle: "default", isLPencilSelect: !1, isMPencilSelect: !1, isSPencilSelect: !0, isColorSelect: !0, isEraser: !1, isEraserSelect: !1, isMore: !0, obvious: "black", canvasshow: 0, touch: {
            distance: 0, scale: 1, baseWidth: null, baseHeight: null, scaleWidth: null, scaleHeight: null
        }, pen: 3, color: "#000000", eraser: 20, isReversedKeyboard: !1, isPenMode: !1, keyboardMode: "normal", isKeyboardRandom: !1, keyboardLayout: [], drawHistory: [], isDrawing: !1, currentStroke: null, windowWidth: 0, windowHeight: 0
    }, noTouch: function () { }, onLoad: function (t) { var e = this, a = t.type || "fenshu_lt", c = h[a]; i = t.tihao || 6, n = 1, o = "确定", r = []; var u = this.Timer(); this.setData({
        l: [], list: [], questionType: a, questionTypeName: c.name, tixing: c.tixing, errorRate: c.errorRate, initialAnswer: c.initialAnswer
    }), this.init(i), this.setData({
        timer: u
    }); var l = wx.getStorageSync("isReversedKeyboard") || !1, d = wx.getStorageSync("isPenMode") || !1, w = wx.getStorageSync("home_style") || "default", f = wx.getStorageSync("keyboardMode") || "normal", g = "random" === f, m = this.generateKeyboardLayout(g, l), v = s.getDeviceInfo(), x = s.getResponsiveClassNames(v), p = this; wx.getSystemInfo({
        success: function (t) { console.log("height=" + t.windowHeight), console.log("width=" + t.windowWidth), p.setData({
            windowHeight: t.windowHeight, windowWidth: t.windowWidth
        }); }
    }), this.setData({
        isReversedKeyboard: l, isPenMode: d, keyboardMode: f, isKeyboardRandom: g, keyboardLayout: m, currentStyle: w, deviceInfo: v, responsiveClass: x
    }), this.setNavigationBarStyle(w, c.name), this.orientationHandler = function (t) { e.handleOrientationChange(t); }, s.onOrientationChange(this.orientationHandler); }, setNavigationBarStyle: function (t, e) { "minimal" === t ? (wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#ffffff"
    }), wx.setNavigationBarTitle({
        title: ""
    })) : "night" === t ? (wx.setNavigationBarColor({
        frontColor: "#ffffff", backgroundColor: "#000000"
    }), wx.setNavigationBarTitle({
        title: e
    })) : (wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#e9f7eb"
    }), wx.setNavigationBarTitle({
        title: e
    })); }, handleOrientationChange: function (t) { var e = s.getDeviceInfo(), a = s.getResponsiveClassNames(e); this.setData({
        deviceInfo: e, responsiveClass: a
    }); }, onUnload: function () { this.orientationHandler && (s.offOrientationChange(this.orientationHandler), this.orientationHandler = null); }, init: function (t) { t = parseInt(t); var e, a, i, s, n, r, h, c = 0; (new Date).getTime(); var u = this.data.questionType; "fenshu_lt" === u ? (i = "一", (e = this.GetRandomNum(101, 999)) > (a = this.GetRandomNum(101, 999)) && (c = e, e = a, a = c), this.setData({
        tihao: 6, canshu1: e, canshu2: a, canshu3: ((a - 1e3) / 10).toFixed(1), canshu4: 0, operator: i, answer: "0.", sbtn: o
    })) : "fenshu_gt" === u ? (i = "一", (e = this.GetRandomNum(101, 999)) < (a = this.GetRandomNum(101, 999)) && (c = e, e = a, a = c), this.setData({
        tihao: 6, canshu1: e, canshu2: a, canshu3: ((a - 1e3) / 10).toFixed(1), canshu4: 0, operator: i, answer: "", sbtn: o
    })) : "jiqibizhong" === u && (i = "一", (e = this.GetRandomNum(101, 999)) > (a = this.GetRandomNum(101, 999)) && (c = e, e = a, a = c), r = (1e3 + (s = this.GetRandomNum(10, 300))) / 1e3, h = (1e3 + (n = this.GetRandomNum(10, 300))) / 1e3, this.setData({
        tihao: 6, canshu1: e, canshu2: a, canshu3: r, canshu4: h, canshu5: (n / 10).toFixed(1), canshu6: (s / 10).toFixed(1), operator: i, answer: "", sbtn: o
    })), this.generateFormula(); }, generateFormula: function () { var t, e = this.data, i = e.questionType, s = e.canshu1, n = e.canshu2, o = e.canshu3, r = e.canshu4, h = !1; "fenshu_lt" === i || "fenshu_gt" === i ? t = "\\frac{".concat(s, "}{").concat(n, "}") : "jiqibizhong" === i && (t = "\\left(\\frac{".concat(s, "}{").concat(n, "}\\right) \\times \\left(\\frac{").concat(o, "}{").concat(r, "}\\right)"), h = !0); var c = function (t) { try {
        return (0, a.default)(t, {
            throwError: !0, displayMode: !0
        });
    }
    catch (t) {
        return console.error("KaTeX 解析错误:", t), null;
    } }(t); this.setData({
        formulaNodes: c, formulaString: t, isComplexFormula: h
    }); }, switchChange: function () { n = 1 == n ? 2 : 1; }, click: function (t) { var e = this, a = t.currentTarget.id; switch (i = t.currentTarget.dataset.tihao, a) {
        case "clear":
            this.setData({
                answer: ""
            });
            break;
        case "reback":
            clearInterval(this.data.timer), (new Date).getTime(), r = [], this.init(i), this.setData({
                answer: this.data.initialAnswer, num: "1", erorr: "0", time: "0:0:0", timer: "", title: "", l: [], list: []
            }), setTimeout((function () { var t = e.Timer(); e.setData({
                timer: t
            }); }));
            break;
        case "back":
            wx.navigateBack();
            break;
        case "delete":
            var i = (s = this.data.answer).length;
            s = i > 1 ? s.substr(0, i - 1) : "", this.setData({
                answer: s
            });
            break;
        case ".":
            var s;
            (s = this.data.answer).indexOf(".") >= 0 || this.setData({
                answer: s + "."
            });
            break;
        case "enter":
            var n = this.data.num, h = this.answer(), c = this.data.total, u = (this.data.questionType, this.data.erorr);
            n >= c ? (h || this.setData({
                erorr: parseFloat(u) + 1
            }), this.setData({
                num: parseFloat(n) + 1
            }), this.handleGameEnd()) : (this.setData({
                num: parseFloat(n) + 1, list: r
            }), h || this.setData({
                erorr: parseFloat(u) + 1
            }), this.init(i));
            break;
        default:
            var l;
            if (this.data.answer.length >= 7)
                break;
            l = 2 == s ? a + this.data.answer : this.data.answer + a, this.setData({
                answer: l, sbtn: o
            });
    } }, answer: function () { var t, e, a = this.data.questionType; if ("fenshu_lt" === a || "fenshu_gt" === a) {
        var i = parseFloat(this.data.canshu1), s = parseFloat(this.data.canshu2), n = parseFloat(this.data.answer);
        t = (i / s).toFixed(3), e = ((o = Math.abs(n - t)) / Math.abs(t) * 100).toFixed(2), this.title = i + "/" + s + "=" + t + "\n你的答案：" + n + "\n差值：" + o.toFixed(3) + "\n误差率：" + e + "%", e <= 2 ? r.push({
            a: i, b: s, c: n, d: t, e: "✓", p: 1
        }) : r.push({
            a: i, b: s, c: n, d: t, e: "×", p: 0
        });
    }
    else if ("jiqibizhong" === a) {
        i = this.data.canshu1, s = this.data.canshu2;
        var o, h = this.data.canshu3, c = this.data.canshu4;
        n = parseFloat(this.data.answer);
        t = (i / s * (h / c)).toFixed(3), e = ((o = Math.abs(n - t)) / Math.abs(t) * 100).toFixed(2), this.title = i + "/" + s + "×" + h + "/" + c + "=" + t + "\n你的答案：" + n + "\n差值：" + o.toFixed(3) + "\n误差率：" + e + "%", e <= 3 ? r.push({
            a: i, b: s, c: n, d: t, e: "✓", p: 1, r: h, s: c
        }) : r.push({
            a: i, b: s, c: n, d: t, e: "×", p: 0, r: h, s: c
        });
    } this.setData({
        daan: t
    }); var u = wx.getStorageSync("isQuickFeedback") || !1; return e <= this.data.errorRate ? (u ? wx.showToast({
        title: "答对了", icon: "success", duration: 1e3
    }) : wx.showModal({
        title: "回答正确", content: this.title, icon: "none", position: "center", duration: 4e3, showCancel: !1, confirmText: "继续", success: function (t) { t.confirm; }
    }), !0) : (u ? wx.showToast({
        title: "答错了", icon: "error", duration: 1e3
    }) : wx.showModal({
        title: "回答错误", content: this.title, icon: "none", image: "/images/icon002.jpg", duration: 4e3, showCancel: !1, confirmText: "继续", success: function (t) { t.confirm; }
    }), !1); }, generateKeyboardLayout: function (t, e) { var a = [1, 2, 3, 4, 5, 6, 7, 8, 9]; if (t)
        for (var i = a.length - 1; i > 0; i--) {
            var s = Math.floor(Math.random() * (i + 1)), n = [a[s], a[i]];
            a[i] = n[0], a[s] = n[1];
        } return e && (a = [7, 8, 9, 4, 5, 6, 1, 2, 3]), a.push(0), a; }, regenerateKeyboardLayout: function () { var t = this.generateKeyboardLayout(this.data.isKeyboardRandom, this.data.isReversedKeyboard); this.setData({
        keyboardLayout: t
    }); }, GetRandomNum: function (t, e) { var a = e - t, i = Math.random(); return t + Math.round(i * a); }, Timer: function () { var t = 0, e = 0, a = 0, i = this; return setInterval((function () { ++t > 59 && (t = 0, e++), e > 59 && (t = 0, e = 0, a++); var s = a + ":" + e + ":" + t; i.setData({
        time: s
    }); }), 1e3); }, canvasswitch: function () { this.setData({
        canvasshow: 1
    }); }, delCanvas: function () { this.setData({
        canvasshow: 0
    }); }, colorMenu: function () { this.setData({
        isColorSelect: !this.data.isColorSelect
    }); }, hidecolor: function (t) { this.setData({
        isColorSelect: !0, obvious: t.currentTarget.dataset.param, color: t.currentTarget.dataset.param
    }); }, startX: 0, startY: 0, isEraserSelect: !1, mouseDown: function (t) { this.startDraw(t.clientX, t.clientY); }, mouseMove: function (t) { this.isDrawing && this.drawing(t.clientX, t.clientY); }, mouseUp: function () { this.endDraw(); }, touchStart: function (t) { this.startDraw(t.touches[0].x, t.touches[0].y); }, touchMove: function (t) { this.isDrawing && this.drawing(t.touches[0].x, t.touches[0].y); }, touchEnd: function () { this.endDraw(); }, startDraw: function (t, e) { this.isDrawing = !0, this.startX = t, this.startY = e, this.context = wx.createContext(), this.context.fillStyle = "#fff", this.currentStroke = {
        color: this.data.color, width: this.isEraserSelect ? this.data.eraser : this.data.pen, isEraser: this.isEraserSelect, points: [{
                x: t, y: e
            }]
    }, this.isEraserSelect ? (this.context.setStrokeStyle("#FFFFFF"), this.context.setLineCap("round"), this.context.setLineJoin("round"), this.context.setLineWidth(this.data.eraser), this.context.save(), this.context.beginPath(), this.context.arc(this.startX, this.startY, 5, 0, 2 * Math.PI, !0), this.context.fill(), this.context.restore()) : (this.context.setStrokeStyle(this.data.color), this.context.setLineWidth(this.data.pen), this.context.setLineCap("round"), this.context.setLineJoin("round"), this.context.beginPath()); }, drawing: function (t, e) { this.isEraserSelect ? (this.context.save(), this.context.moveTo(this.startX, this.startY), this.context.lineTo(t, e), this.context.stroke(), this.context.restore(), this.startX = t, this.startY = e) : (this.context.moveTo(this.startX, this.startY), this.context.lineTo(t, e), this.context.stroke(), this.startX = t, this.startY = e), this.currentStroke && this.currentStroke.points.push({
        x: t, y: e
    }), wx.drawCanvas({
        canvasId: "myCanvas", reserve: !0, actions: this.context.getActions()
    }); }, endDraw: function () { if (this.isDrawing = !1, this.currentStroke && this.currentStroke.points.length > 1) {
        var t = this.data.drawHistory || [];
        t.push(this.currentStroke), t.length > 3 && t.shift(), this.setData({
            drawHistory: t
        });
    } this.currentStroke = null; }, clearAll: function () { this.setData({
        drawHistory: []
    }); var t = wx.createContext(); t.clearRect(100, 100, 50, 50), wx.drawCanvas({
        canvasId: "myCanvas", actions: t.getActions()
    }); }, undoCanvas: function () { var t = this.data.drawHistory || []; if (0 !== t.length) {
        t.pop();
        var e = wx.createContext(), a = wx.getSystemInfoSync(), i = a.windowWidth, s = a.windowHeight;
        e.clearRect(0, 0, i, s), wx.drawCanvas({
            canvasId: "myCanvas", reserve: !1, actions: e.getActions()
        }), t.forEach((function (t) { var e = wx.createContext(); if (e.setStrokeStyle(t.isEraser ? "#FFFFFF" : t.color), e.setLineWidth(t.width), e.setLineCap("round"), e.setLineJoin("round"), t.points.length > 0) {
            e.moveTo(t.points[0].x, t.points[0].y);
            for (var a = 1; a < t.points.length; a++)
                e.lineTo(t.points[a].x, t.points[a].y);
            e.stroke();
        } wx.drawCanvas({
            canvasId: "myCanvas", reserve: !0, actions: e.getActions()
        }); })), this.setData({
            drawHistory: t
        });
    } }, closeColorList: function () { this.setData({
        isColorSelect: !0
    }); }, saveToHistory: function (t) { try {
        var a = wx.getStorageSync("ziliao_histories") || [], i = e({
            id: (new Date).getTime(), questionType: t.questionType
        }, t);
        a.unshift(i), wx.setStorageSync("ziliao_histories", a), console.log("资料分析历史记录保存成功");
    }
    catch (t) {
        console.error("保存历史记录失败:", t), wx.showToast({
            title: "保存失败，存储空间不足", icon: "none", duration: 2e3
        });
    } }, handleGameEnd: function () { var t = this.data.erorr, e = this.data.num, a = this.data.time, i = this.data.timer, s = t, n = (e > this.data.total ? e - 1 : e) - t; clearInterval(i); var o = "共答对了" + n + "道题，\r\n共答错了" + s + "道题，\r\n总计用时" + a; this.setData({
        haoshi: a
    }), this.saveToHistory({
        questionType: this.data.questionType, tixing: this.data.tixing, duishu: n, tishu: this.data.total, timeTaken: this.parseTimeToSeconds(a), evaluation: this.getEvaluation(n, this.data.total), questions: r, date: (new Date).toLocaleString()
    }), wx.showModal({
        title: "练习结果:", content: o, mask: !1, icon: "none", duration: 1e5, showCancel: !0, cancelText: "确定", confirmText: "返回", success: function (t) { t.confirm && wx.navigateBack(); }
    }); }, parseTimeToSeconds: function (t) { var e = t.split(":"); return 3 === e.length ? 3600 * parseInt(e[0]) + 60 * parseInt(e[1]) + parseInt(e[2]) : 0; }, getEvaluation: function (t, e) { var a = t / e * 100; return a >= 90 ? "优秀" : a >= 80 ? "良好" : a >= 70 ? "中等" : a >= 60 ? "及格" : "需努力"; }
});
