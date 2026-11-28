"use strict";
var t = require("../../../utils/device.js");
Page({
    data: {
        color: "#1a3d2e", deviceInfo: {}, responsiveClass: "", btnWidth: 600, btnHeight: 100, currentStyle: "default"
    }, onLoad: function (e) { var n = this, a = t.getDeviceInfo(), i = 600, o = 100; a.screenWidth >= 1024 ? (i = 700, o = 120) : a.screenWidth >= 768 && (i = 650, o = 110); var r = t.getResponsiveClassNames(a); this.setData({
        color: e.color || this.data.color, deviceInfo: a, responsiveClass: r, btnWidth: i, btnHeight: o
    }), t.onOrientationChange((function (t) { n.handleOrientationChange(t); })), this.loadCurrentStyle(); }, onShow: function () { this.loadCurrentStyle(); }, loadCurrentStyle: function () { var t = wx.getStorageSync("home_style") || "default"; this.setData({
        currentStyle: t
    }); var e = "#1a3d2e"; "minimal" === t ? e = "#333333" : "night" === t && (e = "#3d3d3d"), this.setData({
        color: e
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
        title: "滚动舒尔特"
    })) : (wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#e9f7eb", animation: {
            duration: 300, timingFunc: "easeIn"
        }
    }), wx.setNavigationBarTitle({
        title: "滚动舒尔特"
    })); }, onUnload: function () { t.offOrientationChange(); }, handleOrientationChange: function (e) { var n = t.getDeviceInfo(), a = 600, i = 100; n.screenWidth >= 1024 ? (a = 700, i = 120) : n.screenWidth >= 768 && (a = 650, i = 110); var o = t.getResponsiveClassNames(n); this.setData({
        deviceInfo: n, responsiveClass: o, btnWidth: a, btnHeight: i
    }); }, beginGame: function () { wx.navigateTo({
        url: "/pages/youxi/memory/game/game"
    }); }, onShareAppMessage: function (t) { return getApp().getShare(); }
});
