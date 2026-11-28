"use strict";
getApp();
Page({
    data: {
        screenHeight: 500, requestObj: {}, stars: -1, score: "", maskStatus: "none", tixingTitle: "", timecost: 0, configs: []
    }, onLoad: function (t) { wx.getSystemInfoSync().windowHeight; var e = JSON.parse(t.params), s = (e.timecost / 1e3).toFixed(1); this.setData({
        requestObj: e, tixingTitle: e.title, timecost: s
    }); }, btnHome: function () { wx.switchTab({
        url: "/pages/home/home"
    }); }, btnagain: function () { wx.navigateTo({
        url: "/pages/twentyfour/index"
    }); }, openRule: function () { this.setData({
        maskStatus: "block"
    }); }, closeMask: function () { this.setData({
        maskStatus: "none"
    }); }, onShareAppMessage: function () { return {
        title: "24点", desc: "口算天天练，进步看得见！", path: "/pages/home/home"
    }; }
});
