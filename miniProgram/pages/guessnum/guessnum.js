"use strict";
var e = require("../../utils/device.js");
Page({
    data: {
        color: "#1a3d2e", deviceInfo: {}, responsiveClass: "", btnWidth: 600, btnHeight: 100, currentStyle: "default"
    }, onLoad: function (t) { var n = this, a = wx.getStorageSync("home_style") || "default", o = e.getDeviceInfo(), i = 600, r = 100; o.screenWidth >= 1024 ? (i = 700, r = 120) : o.screenWidth >= 768 && (i = 650, r = 110); var s = e.getResponsiveClassNames(o), g = "#1a3d2e"; "minimal" === a ? g = "#333333" : "night" === a && (g = "#3d3d3d"), this.setData({
        color: t.color || g, deviceInfo: o, responsiveClass: s, btnWidth: i, btnHeight: r, currentStyle: a
    }), this.setNavigationBarStyle(a), e.onOrientationChange((function (e) { n.handleOrientationChange(e); })); }, onShow: function () { var e = wx.getStorageSync("home_style") || "default", t = "#1a3d2e"; "minimal" === e ? t = "#333333" : "night" === e && (t = "#3d3d3d"), this.setData({
        currentStyle: e, color: t
    }), this.setNavigationBarStyle(e); }, onUnload: function () { e.offOrientationChange(); }, setNavigationBarStyle: function (e) { "minimal" === e ? wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#ffffff"
    }) : "night" === e ? wx.setNavigationBarColor({
        frontColor: "#ffffff", backgroundColor: "#000000"
    }) : wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#f5f9f6"
    }); }, handleOrientationChange: function (t) { var n = e.getDeviceInfo(), a = 600, o = 100; n.screenWidth >= 1024 ? (a = 700, o = 120) : n.screenWidth >= 768 && (a = 650, o = 110); var i = e.getResponsiveClassNames(n); this.setData({
        deviceInfo: n, responsiveClass: i, btnWidth: a, btnHeight: o
    }); }, beginGame: function () { wx.navigateTo({
        url: "/pages/guessnum/game/game"
    }); }, onShareAppMessage: function (e) { return getApp().getShare(); }
});
