"use strict";
Page({
    data: {
        vibison: !1, soundison: !1, keepSCon: !1, appId: "wxa6ea6dca0a602b33", topTips: !1, tophide: !1
    }, changeWorkTime: function (e) { wx.setStorage({
        key: "workTime", data: e.detail.value
    }); }, changeRestTime: function (e) { wx.setStorage({
        key: "restTime", data: e.detail.value
    }); }, changevib: function (e) { var t = this; wx.setStorage({
        key: "vibison", data: e.detail.value
    }), 1 == e.detail.value && (this.setData({
        topTips: !0
    }), setTimeout((function () { t.setData({
        tophide: !0
    }), setTimeout((function () { t.setData({
        topTips: !1, tophide: !1
    }); }), 300); }), 1200)); }, switchSound: function (e) { wx.setStorage({
        key: "soundison", data: e.detail.value
    }); }, changeSCon: function (e) { wx.setStorage({
        key: "keepSCon", data: e.detail.value
    }); }, onLoad: function (e) { }, onReady: function () { }, onShow: function () { wx.setNavigationBarTitle({
        title: "设置"
    }), this.setData({
        workTime: wx.getStorageSync("workTime"), restTime: wx.getStorageSync("restTime"), vibison: wx.getStorageSync("vibison"), soundison: wx.getStorageSync("soundison"), keepSCon: wx.getStorageSync("keepSCon")
    }); }, onHide: function () { }, onUnload: function () { }, onPullDownRefresh: function () { }, onReachBottom: function () { }, onShareAppMessage: function () { }
});
