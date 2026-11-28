"use strict";
var e = require("../../utils/device.js");
Page({
    data: {
        color: "#666", items: [{
                name: 1, value: "初级"
            }, {
                name: 2, value: "中级", checked: "true"
            }, {
                name: 3, value: "高级"
            }, {
                name: 4, value: "骨灰级"
            }], deviceInfo: {}, responsiveClass: "", containerPadding: 40, btnWidth: 600, btnHeight: 100, currentStyle: "default"
    }, onLoad: function (t) { var a = this; this.name = 2; var n = wx.getStorageSync("home_style") || "default", o = e.getDeviceInfo(), i = 40, r = 600, s = 100; o.screenWidth >= 1024 ? (i = 80, r = 700, s = 120) : o.screenWidth >= 768 && (i = 60, r = 650, s = 110); var l = e.getResponsiveClassNames(o); this.setData({
        color: t.color || this.data.color, deviceInfo: o, responsiveClass: l, containerPadding: i, btnWidth: r, btnHeight: s, currentStyle: n
    }), this.setNavigationBarStyle(n), e.onOrientationChange((function (e) { a.handleOrientationChange(e); })); }, onShow: function () { var e = wx.getStorageSync("home_style") || "default"; this.setData({
        currentStyle: e
    }), this.setNavigationBarStyle(e); }, setNavigationBarStyle: function (e) { "minimal" === e ? wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#ffffff"
    }) : "night" === e ? wx.setNavigationBarColor({
        frontColor: "#ffffff", backgroundColor: "#000000"
    }) : wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#e9f7eb"
    }); }, onUnload: function () { e.offOrientationChange(); }, handleOrientationChange: function (t) { var a = e.getDeviceInfo(), n = 40, o = 600, i = 100; a.screenWidth >= 1024 ? (n = 80, o = 700, i = 120) : a.screenWidth >= 768 && (n = 60, o = 650, i = 110); var r = e.getResponsiveClassNames(a); this.setData({
        deviceInfo: a, responsiveClass: r, containerPadding: n, btnWidth: o, btnHeight: i
    }); }, radioChange: function (e) { this.name = e.detail.value; }, beginGame: function (e) { e && e.currentTarget && e.currentTarget.dataset.level && (this.name = e.currentTarget.dataset.level), wx.navigateTo({
        url: "/pages/shudu/game/game?name=" + this.name
    }); }, onShareAppMessage: function (e) { return getApp().getShare(); }
});
