"use strict";
var t = require("../../@babel/runtime/helpers/objectSpread2"), a = require("../../@babel/runtime/helpers/defineProperty"), e = require("../../utils/wxcharts.js"), i = (getApp(), null), s = [], n = 50 * Math.random(), r = n + 10 * Math.random(), o = r + 10 * Math.random(), c = o + 10 * Math.random(), h = c + 10 * Math.random(), d = h + 10 * Math.random(), l = {
    main: {
        title: "总成交量", data: [n, r, o, c, h, d], categories: ["2012", "2013", "2014", "2015", "2016", "2017"]
    }
};
Page({
    data: {
        isPenMode: !1, isReversedKeyboard: !1, isLoading: !1, list: [], haoshi: "0", daan: "", chartTitle: l.main.title, isMainChartDisplay: !0, answer: "", num: "1", erorr: "0", time: "0:0:0", timer: "", total: "5", tihao: "6", aa: l.main.data[0].toFixed(2), bb: l.main.data[1].toFixed(2), cc: l.main.data[2].toFixed(2), dd: l.main.data[3].toFixed(2), ee: l.main.data[4].toFixed(2), ff: l.main.data[5].toFixed(2), an: l.main.categories[0], bn: l.main.categories[1], cn: l.main.categories[2], dn: l.main.categories[3], en: l.main.categories[4], fn: l.main.categories[5], jiqi: "2012", benqi: "2017", kai: "", bi: "", isLPencilSelect: !1, isMPencilSelect: !1, isSPencilSelect: !0, isColorSelect: !0, isEraser: !1, isMore: !0, obvious: "black", touch: {
            distance: 0, scale: 1, baseWidth: null, baseHeight: null, scaleWidth: null, scaleHeight: null
        }, pen: 3, color: "#000000", eraser: 20, sbtn: "确定"
    }, noTouch: function () { }, onLoad: function (t) { var a = this.Timer(); s = [], this.setData({
        timer: a, l: [], list: [], total: 5, sbtn: "确定"
    }); var e = wx.getStorageSync("isPenMode") || !1, i = wx.getStorageSync("isReversedKeyboard") || !1; this.setData({
        isPenMode: e, isReversedKeyboard: i
    }), t.tihao, 1; }, backToMainChart: function () { this.setData({
        chartTitle: l.main.title, isMainChartDisplay: !0
    }), i.updateData({
        categories: l.main.categories, series: [{
                name: "成交量", data: l.main.data, format: function (t, a) { return t.toFixed(2) + "万"; }
            }]
    }); }, onReady: function (t) { var a = 320; try {
        a = wx.getSystemInfoSync().windowWidth;
    }
    catch (t) {
        console.error("getSystemInfoSync failed!");
    } this.suiji(), i = new e({
        canvasId: "columnCanvas", type: "column", animation: !0, categories: l.main.categories, series: [{
                name: "成交量", data: l.main.data, format: function (t, a) { return t.toFixed(2) + "万"; }
            }], yAxis: {
            format: function (t) { return t + "万"; }, title: "", min: 0
        }, xAxis: {
            disableGrid: !1, type: "calibration"
        }, extra: {
            column: {
                width: 16
            }
        }, width: a, height: 200
    }); }, suiji: function (t) { t = parseInt(t), (new Date).getTime(); var a = this.GetRandomNum(10, 50), e = this.GetRandomNum(5, 30), i = this.GetRandomNum(1, 2), s = this.GetRandomNum(1, 2), n = 30 * Math.random() + a, r = n + Math.random() * e, o = r + Math.random() * e, c = o + Math.random() * e, h = c + Math.random() * e, d = h + Math.random() * e; l.main.data[0] = n, l.main.data[1] = r, l.main.data[2] = o, l.main.data[3] = c, l.main.data[4] = h, l.main.data[5] = d, 1 == i ? this.setData({
        jiqi: "2012", kai: n
    }) : this.setData({
        jiqi: "2013", kai: r
    }), 1 == s ? this.setData({
        benqi: "2016", bi: h
    }) : this.setData({
        benqi: "2017", bi: d
    }), this.setData({
        aa: n, bb: r, cc: o, dd: c, ee: h, ff: d, answer: ""
    }); }, click: function (t) { var e, i = this, l = t.currentTarget.id; switch (t.currentTarget.dataset.tihao, l) {
        case "clear":
            this.setData({
                answer: ""
            });
            break;
        case "reback":
            clearInterval(this.data.timer), (new Date).getTime(), s = [], this.setData((a(e = {
                answer: "", num: "1", erorr: "0", time: "0:0:0", timer: "", title: "", tihao: 6, aa: n, bb: r, cc: o, dd: c, ee: h, ff: d
            }, "answer", ""), a(e, "l", []), a(e, "list", []), e)), setTimeout((function () { var t = i.Timer(); i.setData({
                timer: t
            }); })), this.onReady(h);
            break;
        case "back":
            wx.navigateBack();
            break;
        case "delete":
            var u = (m = this.data.answer).length;
            m = u > 1 ? m.substr(0, u - 1) : "", this.setData({
                answer: m
            });
            break;
        case ".":
            var m;
            (m = this.data.answer).indexOf(".") >= 0 || this.setData({
                answer: m + "."
            });
            break;
        case "enter":
            var x = this.data.num, w = this.answer();
            if (x >= (f = this.data.total)) {
                var v = this.data.erorr;
                x = this.data.num;
                w || this.setData({
                    erorr: parseFloat(v) + 1
                });
                var g = this.data.time, f = this.data.timer, b = v = this.data.erorr, p = (x = this.data.num) - v;
                clearInterval(f);
                var T = "共答对了" + p + "道题，\r\n共答错了" + b + "道题，\r\n总计用时" + g;
                this.setData({
                    haoshi: g
                }), this.saveToHistory({
                    tixing: "年均增长率", duishu: p, tishu: this.data.total, timeTaken: this.parseTimeToSeconds(g), evaluation: this.getEvaluation(p, this.data.total), questions: s, date: (new Date).toLocaleString()
                }), wx.showModal({
                    title: "练习结果:", content: T, mask: !1, icon: "none", duration: 1e5, showCancel: !0, cancelText: "确定", confirmText: "返回", success: function (t) { t.confirm && wx.navigateBack(); }
                }), this.setData({
                    num: parseFloat(x) + 1, list: s
                });
            }
            else if (x > f) {
                v = this.data.erorr, x = this.data.num, g = this.data.time, f = this.data.timer, b = v = this.data.erorr, p = (x = this.data.num) - v;
                clearInterval(f);
                T = "共答对了" + p + "道题，\r\n共答错了" + b + "道题，\r\n总计用时" + g;
                wx.showModal({
                    title: "练习结果:", content: "已经都做完了", mask: !1, icon: "none", duration: 1e5, showCancel: !1, cancelText: "重开", confirmText: "返回", success: function (t) { t.confirm && wx.navigateBack(); }
                });
            }
            else {
                v = this.data.erorr, x = this.data.num;
                this.setData({
                    num: parseFloat(x) + 1, list: s
                }), w || this.setData({
                    erorr: parseFloat(v) + 1
                }), this.onReady(h);
            }
            break;
        default:
            var F;
            F = this.data.answer + l, this.setData({
                answer: F
            });
    } }, answer: function () { var t = parseFloat(this.data.kai), a = parseFloat(this.data.bi), e = parseFloat(this.data.answer), i = this.data.benqi.substring(2) - this.data.jiqi.substring(2), n = (Math.pow(a / t, 1 / i) - 1).toFixed(3), r = e / 100, o = Math.abs(r - n), c = (o / Math.abs(n) * 100).toFixed(2); this.title = t.toFixed(2) + "至" + a.toFixed(2) + "的" + i + "年均增长率=" + (100 * n).toFixed(1) + "%\n你的答案：" + e + "%\n差值：" + (100 * o).toFixed(1) + "%\n误差率：" + c + "%", c <= 3 ? s.push({
        a: t.toFixed(2), b: a.toFixed(2), c: e, d: (100 * n).toFixed(1), e: "✓", f: i, p: 1
    }) : s.push({
        a: t.toFixed(2), b: a.toFixed(2), c: e, d: (100 * n).toFixed(1), e: "×", f: i, p: 0
    }), this.setData({
        daan: (100 * n).toFixed(1), list: s
    }); var h = wx.getStorageSync("isQuickFeedback") || !1; return c <= 3 ? (h ? wx.showToast({
        title: "答对了", icon: "success", duration: 1e3
    }) : wx.showModal({
        title: "回答正确", content: this.title, icon: "none", position: "center", duration: 4e3, showCancel: !1, cancalText: "不想做了", success: function (t) { t.cancal && wx.navigateBack(); }
    }), !0) : (h ? wx.showToast({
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
