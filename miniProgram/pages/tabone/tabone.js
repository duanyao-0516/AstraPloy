"use strict";
var a = getApp();
Page({
    data: {
        motto: {
            key: "就是你了就是你", value: "456"
        }, userInfo: {}, hasUserInfo: !1, canIUse: wx.canIUse("button.open-type.getUserInfo"), A: "", a: "", aPer: "", B: "", b: "", bPer: "", A1a: "", AA1a: "", B1b: "", BB1b: "", AB: "", A1aB1b: "", ABab1a: "", ABab1b: "", abab: "", AB1: "", BA1: ""
    }, bindViewTap: function () { wx.navigateTo({
        url: "../logs/logs"
    }); }, onLoad: function () { }, getUserInfo: function (t) { console.log(t), a.globalData.userInfo = t.detail.userInfo, this.setData({
        userInfo: t.detail.userInfo, hasUserInfo: !0
    }); }, randomNum: function (a, t) { switch (arguments.length) {
        case 1: return parseInt(Math.random() * a + 1, 10);
        case 2: return parseInt(Math.random() * (t - a + 1) + a, 10);
        default: return 0;
    } }, reflashData: function () { var a = this.data.A, t = this.data.a, e = this.data.B, n = this.data.b, s = t + "%", o = n + "%", i = a / (1 + t), r = a - a / (1 + t), u = e / (1 + n), b = e - e / (1 + n), A = a / e, B = a / (1 + t) / (e / (1 + n)), l = a / e * ((t - n) / (1 + t)), f = a / e * ((t - n) / (1 + n)), d = t + n + t * n, h = a + e, c = e - a; this.setData({
        A: a, a: t, aPer: s, B: e, b: n, bPer: o, A1a: i, AA1a: r, B1b: u, BB1b: b, AB: A, A1aB1b: B, ABab1a: l, ABab1b: f, abab: d, AB1: h, BA1: c
    }); }, setA: function (a) { this.setData({
        A: a.detail.value
    }); }, setB: function (a) { this.setData({
        B: a.detail.value
    }); }, seta: function (a) { this.setData({
        a: a.detail.value
    }); }, setb: function (a) { this.setData({
        b: a.detail.value
    }); }
});
