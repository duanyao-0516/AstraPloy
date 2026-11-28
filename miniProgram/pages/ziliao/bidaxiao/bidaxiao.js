"use strict";
var t, a = require("../../../@babel/runtime/helpers/objectSpread2"), e = (t = require("@rojer/katex-mini")) && t.__esModule ? t : {
    default: t
};
var i, s = require("../../../utils/device.js"), n = 1, o = "确定", r = [];
function h(t) { try {
    return (0, e.default)(t, {
        throwError: !0, displayMode: !0
    });
}
catch (t) {
    return console.error("KaTeX 解析错误:", t), null;
} }
var c = {
    zengliang: {
        name: "增量比大小", paramCount: 6, hasGrowthRate: !0
    }, jiqi: {
        name: "基期比大小", paramCount: 6, hasGrowthRate: !1
    }, fenshu: {
        name: "分数比大小", paramCount: 4, hasGrowthRate: !1
    }
};
Page({
    data: {
        isPenMode: !1, isLoading: !1, list: [], haoshi: "0", daan: "", canshu1: "1", canshu2: "1", canshu3: "1", canshu4: "1", canshu5: "1", canshu6: "1", operator: "+", isQuickFeedback: !1, num: "1", erorr: "0", time: "0:0:0", timer: "", total: "10", tihao: "6", title: "", daxiao: "?", questionType: "zengliang", questionTypeName: "增量比大小", deviceInfo: {}, responsiveClass: "", currentStyle: "default", leftFormulaNodes: null, rightFormulaNodes: null, leftFormula: "", rightFormula: "", isLPencilSelect: !1, isMPencilSelect: !1, isSPencilSelect: !0, isColorSelect: !0, isEraser: !1, isEraserSelect: !1, isMore: !0, obvious: "black", canvasshow: 0, touch: {
            distance: 0, scale: 1, baseWidth: null, baseHeight: null, scaleWidth: null, scaleHeight: null
        }, pen: 3, color: "#000000", eraser: 20, drawHistory: [], isDrawing: !1, windowWidth: 0, windowHeight: 0, showPenModeDialog: !1, showFeedbackDialog: !1
    }, noTouch: function () { }, methods: {
        btnTouchStart: function (t) { this.startX = t.touches[0].clientX - this.btnLeft, this.startY = t.touches[0].clientY - this.btnTop; }, btnTouchMove: function (t) { var a = t.touches[0].clientX - this.startX, e = t.touches[0].clientY - this.startY; a < 0 && (a = 0), e < 0 && (e = 0), this.btnLeft = a + "px", this.btnTop = e + "px"; }, btnTouchEnd: function (t) { }
    }, onLoad: function (t) { var a = this, e = t.type || "zengliang", h = c[e]; i = t.tihao || 6, n = 1, o = "确定"; var d = this.Timer(); r = [], this.setData({
        total: 10, l: [], list: [], questionType: e, questionTypeName: h.name
    }), this.init(i), this.setData({
        timer: d
    }); var u = wx.getStorageSync("isPenMode") || !1, l = wx.getStorageSync("isQuickFeedback") || !1, m = wx.getStorageSync("home_style") || "default", f = s.getDeviceInfo(), w = s.getResponsiveClassNames(f), g = this; wx.getSystemInfo({
        success: function (t) { console.log("height=" + t.windowHeight), console.log("width=" + t.windowWidth), g.setData({
            windowHeight: t.windowHeight, windowWidth: t.windowWidth
        }); }
    }), this.setData({
        isPenMode: u, isQuickFeedback: l, currentStyle: m, deviceInfo: f, responsiveClass: w
    }), this.setNavigationBarStyle(m, h.name), this.orientationHandler = function (t) { a.handleOrientationChange(t); }, s.onOrientationChange(this.orientationHandler); }, setNavigationBarStyle: function (t, a) { "minimal" === t ? (wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#ffffff"
    }), wx.setNavigationBarTitle({
        title: ""
    })) : "night" === t ? (wx.setNavigationBarColor({
        frontColor: "#ffffff", backgroundColor: "#000000"
    }), wx.setNavigationBarTitle({
        title: a
    })) : (wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#e9f7eb"
    }), wx.setNavigationBarTitle({
        title: a
    })); }, handleOrientationChange: function (t) { var a = s.getDeviceInfo(), e = s.getResponsiveClassNames(a); this.setData({
        deviceInfo: a, responsiveClass: e
    }); }, onUnload: function () { this.orientationHandler && (s.offOrientationChange(this.orientationHandler), this.orientationHandler = null); }, init: function (t) { t = parseInt(t); var a, e, i, s = 0, n = 0, r = 0, c = 0, d = 0, u = 0, l = 0, m = 0; (new Date).getTime(); var f, w, g = this.data.questionType; if ("zengliang" === g)
        a = this.GetRandomNum(101, 999), e = this.GetRandomNum(5, 333), i = "一", this.GetRandomNum(1, 2) % 2 == 1 && (e = e), m = (e + 1e3) / 1e3, s = e > 0 ? e : -e, c = this.GetRandomNum(30, 500), d = this.GetRandomNum(30, 500), this.GetRandomNum(1, 2) % 2 == 1 && (c = -c) && (d = -d), u = parseInt(a * (1 + c / 1e3)), l = parseInt(s * (1 - d / 1e3)), this.GetRandomNum(1, 2) % 2 == 1 && (l = l), n = (l + 1e3) / 1e3, r = l > 0 ? l : -l;
    else if ("jiqi" === g)
        a = this.GetRandomNum(101, 999), e = this.GetRandomNum(60, 400), i = "一", this.GetRandomNum(1, 2) % 2 == 1 && (e = e), m = (e + 1e3) / 1e3, s = e > 0 ? e : -e, c = this.GetRandomNum(60, 300), d = this.GetRandomNum(100, 600), this.GetRandomNum(1, 2) % 2 == 1 && (c = -c) && (d = -d), u = parseInt(a * (1 + c / 1e3)), l = parseInt(s * (1 + d / 1e3)), this.GetRandomNum(1, 2) % 2 == 1 && (l = l), n = (l + 1e3) / 1e3, r = l > 0 ? l : -l;
    else {
        for (a = this.GetRandomNum(101, 999), m = e = this.GetRandomNum(101, 999), i = "一", c = this.GetRandomNum(5, 200), d = this.GetRandomNum(5, 200), this.GetRandomNum(1, 2) % 2 == 1 && (c = -c) && (d = -d), u = parseInt(a * (1 - c / 1e3)), l = parseInt(e * (1 - d / 1e3)); (a / e).toFixed(3) == (u / l).toFixed(3);)
            a = this.GetRandomNum(101, 999), m = e = this.GetRandomNum(101, 999), c = this.GetRandomNum(5, 200), d = this.GetRandomNum(5, 200), this.GetRandomNum(1, 2) % 2 == 1 && (c = -c) && (d = -d), u = parseInt(a * (1 - c / 1e3)), l = parseInt(e * (1 - d / 1e3));
        this.setData({
            canshu5: "", canshu6: ""
        });
    } "fenshu" === g ? (f = "\\frac{".concat(a, "}{").concat(e, "}"), w = "\\frac{".concat(u, "}{").concat(l, "}")) : "jiqi" === g ? (f = "\\frac{".concat(a, "}{").concat(m, "}"), w = "\\frac{".concat(u, "}{").concat(n, "}")) : (f = "\\frac{".concat(a, "}{").concat(m, "} \\times ").concat(s / 10, "\\%"), w = "\\frac{".concat(u, "}{").concat(n, "} \\times ").concat(r / 10, "\\%")); var v = h(f), x = h(w), p = {
        tihao: 6, operator: i, daxiao: "?", sbtn: o, leftFormulaNodes: v, rightFormulaNodes: x, leftFormula: f, rightFormula: w
    }; "fenshu" === g ? (p.canshu1 = a, p.canshu2 = e, p.canshu3 = u, p.canshu4 = l, p.canshu5 = "", p.canshu6 = "") : (p.canshu1 = a, p.canshu2 = m, p.canshu3 = s / 10, p.canshu4 = u, p.canshu5 = n, p.canshu6 = r / 10), this.setData(p); }, switchChange: function () { n = 1 == n ? 2 : 1; }, click: function (t) { var a = this; if (!(this.data.isPenMode && "touchend" === t.type || !this.data.isPenMode && "tap" === t.type)) {
        var e = t.currentTarget.id;
        switch (i = t.currentTarget.dataset.tihao, e) {
            case "clear":
                this.setData({
                    answer: ""
                });
                break;
            case "reback":
                i = parseInt(i), clearInterval(this.data.timer), (new Date).getTime(), r = [], this.init(i), this.setData({
                    num: "1", erorr: "0", time: "0:0:0", timer: "", title: "", l: [], list: []
                }), setTimeout((function () { var t = a.Timer(); a.setData({
                    timer: t
                }); }));
                break;
            case "dayu":
            case "xiaoyu":
                if (wx.getStorageSync("isQuickFeedback") || !1) {
                    this.setData({
                        daxiao: "dayu" === e ? ">" : "<"
                    });
                    var s = this.data.num, n = this.data.total, o = this.answer();
                    if (s >= n)
                        this.handleGameEnd();
                    else {
                        var h = this.data.erorr;
                        s = this.data.num;
                        this.setData({
                            num: parseFloat(s) + 1
                        }), o || this.setData({
                            erorr: parseFloat(h) + 1
                        }), this.init(i);
                    }
                }
                else
                    this.setData({
                        daxiao: "dayu" === e ? ">" : "<"
                    });
                break;
            case "back":
                wx.navigateBack();
                break;
            case "enter": if (!this.data.isQuickFeedback) {
                s = this.data.num;
                var c = this.answer();
                if (s >= (n = this.data.total))
                    this.handleGameEnd();
                else {
                    h = this.data.erorr, s = this.data.num;
                    this.setData({
                        num: parseFloat(s) + 1
                    }), c || this.setData({
                        erorr: parseFloat(h) + 1
                    }), this.init(i);
                }
            }
        }
    } }, handleGameEnd: function () { var t = this.data.erorr, a = this.data.num, e = this.data.time, i = this.data.timer, s = t, n = a - t; clearInterval(i); var o = "共答对了" + n + "道题，\r\n共答错了" + s + "道题，\r\n总计用时" + e; this.setData({
        haoshi: e
    }), this.saveToHistory({
        tixing: this.data.questionTypeName, duishu: n, tishu: this.data.total, timeTaken: this.parseTimeToSeconds(e), evaluation: this.getEvaluation(n, this.data.total), questions: r, date: (new Date).toLocaleString()
    }), wx.showModal({
        title: "练习结果:", content: o, mask: !1, icon: "none", duration: 1e5, showCancel: !0, cancelText: "确定", confirmText: "返回", success: function (t) { t.confirm && wx.navigateBack(); }
    }), this.setData({
        num: parseFloat(a) + 1, list: r
    }); }, answer: function () { var t, a, e, i = this.data.canshu1, s = this.data.canshu2, n = this.data.canshu3, o = this.data.canshu4, h = this.data.canshu5, c = this.data.canshu6, d = this.data.daxiao, u = this.data.questionType; if ("zengliang" === u) {
        a = parseFloat(i) / parseFloat(s) * n / 100;
        var l = (t = parseFloat(o) / parseFloat(h) * c / 100) - a;
        this.title = "(" + i + "/" + s + ")×" + n + "%=" + a.toFixed(3) + "，\r\n(" + o + "/" + h + ")×" + c + "%=" + t.toFixed(3), 0 < l || 0 == l ? this.setData({
            daan: "<"
        }) : this.setData({
            daan: ">"
        });
        var m = this.data.daan;
        e = 0 < l && "<" == d || l < 0 && ">" == d || 0 == l, r.push({
            a: i, b: s, a1: o, b1: h, c: d, c1: m, d: a.toFixed(3), d1: t.toFixed(3), e: e ? "✓" : "×", f: n, f1: c, p: e ? 1 : 0
        });
    }
    else if ("jiqi" === u) {
        a = parseFloat(i) / parseFloat(s);
        l = (t = parseFloat(o) / parseFloat(h)) - a;
        this.title = "(" + i + "/" + s + ")=" + a.toFixed(1) + "，\r\n(" + o + "/" + h + ")=" + t.toFixed(1), 0 < l || 0 == l ? this.setData({
            daan: "<"
        }) : this.setData({
            daan: ">"
        });
        m = this.data.daan;
        e = 0 < l && "<" == d || l < 0 && ">" == d || 0 == l, r.push({
            a: i, b: s, a1: o, b1: h, c: d, c1: m, d: a.toFixed(3), d1: t.toFixed(3), e: e ? "✓" : "×", f: n, f1: c, p: e ? 1 : 0
        });
    }
    else if ("fenshu" === u) {
        a = parseFloat(i) / parseFloat(s);
        l = (t = parseFloat(n) / parseFloat(o)) - a;
        this.title = i + "/" + s + "=" + a.toFixed(3) + "，\r\n" + n + "/" + o + "=" + t.toFixed(3), 0 < l || 0 == l ? this.setData({
            daan: "<"
        }) : this.setData({
            daan: ">"
        });
        m = this.data.daan;
        e = 0 < l && "<" == d || l < 0 && ">" == d || 0 == l, r.push({
            a: i, b: s, a1: n, b1: o, c: d, c1: m, d: a.toFixed(3), d1: t.toFixed(3), e: e ? "✓" : "×", p: e ? 1 : 0
        });
    } var f = wx.getStorageSync("isQuickFeedback") || !1; return e ? (f ? wx.showToast({
        title: "答对了", icon: "success", duration: 1e3
    }) : wx.showModal({
        title: "回答正确", content: this.title, icon: "none", position: "center", duration: 4e3, showCancel: !1, cancalText: "不想做了", success: function (t) { t.cancal && wx.navigateBack(); }
    }), !0) : (f ? wx.showToast({
        title: "答错了", icon: "error", duration: 1e3
    }) : wx.showModal({
        title: "回答错误", content: this.title, icon: "none", image: "/images/icon002.jpg", duration: 4e3, showCancel: !1, cancalText: "不想做了", success: function (t) { t.cancal && wx.navigateBack(); }
    }), !1); }, GetRandomNum: function (t, a) { var e = a - t, i = Math.random(); return t + Math.round(i * e); }, Timer: function () { var t = 0, a = 0, e = 0, i = this; return setInterval((function () { ++t > 59 && (t = 0, a++), a > 59 && (t = 0, a = 0, e++); var s = e + ":" + a + ":" + t; i.setData({
        time: s
    }); }), 1e3); }, canvasswitch: function () { this.setData({
        canvasshow: 1
    }); }, delCanvas: function () { this.setData({
        canvasshow: 0
    }); }, saveToHistory: function (t) { try {
        var e = wx.getStorageSync("ziliao_histories") || [], i = a({
            id: (new Date).getTime()
        }, t);
        e.unshift(i), e.length > 100 && e.splice(100), wx.setStorageSync("ziliao_histories", e);
    }
    catch (t) {
        console.error("保存历史记录失败:", t);
    } }, parseTimeToSeconds: function (t) { var a = t.split(":"); return 3 === a.length ? 3600 * parseInt(a[0]) + 60 * parseInt(a[1]) + parseInt(a[2]) : 0; }, getEvaluation: function (t, a) { var e = t / a * 100; return e >= 90 ? "优秀" : e >= 80 ? "良好" : e >= 70 ? "中等" : e >= 60 ? "及格" : "需努力"; }, colorMenu: function () { this.setData({
        isColorSelect: !this.data.isColorSelect
    }); }, hidecolor: function (t) { this.setData({
        isColorSelect: !0, obvious: t.currentTarget.dataset.param, color: t.currentTarget.dataset.param
    }); }, mouseDown: function (t) { this.startDraw(t.clientX, t.clientY); }, mouseMove: function (t) { this.isDrawing && this.drawing(t.clientX, t.clientY); }, mouseUp: function () { this.endDraw(); }, touchStart: function (t) { this.startDraw(t.touches[0].x, t.touches[0].y); }, touchMove: function (t) { this.isDrawing && this.drawing(t.touches[0].x, t.touches[0].y); }, touchEnd: function () { this.endDraw(); }, startDraw: function (t, a) { this.isDrawing = !0, this.startX = t, this.startY = a, this.context = wx.createContext(), this.context.fillStyle = "#fff", this.currentStroke = {
        color: this.data.color, width: this.data.isEraserSelect ? this.data.eraser : this.data.pen, isEraser: this.data.isEraserSelect, points: [{
                x: t, y: a
            }]
    }, this.data.isEraserSelect ? (this.context.setStrokeStyle("#FFFFFF"), this.context.setLineCap("round"), this.context.setLineJoin("round"), this.context.setLineWidth(this.data.eraser), this.context.save(), this.context.beginPath(), this.context.arc(this.startX, this.startY, 5, 0, 2 * Math.PI, !0), this.context.fill(), this.context.restore()) : (this.context.setStrokeStyle(this.data.color), this.context.setLineWidth(this.data.pen), this.context.setLineCap("round"), this.context.setLineJoin("round")); }, drawing: function (t, a) { this.data.isEraserSelect ? (this.context.save(), this.context.moveTo(this.startX, this.startY), this.context.lineTo(t, a), this.context.stroke(), this.context.restore()) : (this.context.moveTo(this.startX, this.startY), this.context.lineTo(t, a), this.context.stroke()), this.startX = t, this.startY = a, this.currentStroke && this.currentStroke.points.push({
        x: t, y: a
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
        var a = wx.createContext(), e = wx.getSystemInfoSync(), i = e.windowWidth, s = e.windowHeight;
        a.clearRect(0, 0, i, s), wx.drawCanvas({
            canvasId: "myCanvas", reserve: !1, actions: a.getActions()
        }), t.forEach((function (t) { var a = wx.createContext(); if (a.setStrokeStyle(t.isEraser ? "#FFFFFF" : t.color), a.setLineWidth(t.width), a.setLineCap("round"), a.setLineJoin("round"), t.points.length > 0) {
            a.moveTo(t.points[0].x, t.points[0].y);
            for (var e = 1; e < t.points.length; e++)
                a.lineTo(t.points[e].x, t.points[e].y);
            a.stroke();
        } wx.drawCanvas({
            canvasId: "myCanvas", reserve: !0, actions: a.getActions()
        }); })), this.setData({
            drawHistory: t
        });
    } }, closeColorList: function () { this.setData({
        isColorSelect: !0
    }); }, showPenModeInfo: function () { this.setData({
        showPenModeDialog: !0
    }); }, hidePenModeInfo: function () { this.setData({
        showPenModeDialog: !1
    }); }, showFeedbackInfo: function () { this.setData({
        showFeedbackDialog: !0
    }); }, hideFeedbackInfo: function () { this.setData({
        showFeedbackDialog: !1
    }); }
});
