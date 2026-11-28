"use strict";
var e = require("../../../@babel/runtime/helpers/objectSpread2"), t = require("../../../utils/device.js");
Page({
    data: {
        levels: [{
                difficulty: 6, name: "入门", bestRecord: null
            }, {
                difficulty: 7, name: "简单", bestRecord: null
            }, {
                difficulty: 8, name: "中等", bestRecord: null
            }, {
                difficulty: 9, name: "困难", bestRecord: null
            }, {
                difficulty: 10, name: "地狱", bestRecord: null
            }, {
                difficulty: 11, name: "学霸", bestRecord: null
            }, {
                difficulty: 12, name: "YYDS", bestRecord: null
            }], deviceInfo: {}, responsiveClass: "", gridColumns: 3, currentStyle: "default"
    }, onLoad: function () { var e = this, n = t.getDeviceInfo(), a = t.calculateGridColumns(n.screenWidth, {
        mobileCols: 3, tabletCols: 4, desktopCols: 5, largeCols: 6
    }), i = t.getResponsiveClassNames(n), o = this.loadBestRecords(); this.setData({
        deviceInfo: n, gridColumns: a, responsiveClass: i, levels: o
    }), this.orientationHandler = function (t) { e.handleOrientationChange(t); }, t.onOrientationChange(this.orientationHandler), this.loadCurrentStyle(); }, onShow: function () { var e = this.loadBestRecords(); this.setData({
        levels: e
    }), this.loadCurrentStyle(); }, loadCurrentStyle: function () { var e = wx.getStorageSync("home_style") || "default"; this.setData({
        currentStyle: e
    }), this.setNavigationBarStyle(e); }, setNavigationBarStyle: function (e) { "minimal" === e ? (wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#ffffff", animation: {
            duration: 300, timingFunc: "easeIn"
        }
    }), wx.setNavigationBarTitle({
        title: ""
    })) : "night" === e ? (wx.setNavigationBarColor({
        frontColor: "#ffffff", backgroundColor: "#000000", animation: {
            duration: 300, timingFunc: "easeIn"
        }
    }), wx.setNavigationBarTitle({
        title: "文字找茬"
    })) : (wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#e9f7eb", animation: {
            duration: 300, timingFunc: "easeIn"
        }
    }), wx.setNavigationBarTitle({
        title: "文字找茬"
    })); }, onUnload: function () { this.orientationHandler && (t.offOrientationChange(this.orientationHandler), this.orientationHandler = null); }, loadBestRecords: function () { return this.data.levels.map((function (t) { var n = "zhaocha_record_".concat(t.difficulty), a = wx.getStorageSync(n); return e(e({}, t), {}, {
        bestRecord: a || null
    }); })); }, handleOrientationChange: function (e) { var n = t.getDeviceInfo(), a = t.calculateGridColumns(n.screenWidth, {
        mobileCols: 3, tabletCols: 4, desktopCols: 5, largeCols: 6
    }), i = t.getResponsiveClassNames(n); this.setData({
        deviceInfo: n, gridColumns: a, responsiveClass: i
    }); }, navigateToGame: function (e) { var t = e.currentTarget.dataset.difficulty; wx.navigateTo({
        url: "/pages/youxi/zhaocha/zhaocha?difficulty=".concat(t)
    }); }
});
