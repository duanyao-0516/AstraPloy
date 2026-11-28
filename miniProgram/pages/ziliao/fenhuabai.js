"use strict";
var t, e = require("../../@babel/runtime/helpers/objectSpread2"), a = require("../../@babel/runtime/helpers/defineProperty"), s = (getApp(), 1), i = "确定", n = [];
Page({
    data: {
        isLoading: !1, list: [], haoshi: "0", daan: "", canshu1: "1", canshu2: "1", canshu3: "1", canshu4: "1", operator: "+", answer: "?", num: "1", erorr: "0", time: "0:0:0", timer: "", total: "15", tihao: "6", title: "", isLPencilSelect: !1, isMPencilSelect: !1, isSPencilSelect: !0, isColorSelect: !0, isEraser: !1, isMore: !0, obvious: "black", touch: {
            distance: 0, scale: 1, baseWidth: null, baseHeight: null, scaleWidth: null, scaleHeight: null
        }, pen: 3, color: "#000000", eraser: 20, isPenMode: !1, isReversedKeyboard: !1
    }, noTouch: function () { }, onLoad: function (e) { t = e.tihao, s = 1, i = "确定", this.init(t); var a = this.Timer(); n = [], this.setData({
        total: 10, l: [], list: []
    }), this.setData({
        timer: a
    }); var r = wx.getStorageSync("isPenMode") || !1, o = wx.getStorageSync("isReversedKeyboard") || !1; this.setData({
        isPenMode: r, isReversedKeyboard: o
    }); }, init: function (t) { t = parseInt(t); var e, a = 0; (new Date).getTime(), 0 === Math.floor(2 * Math.random()) ? a = (100 / (e = this.GetRandomNum(3, 19))).toFixed(1) : e = (100 / (a = this.GetRandomNum(3, 19))).toFixed(1), this.setData({
        tihao: 6, canshu1: 1, canshu2: a, canshu3: e, canshu4: a, operator: "/", answer: "", sbtn: i
    }); }, switchChange: function () { s = 1 == s ? 2 : 1; }, onButtonTap: function () { wx.redirectTo({
        url: "/pages/ziliao/baihuafen"
    }); }, click: function (t) { var e, s = this, r = t.currentTarget.id; switch (c = t.currentTarget.dataset.tihao, r) {
        case "clear":
            this.setData({
                answer: ""
            });
            break;
        case "reback":
            r = "/";
            var o = (100 * (h = 1) / (t = this.GetRandomNum(3, 19))).toFixed(1);
            clearInterval(this.data.timer), (new Date).getTime(), n = [], this.setData((a(e = {
                answer: "", num: "1", erorr: "0", time: "0:0:0", timer: "", title: "", operator: r, tihao: 6, canshu1: h, canshu2: o, canshu3: t, canshu4: o
            }, "answer", ""), a(e, "l", []), a(e, "list", []), e)), setTimeout((function () { var t = s.Timer(); s.setData({
                timer: t
            }); }));
            break;
        case "back":
            wx.navigateBack();
            break;
        case "delete":
            var c = (h = this.data.answer).length;
            h = c > 1 ? h.substr(0, c - 1) : "", this.setData({
                answer: h
            });
            break;
        case ".":
            var h;
            (h = this.data.answer).indexOf(".") >= 0 || this.setData({
                answer: h + "."
            });
            break;
        case "enter":
            var l = this.data.num;
            o = this.answer();
            if (l >= (x = this.data.total)) {
                i = "提交";
                var u = this.data.erorr;
                l = this.data.num;
                o || this.setData({
                    erorr: parseFloat(u) + 1
                }), this.init(c);
                var d = this.data.time, x = this.data.timer, v = u = this.data.erorr, w = (l = this.data.num) - u;
                clearInterval(x);
                var m = "共答对了" + w + "道题，\r\n共答错了" + v + "道题，\r\n总计用时" + d;
                this.setData({
                    haoshi: d
                }), wx.showModal({
                    title: "练习结果:", content: m, mask: !1, icon: "none", duration: 1e5, showCancel: !0, cancelText: "确定", confirmText: "返回", success: function (t) { t.confirm && wx.navigateBack(); }
                }), this.saveToHistory({
                    tixing: "百化分计算", duishu: w, tishu: this.data.total, timeTaken: this.parseTimeToSeconds(d), questions: n, date: (new Date).toLocaleString()
                }), this.setData({
                    num: parseFloat(l) + 1, list: n
                });
            }
            else {
                u = this.data.erorr, l = this.data.num;
                this.setData({
                    num: parseFloat(l) + 1
                }), o || this.setData({
                    erorr: parseFloat(u) + 1
                }), this.init(c);
            }
            break;
        default:
            var g;
            g = 2 == h ? r + this.data.answer : this.data.answer + r, this.setData({
                answer: g, sbtn: i
            });
    } }, answer: function () { var t = parseFloat(this.data.canshu1), e = parseFloat(this.data.canshu3).toFixed(1), a = parseFloat(this.data.answer), s = parseFloat(this.data.canshu2), i = 1 / a, r = 1 / parseFloat(e), o = Math.abs(i - r), c = (o / Math.abs(r) * 100).toFixed(2); this.title = s + "%=1/" + e + "\n你的答案：1/" + a + "\n差值：" + o.toFixed(4) + "\n误差率：" + c + "%", c <= 2 ? n.push({
        a: t, b: s, c: a, d: "1/" + e, e: "✓", f: "正确", p: 1
    }) : n.push({
        a: t, b: s, c: a, d: "1/" + e, e: "×", f: "错误", p: 0
    }), this.setData({
        daan: "1/" + e, list: n
    }); var h = wx.getStorageSync("isQuickFeedback") || !1; return c <= 2 ? (h ? wx.showToast({
        title: "答对了", icon: "success", duration: 1e3
    }) : wx.showModal({
        title: "回答正确", content: this.title, icon: "none", position: "center", duration: 4e3, showCancel: !1, cancalText: "不想做了", success: function (t) { t.cancal && wx.navigateBack(); }
    }), !0) : (h ? wx.showToast({
        title: "答错了", icon: "error", duration: 1e3
    }) : wx.showModal({
        title: "回答错误", content: this.title, icon: "none", image: "/images/icon002.jpg", duration: 4e3, showCancel: !1, cancalText: "不想做了", success: function (t) { t.cancal && wx.navigateBack(); }
    }), !1); }, GetRandomNum: function (t, e) { var a = e - t, s = Math.random(); return t + Math.round(s * a); }, Timer: function () { var t = 0, e = 0, a = 0, s = this; return setInterval((function () { ++t > 59 && (t = 0, e++), e > 59 && (t = 0, e = 0, a++); var i = a + ":" + e + ":" + t; s.setData({
        time: i
    }); }), 1e3); }, canvasswitch: function () { this.setData({
        canvasshow: 1
    }); }, delCanvas: function () { this.setData({
        canvasshow: 0
    }); }, colorMenu: function () { this.setData({
        isColorSelect: !1
    }); }, hidecolor: function (t) { this.setData({
        isColorSelect: !0, obvious: t.currentTarget.dataset.param, color: t.currentTarget.dataset.param
    }); }, startX: 0, startY: 0, isEraserSelect: !1, touchStart: function (t) { this.startX = t.changedTouches[0].x, this.startY = t.changedTouches[0].y, this.context = wx.createContext(), this.context.fillStyle = "#fff", this.isEraserSelect ? (this.context.setStrokeStyle("#FFFFFF"), this.context.setLineCap("round"), this.context.setLineJoin("round"), this.context.setLineWidth(this.data.eraser), this.context.save(), this.context.beginPath(), this.context.arc(this.startX, this.startY, 5, 0, 2 * Math.PI, !0), this.context.fill(), this.context.restore()) : (this.context.setStrokeStyle(this.data.color), this.context.setLineWidth(this.data.pen), this.context.setLineCap("round"), this.context.beginPath()); }, touchMove: function (t) { var e = t.changedTouches[0].x, a = t.changedTouches[0].y; this.isEraserSelect ? (this.context.save(), this.context.moveTo(this.startX, this.startY), this.context.lineTo(e, a), this.context.stroke(), this.context.restore(), this.startX = e, this.startY = a) : (this.context.moveTo(this.startX, this.startY), this.context.lineTo(e, a), this.context.stroke(), this.startX = e, this.startY = a), wx.drawCanvas({
        canvasId: "myCanvas", reserve: !0, actions: this.context.getActions()
    }); }, touchEnd: function () { }, clearAll: function () { this.setData({
        isMore: "true"
    }); var t = wx.createContext(); t.clearRect(100, 100, 50, 50), wx.drawCanvas({
        canvasId: "myCanvas", actions: t.getActions()
    }); }, parseTimeToSeconds: function (t) { var e = t.split(":"); return 3 === e.length ? 3600 * parseInt(e[0]) + 60 * parseInt(e[1]) + parseInt(e[2]) : 0; }, saveToHistory: function (t) { try {
        var a = wx.getStorageSync("ziliao_histories") || [], s = e({
            id: (new Date).getTime()
        }, t);
        a.unshift(s), a.length > 100 && a.splice(100), wx.setStorageSync("ziliao_histories", a);
    }
    catch (t) {
        console.error("保存历史记录失败:", t);
    } }
});
