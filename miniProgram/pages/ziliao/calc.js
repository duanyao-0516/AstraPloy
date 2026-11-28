"use strict";
var t, e = require("../../@babel/runtime/helpers/objectSpread2"), a = require("../../@babel/runtime/helpers/defineProperty"), s = (getApp(), 1), i = "确定", n = [];
Page({
    data: {
        isPenMode: !1, isReversedKeyboard: !1, isLoading: !1, list: [], canshu1: "1", canshu2: "1", canshu3: "1", canshu4: "1", daan: "", operator: "+", answer: "", num: "1", erorr: "0", time: "0:0:0", timer: "", haoshi: "0", total: "15", tihao: "6", title: "", isLPencilSelect: !1, isMPencilSelect: !1, isSPencilSelect: !0, isColorSelect: !0, isEraser: !1, isMore: !0, obvious: "black", touch: {
            distance: 0, scale: 1, baseWidth: null, baseHeight: null, scaleWidth: null, scaleHeight: null
        }, pen: 3, color: "#000000", eraser: 20
    }, noTouch: function () { }, onLoad: function (e) { t = e.tihao, s = 1, i = "确定", this.init(t), n = []; var a = this.Timer(); n = [], this.setData({
        total: 10, l: [], list: []
    }), this.setData({
        timer: a
    }); var r = wx.getStorageSync("isPenMode") || !1, o = wx.getStorageSync("isReversedKeyboard") || !1; this.setData({
        isPenMode: r, isReversedKeyboard: o
    }); }, init: function (t) { t = parseInt(t); var e, a, s; (new Date).getTime(), e = this.GetRandomNum(1e3, 9999), a = this.GetRandomNum(20, 600), this.GetRandomNum(1, 8) <= 2 && (a = -a), s = 1e3 + a, this.setData({
        tihao: 6, canshu1: e, canshu2: s / 1e3, canshu3: (a / 10).toFixed(1), canshu4: 0, operator: "/", answer: "", sbtn: i
    }); }, switchChange: function () { s = 1 == s ? 2 : 1; }, click: function (t) { var e, s = this, r = t.currentTarget.id; switch (h = t.currentTarget.dataset.tihao, r) {
        case "clear":
            this.setData({
                answer: ""
            });
            break;
        case "reback":
            var o, c = this.GetRandomNum(1e3, 9999);
            t = this.GetRandomNum(20, 600), r = "/";
            this.GetRandomNum(1, 2) % 2 == 1 && (t = -t), o = 1e3 + t, clearInterval(this.data.timer), (new Date).getTime(), n = [], this.setData((e = {
                answer: "", num: "1", erorr: "0", time: "0:0:0", timer: "", title: "", operator: r, tihao: 6, canshu1: c, canshu2: o / 1e3, canshu3: (t / 10).toFixed(1), canshu4: l
            }, a(e, "operator", r), a(e, "answer", ""), a(e, "sbtn", i), a(e, "l", []), a(e, "list", []), e)), setTimeout((function () { var t = s.Timer(); s.setData({
                timer: t
            }); }));
            break;
        case "back":
            wx.navigateBack();
            break;
        case "delete":
            var h = (c = this.data.answer).length;
            c = h > 1 ? c.substr(0, h - 1) : "", this.setData({
                answer: c
            });
            break;
        case ".":
            (c = this.data.answer).indexOf(".") >= 0 || this.setData({
                answer: c + "."
            });
            break;
        case "enter":
            var u = this.data.num, l = this.answer();
            if (u >= (m = this.data.total)) {
                i = "提交";
                var d = this.data.erorr;
                u = this.data.num;
                l || this.setData({
                    erorr: parseFloat(d) + 1
                }), this.init(h);
                var x = this.data.time, m = this.data.timer, v = d = this.data.erorr, w = (u = this.data.num) - d;
                clearInterval(m);
                var g = "共答对了" + w + "道题，\r\n共答错了" + v + "道题，\r\n总计用时" + x;
                this.setData({
                    haoshi: x
                }), this.saveToHistory({
                    tixing: "估算前期量", duishu: w, tishu: this.data.total, timeTaken: this.parseTimeToSeconds(x), evaluation: this.getEvaluation(w, this.data.total), questions: n, date: (new Date).toLocaleString()
                }), wx.showModal({
                    title: "练习结果:", content: g, mask: !1, icon: "none", duration: 1e5, showCancel: !0, cancelText: "确定", confirmText: "返回", success: function (t) { t.confirm && wx.navigateBack(); }
                }), this.setData({
                    num: parseFloat(u) + 1, list: n
                });
            }
            else if (u > m) {
                var f = this.data.erorr, p = (u = this.data.num, x = this.data.time, m = this.data.timer, v = f = this.data.erorr, (u = this.data.num) - f);
                clearInterval(m);
                g = "共答对了" + p + "道题，\r\n共答错了" + v + "道题，\r\n总计用时" + x;
                wx.showModal({
                    title: "练习结果:", content: "已经都做完了", mask: !1, icon: "none", duration: 1e5, showCancel: !1, cancelText: "重开", confirmText: "返回", success: function (t) { t.confirm && wx.navigateBack(); }
                });
            }
            else {
                d = this.data.erorr, u = this.data.num, x = this.data.canshu1;
                var T = this.data.canshu2;
                this.data.answer, t = this.data.daan;
                this.setData({
                    num: parseFloat(u) + 1, list: n
                }), l || this.setData({
                    erorr: parseFloat(d) + 1
                }), this.init(h);
            }
            break;
        default: T = 2 == c ? r + this.data.answer : this.data.answer + r, this.setData({
            answer: T, sbtn: i
        });
    } }, answer: function () { var t, e, a = this.data.canshu1, s = this.data.canshu2, i = this.data.canshu3, r = (this.data.canshu4, this.data.operator, parseFloat(this.data.answer)), o = (t = e = parseFloat(a) / parseFloat(s)) - r, c = (t - r) / t; this.title = "题目:" + a + " " + i + "%\r\n正确值为" + t.toFixed(2) + "，\r\n差值为" + o.toFixed(2) + "，\r\n误差率为" + (100 * c).toFixed(2) + "%", .97 * t <= r && r <= 1.03 * t ? n.push({
        a: a, b: s.toFixed(3), c: r, d: e.toFixed(2), e: "✓", p: 1
    }) : n.push({
        a: a, b: s.toFixed(3), c: r, d: e.toFixed(2), e: "×", p: 0
    }), this.setData({
        daan: t.toFixed(2)
    }); var h = wx.getStorageSync("isQuickFeedback") || !1; return .97 * t <= r && r <= 1.03 * t ? (h ? wx.showToast({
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
    }); }, saveToHistory: function (t) { try {
        var a = wx.getStorageSync("ziliao_histories") || [], s = e({
            id: (new Date).getTime()
        }, t);
        a.unshift(s), wx.setStorageSync("ziliao_histories", a), console.log("资料分析历史记录保存成功");
    }
    catch (t) {
        console.error("保存历史记录失败:", t), wx.showToast({
            title: "保存失败，存储空间不足", icon: "none", duration: 2e3
        });
    } }, parseTimeToSeconds: function (t) { var e = t.split(":"); return 3 === e.length ? 3600 * parseInt(e[0]) + 60 * parseInt(e[1]) + parseInt(e[2]) : 0; }, getEvaluation: function (t, e) { var a = t / e * 100; return a >= 90 ? "优秀" : a >= 80 ? "良好" : a >= 70 ? "中等" : a >= 60 ? "及格" : "需努力"; }
});
