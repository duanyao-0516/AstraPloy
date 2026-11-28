"use strict";
var e = require("../../../@babel/runtime/helpers/objectSpread2"), t = require("../../../utils/device.js");
Page({
    data: {
        color: "#666666", items: [{
                name: 0, value: "入门", bestRecord: null
            }, {
                name: 1, value: "简单", checked: "true", bestRecord: null
            }, {
                name: 2, value: "一般", bestRecord: null
            }, {
                name: 3, value: "提高", bestRecord: null
            }, {
                name: 4, value: "困难", bestRecord: null
            }, {
                name: 5, value: "最强大脑", bestRecord: null
            }, {
                name: 6, value: "yyds", bestRecord: null
            }], deviceInfo: {}, responsiveClass: "", gridColumns: 3, btnWidth: 600, btnHeight: 100, currentStyle: "default"
    }, onLoad: function (e) { var a = this; this.name = 1; var n = t.getDeviceInfo(), i = t.calculateGridColumns(n.screenWidth, {
        mobileCols: 3, tabletCols: 4, desktopCols: 5, largeCols: 6
    }), o = 600, r = 100; n.screenWidth >= 1024 ? (o = 700, r = 120) : n.screenWidth >= 768 && (o = 650, r = 110); var s = t.getResponsiveClassNames(n), l = this.loadBestRecords(), c = wx.getStorageSync("home_style") || "default"; this.setData({
        color: e.color || this.data.color, deviceInfo: n, responsiveClass: s, gridColumns: i, btnWidth: o, btnHeight: r, items: l, currentStyle: c
    }), this.setNavigationBarStyle(c), this.orientationHandler = function (e) { a.handleOrientationChange(e); }, t.onOrientationChange(this.orientationHandler); }, setNavigationBarStyle: function (e) { "minimal" === e ? (wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#ffffff"
    }), wx.setNavigationBarTitle({
        title: ""
    })) : "night" === e ? (wx.setNavigationBarColor({
        frontColor: "#ffffff", backgroundColor: "#000000"
    }), wx.setNavigationBarTitle({
        title: "瞬间记忆"
    })) : (wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#e9f7eb"
    }), wx.setNavigationBarTitle({
        title: "瞬间记忆"
    })); }, onShow: function () { var e = wx.getStorageSync("home_style") || "default"; e !== this.data.currentStyle && (this.setData({
        currentStyle: e
    }), this.setNavigationBarStyle(e)); var t = this.loadBestRecords(); this.setData({
        items: t
    }); }, onUnload: function () { this.orientationHandler && (t.offOrientationChange(this.orientationHandler), this.orientationHandler = null); }, loadBestRecords: function () { var t = this, a = this.data.items, n = ["入门", "简单", "一般", "提高", "困难", "最强大脑", "yyds"]; return a.map((function (a, i) { var o = "immediate_record_".concat(n[i]), r = wx.getStorageSync(o), s = r ? t.formatTime(r) : null; return e(e({}, a), {}, {
        bestRecord: s, bestRecordSeconds: r || null
    }); })); }, formatTime: function (e) { if (!e || e <= 0)
        return null; var t = Math.floor(e / 60), a = e % 60; return t > 0 ? "".concat(t, "分").concat(a, "秒") : "".concat(a, "秒"); }, handleOrientationChange: function (e) { var a = t.getDeviceInfo(), n = t.calculateGridColumns(a.screenWidth, {
        mobileCols: 3, tabletCols: 4, desktopCols: 5, largeCols: 6
    }), i = 600, o = 100; a.screenWidth >= 1024 ? (i = 700, o = 120) : a.screenWidth >= 768 && (i = 650, o = 110); var r = t.getResponsiveClassNames(a); this.setData({
        deviceInfo: a, responsiveClass: r, gridColumns: n, btnWidth: i, btnHeight: o
    }); }, radioChange: function (e) { this.name = e.detail.value; }, selectDifficulty: function (t) { var a = parseInt(t.currentTarget.dataset.value); this.name = a, this.setData({
        items: this.data.items.map((function (t) { return e(e({}, t), {}, {
            checked: t.name === a
        }); }))
    }); }, beginGame: function (e) { e && e.currentTarget && void 0 !== e.currentTarget.dataset.value && (this.name = parseInt(e.currentTarget.dataset.value)), wx.navigateTo({
        url: "/pages/youxi/immediate/game/game?name=" + this.name
    }); }, onShareAppMessage: function (e) { return getApp().getShare(); }
});
