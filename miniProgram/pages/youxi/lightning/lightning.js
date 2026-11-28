"use strict";
var t = require("../../../@babel/runtime/helpers/defineProperty"), e = require("../../../@babel/runtime/helpers/toConsumableArray"), r = require("../../../utils/device.js");
Page({
    data: {
        gameStarted: !1, level: 1, currentNumber: 0, currentDisplayNumber: "", leftNumber: "", rightNumber: "", numbers: [], leftNumbers: [], rightNumbers: [], showAnswerInput: !1, showResult: !1, userAnswer: "", leftAnswer: "", rightAnswer: "", correctSum: 0, correctLeftSum: 0, correctRightSum: 0, showNumberAnimation: !1, startTime: 0, endTime: 0, usedTime: "", hasSubmitted: !1, showKeyboard: !1, currentInputType: "", isKeyboardSwitching: !1, bestRecords: [], deviceInfo: {}, responsiveClass: "", gridColumns: 3, currentStyle: "default"
    }, onLoad: function () { var t = this; this.loadBestRecords(); var e = r.getDeviceInfo(), a = r.calculateGridColumns(e.screenWidth, {
        mobileCols: 3, tabletCols: 3, desktopCols: 4, largeCols: 4
    }), s = r.getResponsiveClassNames(e); this.setData({
        deviceInfo: e, responsiveClass: s, gridColumns: a
    }), r.onOrientationChange((function (e) { t.handleOrientationChange(e); })), this.loadCurrentStyle(); }, onShow: function () { this.loadCurrentStyle(); }, loadCurrentStyle: function () { var t = wx.getStorageSync("home_style") || "default"; this.setData({
        currentStyle: t
    }), this.setNavigationBarStyle(t); }, setNavigationBarStyle: function (t) { "minimal" === t ? (wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#ffffff", animation: {
            duration: 300, timingFunc: "easeIn"
        }
    }), wx.setNavigationBarTitle({
        title: ""
    })) : "night" === t ? (wx.setNavigationBarColor({
        frontColor: "#ffffff", backgroundColor: "#000000", animation: {
            duration: 300, timingFunc: "easeIn"
        }
    }), wx.setNavigationBarTitle({
        title: "闪电心算"
    })) : (wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#e9f7eb", animation: {
            duration: 300, timingFunc: "easeIn"
        }
    }), wx.setNavigationBarTitle({
        title: "闪电心算"
    })); }, onUnload: function () { r.offOrientationChange(); }, handleOrientationChange: function (t) { var e = r.getDeviceInfo(), a = r.calculateGridColumns(e.screenWidth, {
        mobileCols: 3, tabletCols: 3, desktopCols: 4, largeCols: 4
    }), s = r.getResponsiveClassNames(e); this.setData({
        deviceInfo: e, responsiveClass: s, gridColumns: a
    }); }, loadBestRecords: function () { var t = wx.getStorageSync("lightning_best_records") || new Array(9).fill(null); this.setData({
        bestRecords: t
    }); }, saveBestRecord: function (t, e) { var r = this.data.bestRecords, a = t - 1; (!r[a] || e < r[a].time) && (r[a] = {
        level: t, time: e, timeDisplay: this.formatTime(e)
    }, wx.setStorageSync("lightning_best_records", r), this.setData({
        bestRecords: r
    }), wx.showToast({
        title: "新纪录！", icon: "success"
    })); }, formatTime: function (t) { var e = Math.floor(t / 6e4), r = (t % 6e4 / 1e3).toFixed(1); return e > 0 ? "".concat(e, "分").concat(r, "秒") : "".concat(r, "秒"); }, startGame: function (t) { var e = parseInt(t.currentTarget.dataset.level); this.setData({
        gameStarted: !0, level: e, currentNumber: 0, numbers: [], leftNumbers: [], rightNumbers: [], showAnswerInput: !1, showResult: !1, startTime: Date.now(), hasSubmitted: !1
    }), this.generateNextNumber(); }, generateNextNumber: function () { var t = this, r = this.data.level, a = 0; this.data.showNumberAnimation || (this.setData({
        showNumberAnimation: !0
    }), setTimeout((function () { if (r <= 3) {
        var s = r, n = Math.pow(10, s) - 1;
        a = Math.floor(Math.random() * n) + 1;
    }
    else if (r <= 6) {
        var i = r - 3, o = Math.pow(10, i) - 1;
        a = Math.floor(Math.random() * o) + 1, Math.random() < .5 && (a = -a);
    } if (r < 7)
        t.setData({
            currentNumber: t.data.currentNumber + 1, currentDisplayNumber: a, numbers: [].concat(e(t.data.numbers), [a]), showNumberAnimation: !1
        });
    else {
        var u = r - 6, h = Math.pow(10, u) - 1, c = Math.floor(Math.random() * h) + 1, l = Math.floor(Math.random() * h) + 1;
        t.setData({
            currentNumber: t.data.currentNumber + 1, leftNumber: c, rightNumber: l, leftNumbers: [].concat(e(t.data.leftNumbers), [c]), rightNumbers: [].concat(e(t.data.rightNumbers), [l]), showNumberAnimation: !1
        });
    } }), 300)); }, nextNumber: function () { this.data.showAnswerInput || this.data.showResult || (this.data.currentNumber >= 10 ? this.showAnswerInput() : this.data.showNumberAnimation || this.generateNextNumber()); }, showAnswerInput: function () { this.data.level < 7 ? this.setData({
        correctSum: this.data.numbers.reduce((function (t, e) { return t + e; }), 0)
    }) : this.setData({
        correctLeftSum: this.data.leftNumbers.reduce((function (t, e) { return t + e; }), 0), correctRightSum: this.data.rightNumbers.reduce((function (t, e) { return t + e; }), 0)
    }), this.setData({
        showAnswerInput: !0, currentDisplayNumber: "", leftNumber: "", rightNumber: ""
    }); }, showKeyboard: function (t) { var e = this; if (!this.data.hasSubmitted) {
        var r = t.currentTarget.dataset.type || "single", a = "", s = "当前输入";
        this.data.level < 7 || "single" === r ? (a = this.data.userAnswer, s = "当前输入") : "left" === r ? (a = this.data.leftAnswer, s = "当前输入左列") : "right" === r && (a = this.data.rightAnswer, s = "当前输入右列"), this.data.showKeyboard && r !== this.data.currentInputType ? (this.setData({
            isKeyboardSwitching: !0, currentInputType: r, currentInputValue: a, currentInputLabel: s
        }), setTimeout((function () { e.setData({
            isKeyboardSwitching: !1
        }); }), 300)) : this.setData({
            showKeyboard: !0, currentInputType: r, currentInputValue: a, currentInputLabel: s
        });
    } }, hideKeyboard: function () { this.setData({
        showKeyboard: !1
    }); }, onMaskTap: function (t) { this.data.showKeyboard && this.hideKeyboard(); }, getCurrentInputValue: function () { var t = this.data.level, e = this.data.currentInputType; return t < 7 || "single" === e ? this.data.userAnswer : "left" === e ? this.data.leftAnswer : "right" === e ? this.data.rightAnswer : ""; }, getCurrentInputLabel: function () { var t = this.data.level, e = this.data.currentInputType; return t < 7 || "single" === e ? "当前输入" : "left" === e ? "当前输入左列" : "right" === e ? "当前输入右列" : "当前输入"; }, onKeyPress: function (e) { var r, a = e.currentTarget.dataset.key, s = this.data.level, n = this.data.currentInputType, i = "", o = ""; s < 7 || "single" === n ? (i = this.data.userAnswer, o = "userAnswer") : "left" === n ? (i = this.data.leftAnswer, o = "leftAnswer") : "right" === n && (i = this.data.rightAnswer, o = "rightAnswer"), "←" === a ? i.length > 0 && (i = i.slice(0, -1)) : "±" === a ? i = "" === i ? "-" : i.startsWith("-") ? i.slice(1) : "-" + i : i += a, this.setData((t(r = {}, o, i), t(r, "currentInputValue", i), r)); }, checkAnswer: function () { var t = this.data.level, e = !1, r = !1, a = !1, s = Date.now() - this.data.startTime, n = this.formatTime(s); if (t < 7 ? e = parseInt(this.data.userAnswer) === this.data.correctSum : (r = parseInt(this.data.leftAnswer) === this.data.correctLeftSum, a = parseInt(this.data.rightAnswer) === this.data.correctRightSum, e = r && a), e)
        this.saveBestRecord(t, s), wx.showToast({
            title: "答对了！", icon: "success"
        });
    else {
        var i = "";
        i = t < 7 ? "正确答案是：".concat(this.data.correctSum, "\n用时：").concat(n) : "正确答案是：\n左边：".concat(this.data.correctLeftSum, "\n右边：").concat(this.data.correctRightSum, "\n用时：").concat(n), wx.showModal({
            title: "答错了", content: i, showCancel: !1
        });
    } this.setData({
        showResult: !0, hasSubmitted: !0, showKeyboard: !1, usedTime: n, isCorrect: e, isLeftCorrect: r, isRightCorrect: a
    }); }, restartGame: function () { this.setData({
        currentNumber: 0, currentDisplayNumber: "", leftNumber: "", rightNumber: "", numbers: [], leftNumbers: [], rightNumbers: [], showAnswerInput: !1, showResult: !1, userAnswer: "", leftAnswer: "", rightAnswer: "", startTime: Date.now(), hasSubmitted: !1
    }), this.generateNextNumber(); }, backToSelect: function () { this.setData({
        gameStarted: !1, currentNumber: 0, numbers: [], leftNumbers: [], rightNumbers: [], showAnswerInput: !1, showResult: !1, userAnswer: "", leftAnswer: "", rightAnswer: ""
    }); }
});
