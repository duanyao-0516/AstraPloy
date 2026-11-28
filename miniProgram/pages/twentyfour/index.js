"use strict";
var t = require("../../utils/device.js"), e = require("../../utils/timer.js").timerManager, a = require("../../utils/loading.js").loadingManager, i = require("../../utils/errorHandler.js").errorHandler;
getApp();
Page({
    data: {
        totalTimuNum: 5, numbersTop: 5, currentProgress: 0, btnHeight: 200, time1: "", time2: "", currentTimuPageObject: [{
                visibility: "visiable", selected: "", value: "", disp: ""
            }, {
                visibility: "visiable", selected: "", value: "", disp: ""
            }, {
                visibility: "visiable", selected: "", value: "", disp: ""
            }, {
                visibility: "visiable", selected: "", value: "", disp: ""
            }], currentTimuObject: {
            nums: [], answer: ""
        }, operatorStatus: ["", "", "", ""], loadTime: 0, maskStatus: "none", videomaskStatus: "none", modeMaskStatus: "none", helpvideoUrl: "", gameMode: "normal", stagePercent: 0, stageCost: 0, normalCheck: "checked", hardCheck: "", deviceInfo: {}, responsiveClass: "", operatorBtnHeight: 140, controlBtnHeight: 100
    }, onLoad: function (e) { var a = this, s = t.getDeviceInfo(), n = t.getResponsiveClassNames(s), r = 200, o = 140, c = 100, u = 5; s.screenWidth >= 1024 ? (r = 280, o = 200, c = 140, u = 10) : s.screenWidth >= 768 ? (r = 240, o = 170, c = 120, u = 8) : s.screenHeight / s.screenWidth > 2 && (u = 0), this.startGameTimer(), this.setData({
        deviceInfo: s, responsiveClass: n, btnHeight: r, operatorBtnHeight: o, controlBtnHeight: c, numbersTop: u, loadTime: (new Date).getTime()
    }); try {
        this.createTimu();
    }
    catch (t) {
        i.handle(t, "createTimu");
    } this.orientationHandler = function (t) { a.handleOrientationChange(t); }, t.onOrientationChange(this.orientationHandler); }, onUnload: function () { e.clearAll(), this.orientationHandler && (t.offOrientationChange(this.orientationHandler), this.orientationHandler = null); }, startGameTimer: function () { var t = 0, a = 0, i = 0, s = this; e.setInterval("gameTimer", (function () { ++i > 59 && (i = 0, a++), a > 59 && (a = 0, t++); var e = t + ":" + a + ":" + i; s.setData({
        time1: e
    }); }), 1e3); }, handleOrientationChange: function (e) { var a = t.getDeviceInfo(), i = t.getResponsiveClassNames(a), s = 200, n = 140, r = 100, o = 5; a.screenWidth >= 1024 ? (s = 280, n = 200, r = 140, o = 10) : a.screenWidth >= 768 ? (s = 240, n = 170, r = 120, o = 8) : a.screenHeight / a.screenWidth > 2 && (o = 0), this.setData({
        deviceInfo: a, responsiveClass: i, btnHeight: s, operatorBtnHeight: n, controlBtnHeight: r, numbersTop: o
    }); }, createTimu: function () { try {
        var t = this.data.currentTimuPageObject, e = this.data.gameMode, a = this.getRandNum(e);
        this.setData({
            currentTimuObject: a
        });
        for (var s = 0; s < 4; s++)
            t[s].value = a.nums[s], t[s].disp = a.nums[s], t[s].visibility = "visiable", t[s].selected = "", t[s].index = s, t[s].fontsize = 4;
        this.setData({
            currentTimuPageObject: t
        });
    }
    catch (t) {
        i.handle(t, "createTimu");
    } }, swithMode: function () { e.clearInterval("gameTimer"), this.setData({
        time1: "", currentProgress: 0, loadTime: (new Date).getTime()
    }), this.startGameTimer(); try {
        this.createTimu();
    }
    catch (t) {
        i.handle(t, "swithMode");
    } }, closeVideo: function () { this.setData({
        videomaskStatus: "none"
    }); }, btnreplay: function () { try {
        for (var t = this.data.currentTimuPageObject, e = this.data.currentTimuObject, a = 0; a < 4; a++)
            t[a].value = e.nums[a], t[a].disp = e.nums[a], t[a].visibility = "visiable", t[a].selected = "", t[a].index = a, t[a].fontsize = 4;
        this.setData({
            currentTimuPageObject: t
        });
    }
    catch (t) {
        i.handle(t, "btnreplay");
    } }, radiotap: function () { this.setData({
        modeMaskStatus: "none"
    }); }, daanMasktap: function () { this.setData({
        maskStatus: "none"
    }); }, radioChange: function (t) { var e = "normal"; "1" == t.detail.value && (e = "hard"), this.setData({
        modeMaskStatus: "none", gameMode: e
    }), this.swithMode(); }, wanfa: function () { wx.showModal({
        title: "帮助", content: "把4个整数通过加减乘除运算，使最后的计算结果得到24，每个数字都必须用到且只能用一次。不需连续计算，选中状态再点一下或者直接点别的数字即可取消。", showCancel: !1
    }); }, showHint: function () { var t = this.data.currentTimuObject; t && t.answer && wx.showModal({
        title: "解题提示", content: t.answer, showCancel: !1, confirmText: "我知道了", confirmColor: "#1a3d2e"
    }); }, btnmode: function () { var t = "", e = "checked"; "hard" == this.data.gameMode && (e = "", t = "checked"), this.setData({
        modeMaskStatus: "block", hardCheck: t, normalCheck: e
    }); }, btnNum: function (t) { try {
        var e = this.data.currentTimuPageObject, a = this.data.operatorStatus, s = t.target.dataset.index;
        if ("selected" == e[s].selected)
            e[s].selected = "", this.setData({
                currentTimuPageObject: e
            });
        else {
            for (var n = 0, r = -1, o = 0, c = -1, u = 0; u < 4; u++)
                "selected" == e[u].selected && (n++, r = u);
            for (u = 0; u < 4; u++)
                "selected" == a[u] && (o++, c = u);
            for (u = 0; u < 4; u++)
                e[u].selected = "";
            if (e[s].selected = "selected", this.setData({
                currentTimuPageObject: e
            }), 1 == n && 1 == o) {
                var h = e[r].value, l = e[s].value, d = 0;
                0 == c ? d = h + l : 1 == c ? d = h - l : 2 == c ? d = h * l : 3 == c && (d = h / l), e[s].value = d;
                var m = d.toString().split(".");
                for (e[s].disp = d, 2 == m.length && m[1].length > 2 && (m[1].startsWith("000") ? e[s].disp = m[0] : (e[s].fontsize = 2, e[s].disp = d.toFixed(3))), d > 1e4 ? e[s].fontsize = 2 : d > 100 && (e[s].fontsize = 3), e[r].visibility = "hidden", u = 0; u < 4; u++)
                    a[u] = "";
                this.setData({
                    currentTimuPageObject: e, operatorStatus: a
                }), this.checkAnswer();
            }
        }
    }
    catch (t) {
        i.handle(t, "btnNum");
    } }, checkAnswer: function () { try {
        for (var t = this.data.currentTimuPageObject, s = this.data.currentProgress, n = 0, r = 0, o = 0; o < 4; o++)
            "visiable" == t[o].visibility && (n++, r = t[o].value);
        if (1 == n && Math.abs(r - 24) < .001) {
            s++, this.setData({
                currentProgress: s
            });
            var c = this;
            if (s == this.data.totalTimuNum) {
                e.clearInterval("gameTimer");
                var u = {};
                return u.gameMode = "normal" == this.data.gameMode ? 0 : 1, u.timecost = (new Date).getTime() - this.data.loadTime, u.avgcost = u.timecost / this.data.totalTimuNum, void wx.navigateTo({
                    url: "../twentyfour/success?params=" + JSON.stringify(u), success: function () { }
                });
            }
            a.success("回答正确"), e.setTimeout("nextTimu", (function () { c.createTimu(); }), 400);
        }
    }
    catch (t) {
        i.handle(t, "checkAnswer");
    } }, checkOperatorStatus: function (t) { var e = this.data.operatorStatus; if ("selected" == e[t])
        e[t] = "", this.setData({
            operatorStatus: e
        });
    else {
        for (var a = 0; a < 4; a++)
            e[a] = "";
        e[t] = "selected", this.setData({
            operatorStatus: e
        });
    } }, btnplus: function () { this.checkOperatorStatus(0); }, btnminus: function () { this.checkOperatorStatus(1); }, btnmulti: function () { this.checkOperatorStatus(2); }, btndivide: function () { this.checkOperatorStatus(3); }, onReady: function () { }, onShow: function () { }, onHide: function () { }, onPullDownRefresh: function () { }, onReachBottom: function () { }, getRandNum: function (t) { try {
        var e = {}, a = new Array, s = !1;
        do {
            s = !1;
            for (var n = 0; n < 4; n++)
                "normal" == t ? (a[n] = Math.round(8 * Math.random() + 1), s = !0) : (a[n] = Math.round(13 * Math.random() + 1), a[n] > 9 && (s = !0));
            e.nums = a, e.answer = this.isSolvable(a);
        } while (!s || null == e.answer);
        return e;
    }
    catch (t) {
        return i.handle(t, "getRandNum"), {
            nums: [1, 2, 3, 4], answer: "(1+2+3)*4=24"
        };
    } }, isSolvable: function (t) { try {
        var e = this.valid(t);
        return null == e || "" == e.value ? null : e.value.split("\n")[0];
    }
    catch (t) {
        return i.handle(t, "isSolvable"), null;
    } }, tb: function (t, e, a, i) { this[1] = t, this[2] = e, this[4] = a, this[8] = i; }, tdisoper: function (t, e, a, i) { this[0] = t, this[1] = e, this[2] = a, this[3] = i; }, oper: function (t, e, a) { return 3 == t ? e * a : 2 == t ? e / a : 1 == t ? parseFloat(e) + parseFloat(a) : 0 == t ? e - a : void 0; }, valid: function (t) { try {
        for (var e = new this.tdisoper("-", "+", "÷", "×"), a = new this.tb(t[0], t[1], t[2], t[3]), s = {
            value: ""
        }, n = 1; n <= 8; n *= 2)
            for (var r = 1; r <= 8; r *= 2)
                for (var o = 1; o <= 8; o *= 2)
                    for (var c = 1; c <= 8; c *= 2)
                        if (15 == (n | r | o | c))
                            for (var u = 0; u <= 3; u++)
                                for (var h = 0; h <= 3; h++)
                                    for (var l = 0; l <= 3; l++) {
                                        var d = this.oper(u, a[n], a[r]), m = this.oper(h, d, a[o]), v = (this.oper(l, m, a[c]), this.oper(l, this.oper(h, this.oper(u, a[n], a[r]), a[o]), a[c]));
                                        Math.abs(v - 24) < 1e-5 && (s.value = s.value + "((" + a[n] + e[u] + a[r] + ")" + e[h] + a[o] + ")" + e[l] + a[c] + "\n"), v = this.oper(u, a[n], this.oper(l, this.oper(h, a[r], a[o]), a[c])), Math.abs(v - 24) < 1e-5 && (s.value = s.value + a[n] + e[u] + "((" + a[r] + e[h] + a[o] + ")" + e[l] + a[c] + ")\n"), v = this.oper(l, this.oper(u, a[n], this.oper(h, a[r], a[o])), a[c]), Math.abs(v - 24) < 1e-5 && (s.value = s.value + "(" + a[n] + e[u] + "(" + a[r] + e[h] + a[o] + "))" + e[l] + a[c] + "\n"), v = this.oper(u, a[n], this.oper(h, a[r], this.oper(l, a[o], a[c]))), Math.abs(v - 24) < 1e-5 && (s.value = s.value + a[n] + e[u] + "(" + a[r] + e[h] + "(" + a[o] + e[l] + a[c] + "))\n"), v = this.oper(h, this.oper(u, a[n], a[r]), this.oper(l, a[o], a[c])), Math.abs(v - 24) < 1e-5 && (s.value = s.value + "(" + a[n] + e[u] + a[r] + ")" + e[h] + "(" + a[o] + e[l] + a[c] + ")\n");
                                    }
        return s;
    }
    catch (t) {
        return i.handle(t, "valid"), {
            value: ""
        };
    } }
});
