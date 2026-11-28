"use strict";
var t = require("../../@babel/runtime/helpers/objectSpread2"), a = require("../../@babel/runtime/helpers/defineProperty"), e = require("../../utils/wxcharts.js"), i = (getApp(), null), s = [], n = 50 * Math.random(), r = n + 10 * Math.random(), o = r + 10 * Math.random(), c = o + 10 * Math.random(), h = c + 10 * Math.random(), d = (Math.random(), {
    main: {
        title: "总成交量", data: [n, r, o, c, h], categories: ["2012", "2013", "2014", "2015", "2016"]
    }
});
Page({
    data: {
        isPenMode: !1, isReversedKeyboard: !1, isLoading: !1, list: [], haoshi: "0", daan: "", chartTitle: d.main.title, isMainChartDisplay: !0, answer: "", num: "1", erorr: "0", time: "0:0:0", timer: "", total: "5", tihao: "6", aa: d.main.data[0].toFixed(2), bb: d.main.data[1].toFixed(2), cc: d.main.data[2].toFixed(2), dd: d.main.data[3].toFixed(2), ee: d.main.data[4].toFixed(2), an: d.main.categories[0], bn: d.main.categories[1], cn: d.main.categories[2], dn: d.main.categories[3], en: d.main.categories[4], jiqi: "2012", benqi: "2016", kai: "", bi: "", isLPencilSelect: !1, isMPencilSelect: !1, isSPencilSelect: !0, isColorSelect: !0, isEraser: !1, isMore: !0, obvious: "black", touch: {
            distance: 0, scale: 1, baseWidth: null, baseHeight: null, scaleWidth: null, scaleHeight: null
        }, pen: 3, color: "#000000", eraser: 20, sbtn: "确定"
    }, noTouch: function () { }, onLoad: function (t) { var a = this.Timer(); s = [], this.setData({
        timer: a, l: [], list: [], total: 5, sbtn: "确定"
    }); var e = wx.getStorageSync("isReversedKeyboard") || !1; this.setData({
        isReversedKeyboard: e
    }); var i = wx.getStorageSync("isPenMode") || !1; this.setData({
        isPenMode: i
    }), t ? t.tihao : 6; }, backToMainChart: function () { this.setData({
        chartTitle: d.main.title, isMainChartDisplay: !0
    }), i.updateData({
        categories: d.main.categories, series: [{
                name: "成交量", data: d.main.data, format: function (t, a) { return t.toFixed(2) + "万"; }
            }]
    }); }, onReady: function (t) { var a = 320; try {
        a = wx.getSystemInfoSync().windowWidth;
    }
    catch (t) {
        console.error("getSystemInfoSync failed!");
    } this.suiji(), i = new e({
        canvasId: "columnCanvas", type: "column", animation: !0, categories: d.main.categories, series: [{
                name: "成交量", data: d.main.data, format: function (t, a) { return t + "万"; }
            }], yAxis: {
            format: function (t) { return t + "万"; }, title: "", min: 0
        }, xAxis: {
            disableGrid: !1, type: "calibration"
        }, extra: {
            column: {
                width: 20
            }
        }, width: a, height: 180
    }); }, suiji: function (t) { t = parseInt(t), (new Date).getTime(); var a = 100 * this.GetRandomNum(4, 9) - this.GetRandomNum(10, 100), e = a + this.GetRandomNum(-40, 80), i = e + this.GetRandomNum(-40, 80), s = i + this.GetRandomNum(-40, 80), n = s + this.GetRandomNum(-40, 80); d.main.data[0] = a, d.main.data[1] = e, d.main.data[2] = i, d.main.data[3] = s, d.main.data[4] = n, this.setData({
        jiqi: "2012", kai: a
    }), this.setData({
        benqi: "2016", bi: n
    }), this.setData({
        aa: a, bb: e, cc: i, dd: s, ee: n, answer: ""
    }); }, click: function (t) { var e, i = this, d = t.currentTarget.id; switch (t.currentTarget.dataset.tihao, d) {
        case "clear":
            this.setData({
                answer: ""
            });
            break;
        case "reback":
            clearInterval(this.data.timer), (new Date).getTime(), s = [], this.setData((a(e = {
                answer: "", num: "1", erorr: "0", time: "0:0:0", timer: "", title: "", tihao: 6, aa: n, bb: r, cc: o, dd: c, ee: h
            }, "answer", ""), a(e, "l", []), a(e, "list", []), e)), setTimeout((function () { var t = i.Timer(); i.setData({
                timer: t
            }); })), this.onReady(h);
            break;
        case "back":
            wx.navigateBack();
            break;
        case "delete":
            var l = (u = this.data.answer).length;
            u = l > 1 ? u.substr(0, l - 1) : "", this.setData({
                answer: u
            });
            break;
        case ".":
            var u;
            (u = this.data.answer).indexOf(".") >= 0 || this.setData({
                answer: u + "."
            });
            break;
        case "enter":
            var m = this.data.num, x = this.answer();
            if (m >= (g = this.data.total)) {
                var v = this.data.erorr;
                m = this.data.num;
                x || this.setData({
                    erorr: parseFloat(v) + 1
                });
                var w = this.data.time, g = this.data.timer, f = v = this.data.erorr, b = (m = this.data.num) - v;
                clearInterval(g);
                var p = "共答对了" + b + "道题，\r\n共答错了" + f + "道题，\r\n总计用时" + w;
                this.setData({
                    haoshi: w
                }), this.saveToHistory({
                    tixing: "年平均量", duishu: b, tishu: this.data.total, timeTaken: this.parseTimeToSeconds(w), evaluation: this.getEvaluation(b, this.data.total), questions: s, date: (new Date).toLocaleString()
                }), wx.showModal({
                    title: "练习结果:", content: p, mask: !1, icon: "none", duration: 1e5, showCancel: !0, cancelText: "确定", confirmText: "返回", success: function (t) { t.confirm && wx.navigateBack(); }
                }), this.setData({
                    num: parseFloat(m) + 1, list: s
                });
            }
            else if (m > g) {
                v = this.data.erorr, m = this.data.num, w = this.data.time, g = this.data.timer, f = v = this.data.erorr, b = (m = this.data.num) - v;
                clearInterval(g);
                p = "共答对了" + b + "道题，\r\n共答错了" + f + "道题，\r\n总计用时" + w;
                wx.showModal({
                    title: "练习结果:", content: "已经都做完了", mask: !1, icon: "none", duration: 1e5, showCancel: !1, cancelText: "重开", confirmText: "返回", success: function (t) { t.confirm && wx.navigateBack(); }
                });
            }
            else {
                v = this.data.erorr, m = this.data.num;
                this.setData({
                    num: parseFloat(m) + 1, list: s
                }), x || this.setData({
                    erorr: parseFloat(v) + 1
                }), this.onReady(h);
            }
            break;
        default:
            var T;
            T = this.data.answer + d, this.setData({
                answer: T
            });
    } }, answer: function () { var t = parseFloat(this.data.aa), a = parseFloat(this.data.bb), e = parseFloat(this.data.cc), i = parseFloat(this.data.dd), n = parseFloat(this.data.ee), r = parseFloat(this.data.answer), o = ((t + a + e + i + n) / 5).toFixed(3), c = Math.abs(r - o), h = (c / o * 100).toFixed(2); this.title = "(" + t + "+" + a + "+" + e + "+" + i + "+" + n + ")÷5=" + o + "\n你的答案：" + r + "\n差值：" + c.toFixed(3) + "\n误差率：" + h + "%"; var d = h <= 1; s.push({
        a: this.data.aa, b: this.data.bb, c: this.data.cc, d: this.data.dd, e: this.data.ee, f: r, g: o, h: d ? "✓" : "×", i: d ? "正确" : "错误", j: r + (d ? "=" : "≠") + o, p: d ? 1 : 0
    }), this.setData({
        daan: o, list: s
    }); var l = wx.getStorageSync("isQuickFeedback") || !1; return d ? (l ? wx.showToast({
        title: "答对了", icon: "success", duration: 1e3
    }) : wx.showModal({
        title: "回答正确", content: this.title, icon: "none", position: "center", duration: 4e3, showCancel: !1, cancalText: "不想做了", success: function (t) { t.cancal && wx.navigateBack(); }
    }), !0) : (l ? wx.showToast({
        title: "答错了", icon: "error", duration: 1e3
    }) : wx.showModal({
        title: "回答错误", content: this.title, icon: "none", image: "/images/icon002.jpg", duration: 4e3, showCancel: !1, cancalText: "不想做了", success: function (t) { t.cancal && wx.navigateBack(); }
    }), !1); }, GetRandomNum: function (t, a) { var e = a - t, i = Math.random(); return t + Math.round(i * e); }, Timer: function () { var t = 0, a = 0, e = 0, i = this; return setInterval((function () { ++t > 59 && (t = 0, a++), a > 59 && (t = 0, a = 0, e++); var s = e + ":" + a + ":" + t; i.setData({
        time: s
    }); }), 1e3); }, canvasswitch: function () { this.setData({
        canvasshow: 1
    }); }, delCanvas: function () { this.setData({
        canvasshow: 0
    }); }, colorMenu: function () { this.setData({
        isColorSelect: !1
    }); }, hidecolor: function (t) { this.setData({
        isColorSelect: !0, obvious: t.currentTarget.dataset.param, color: t.currentTarget.dataset.param
    }); }, startX: 0, startY: 0, isEraserSelect: !1, touchStart: function (t) { this.startX = t.changedTouches[0].x, this.startY = t.changedTouches[0].y, this.context = wx.createContext(), this.context.fillStyle = "#fff", this.isEraserSelect ? (this.context.setStrokeStyle("#FFFFFF"), this.context.setLineCap("round"), this.context.setLineJoin("round"), this.context.setLineWidth(this.data.eraser), this.context.save(), this.context.beginPath(), this.context.arc(this.startX, this.startY, 5, 0, 2 * Math.PI, !0), this.context.fill(), this.context.restore()) : (this.context.setStrokeStyle(this.data.color), this.context.setLineWidth(this.data.pen), this.context.setLineCap("round"), this.context.beginPath()); }, touchMove: function (t) { var a = t.changedTouches[0].x, e = t.changedTouches[0].y; this.isEraserSelect ? (this.context.save(), this.context.moveTo(this.startX, this.startY), this.context.lineTo(a, e), this.context.stroke(), this.context.restore(), this.startX = a, this.startY = e) : (this.context.moveTo(this.startX, this.startY), this.context.lineTo(a, e), this.context.stroke(), this.startX = a, this.startY = e), wx.drawCanvas({
        canvasId: "myCanvas", reserve: !0, actions: this.context.getActions()
    }); }, touchEnd: function () { }, clearAll: function () { this.setData({
        isMore: "true"
    }); var t = wx.createContext(); t.clearRect(100, 100, 50, 50), wx.drawCanvas({
        canvasId: "myCanvas", actions: t.getActions()
    }); }, saveToHistory: function (a) { try {
        var e = wx.getStorageSync("ziliao_histories") || [], i = t({
            id: (new Date).getTime()
        }, a);
        e.unshift(i), e.length > 100 && e.splice(100), wx.setStorageSync("ziliao_histories", e);
    }
    catch (t) {
        console.error("保存历史记录失败:", t);
    } }, parseTimeToSeconds: function (t) { var a = t.split(":"); return 3 === a.length ? 3600 * parseInt(a[0]) + 60 * parseInt(a[1]) + parseInt(a[2]) : 0; }, getEvaluation: function (t, a) { var e = t / a * 100; return e >= 90 ? "优秀" : e >= 80 ? "良好" : e >= 70 ? "中等" : e >= 60 ? "及格" : "需努力"; }
});
