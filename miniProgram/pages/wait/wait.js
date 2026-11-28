"use strict";
var n;
Page({
    data: {
        second: 5
    }, onLoad: function (o) { n = o.tihao, function o(t) { var a = t.data.second; if (0 == a)
        return wx.navigateTo({
            url: "/pages/calc/calc?tihao=" + n
        }), void clearTimeout(e); var e = setTimeout((function () { t.setData({
        second: a - 1
    }), o(t); }), 1e3); }(this); }, onReady: function () { }, onShow: function () { }, onHide: function () { }, onUnload: function () { }, onPullDownRefresh: function () { }, onReachBottom: function () { }, onShareAppMessage: function () { }
});
