"use strict";
function t(t) { return t < 10 ? "0" + t : t + ""; }
function a(e) { var o = e.data.seconds; o > 21599 ? e.setData({
    time: "6小时，不想继续了gg"
}) : 1 == e.data.status && (setTimeout((function () { e.setData({
    seconds: o + 1
}), a(e); }), 1e3), function (a) { var e = 0, o = 0, n = a.data.seconds; n < 60 || (n < 3600 ? (e = parseInt(n / 60), n %= 60) : (e = parseInt(n / 60), n %= 60, o = parseInt(e / 60), e %= 60)), a.setData({
    time: t(o) + ":" + t(e) + ":" + t(n)
}); }(e)); }
function e(t) { t.data.timebegin = new Date, t.data.status = 1, t.data.seconds < 600 && (t.data.cost = 1); }
function o(t) { var a = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25]; a = function (t) { for (var a, e, o = t.length, n = o, s = new Array, c = 0; c < n; c++)
    a = Math.random() * o | 0, s[c] = t[a], e = t[a], t[a] = t[o - 1], t[o - 1] = e, o--; return s; }(a), console.log(a); for (var e = a.length, o = e % 5 == 0 ? e / 5 : Math.floor(e / 5 + 1), n = [], s = 0; s < o; s++) {
    var c = a.slice(5 * s, 5 * s + 5);
    n.push(c);
} console.log(n), t.setData({
    mimeMap: n, score: 0, seconds: 0
}); }
Page({
    data: {
        seconds: 0, time: "00:00:00", cost: 0, maxScore: wx.getStorageSync("maxScore") || 999, mimeMap: [[1, 2, 3, 4, 5], [6, 7, 8, 9, 10], [11, 12, 13, 14, 15]], sx25: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25], rndInt: [], status: 0, score: 0, timebegin: 0
    }, x: 0, y: 0, onLoad: function (t) { o(this), e(this), a(this); }, onReady: function () { }, onShow: function () { }, onHide: function () { }, onUnload: function () { }, onPullDownRefresh: function () { }, onReachBottom: function () { }, onShareAppMessage: function () { }, digGold: function (t) { if (this.x = parseInt(t.target.dataset.x), this.y = parseInt(t.target.dataset.y), this.value = parseInt(t.target.dataset.value), console.log(this.x, this.y, this.value, this.data.score), this.value - this.data.score == 1 && (console.log(this.data.score), this.reportMyChoice(this.value), 25 == this.value)) {
        this.setData({
            status: 0
        });
        var a = ((new Date).getTime() - this.data.timebegin.getTime()) / 1e3;
        console.log(a), this.modalcnt(a, this);
        var e = Math.min(a, this.data.maxScore);
        wx.setStorageSync("maxScore", e), this.data.maxScore = e, console.log(e);
    } }, reportMyChoice: function (t) { this.setData({
        score: this.value
    }), console.log(this.value); }, modalcnt: function (t, n) { wx.showModal({
        title: "游戏结束", cancelText: "返回", confirmText: "再来", content: t < n.data.maxScore ? "新记录！！你的时间：" + t : "你的时间：" + t + " 秒，最高记录：" + n.data.maxScore + " 秒", success: function (t) { t.confirm ? (console.log("用户点击确定"), o(n), e(n), a(n)) : t.cancel && (console.log("用户点击取消"), n.goBack()); }
    }); }, goBack: function () { wx.navigateBack({
        url: "/pages/home/home"
    }); }
});
