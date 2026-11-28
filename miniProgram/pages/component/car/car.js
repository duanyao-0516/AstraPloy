"use strict";
var a = getApp();
Page({
    data: {
        motto: {
            key: "就是你了就是你", value: "456"
        }, userInfo: {}, hasUserInfo: !1, canIUse: wx.canIUse("button.open-type.getUserInfo"), A: "", a: "", aPer: "", B: "", b: "", bPer: "", A1a: "", AA1a: "", B1b: "", BB1b: "", AB: "", A1aB1b: "", ABab1a: "", ABab1b: "", abab: "", AB1: "", BA1: "", ABr3: "", BAr4: ""
    }, bindViewTap: function () { wx.navigateTo({
        url: "../logs/logs"
    }); }, onLoad: function () { }, getUserInfo: function (t) { console.log(t), a.globalData.userInfo = t.detail.userInfo, this.setData({
        userInfo: t.detail.userInfo, hasUserInfo: !0
    }); }, randomNum: function (a, t) { switch (arguments.length) {
        case 1: return parseInt(Math.random() * a + 1, 10);
        case 2: return parseInt(Math.random() * (t - a + 1) + a, 10);
        default: return 0;
    } }, reflashData: function () { var a = parseFloat(this.data.A), t = this.data.a, e = parseFloat(this.data.B), o = this.data.b, s = t, n = o, i = a / (1 + t / 100), r = a - a / (1 + t / 100), d = e / (1 + o / 100), A = e - e / (1 + o / 100), u = 100 * a / e, B = 100 * a / (1 + t / 100) / (e / (1 + o / 100)), b = 100 * a / e * ((t / 100 - o / 100) / (1 + t / 100)), l = (t - o) / (1 + o / 100), f = 100 * (t / 100 + o / 100 + t / 100 * o / 100), h = i + d, c = d - i, x = 100 * ((a + e) / (i + d) - 1), F = 100 * ((e - a) / (d - i) - 1); this.setData({
        A: a, a: t, aPer: s, B: e, b: o, bPer: n, A1a: i.toFixed(2), AA1a: r.toFixed(2), B1b: d.toFixed(2), BB1b: A.toFixed(2), AB: u.toFixed(2), A1aB1b: B.toFixed(2), ABab1a: b.toFixed(2), ABab1b: l.toFixed(2), abab: f.toFixed(2), AB1: h.toFixed(2), BA1: c.toFixed(2), ABr3: x.toFixed(2), BAr4: F.toFixed(2)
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
