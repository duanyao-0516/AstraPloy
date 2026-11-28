"use strict";
var e = require("../../../../6CF61956C550F3DF0A90715157E2B0B6.js"), t = require("../../../../32B96E35C550F3DF54DF06328543B0B6.js"), n = require("../../../../utils/device.js"), i = require("../../../../utils/timer.js").timerManager, a = require("../../../../utils/loading.js").loadingManager, r = require("../../../../utils/errorHandler.js").errorHandler;
Page({
    data: {
        colors: null, list: ["", "", "", "", "", "", "", "", "", "", "", "", "", "", "", ""], min: 1, time: 0, record: "", deviceInfo: {}, responsiveClass: "", cellSize: 150, fontSize: 46
    }, onLoad: function (e) { var t = this, i = n.getDeviceInfo(), a = n.getResponsiveClassNames(i), r = 150, s = 46; i.screenWidth >= 1024 ? (r = 200, s = 60) : i.screenWidth >= 768 ? (r = 180, s = 54) : i.screenWidth < 375 && (r = 130, s = 40), this.setData({
        deviceInfo: i, responsiveClass: a, cellSize: r, fontSize: s
    }), this.orientationHandler = function (e) { t.handleOrientationChange(e); }, n.onOrientationChange(this.orientationHandler), this.showModal("玩法说明", "在30秒内按数字从小到大的顺序快速点击方格，每格得1分"); }, onReady: function () { this.showInsertAd(); }, showInsertAd: function () { wx.createInterstitialAd && setTimeout((function () { wx.createInterstitialAd({
        adUnitId: wx.gg.insertId
    }).show().catch((function (e) { })); }), 2e3); }, onUnload: function () { i.clearAll(), this.orientationHandler && (n.offOrientationChange(this.orientationHandler), this.orientationHandler = null); }, handleOrientationChange: function (e) { var t = n.getDeviceInfo(), i = n.getResponsiveClassNames(t), a = 150, r = 46; t.screenWidth >= 1024 ? (a = 200, r = 60) : t.screenWidth >= 768 ? (a = 180, r = 54) : t.screenWidth < 375 && (a = 130, r = 40), this.setData({
        deviceInfo: t, responsiveClass: i, cellSize: a, fontSize: r
    }); }, initData: function () { try {
        var n = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
        n = t.randomArray(n, n.length), this.setData({
            colors: t.randomArray(e, e.length), list: n, min: 1, record: wx.getStorageSync("dian_record")
        }), this.setTime();
    }
    catch (e) {
        r.handle(e, "initData");
    } }, showModal: function (e, t, n) { var i = this; wx.showModal({
        title: e, content: t, showCancel: !1, confirmText: n || "马上开始", success: function (e) { e.confirm && i.initData(); }
    }); }, selNum: function (e) { try {
        var n = e.currentTarget.dataset.num, i = e.currentTarget.dataset.index;
        if (n == this.data.min) {
            var a = Object.assign([], this.data.list);
            a[i] = this.data.min + a.length, this.data.min % 10 == 0 && (a = t.randomArray(a, a.length)), this.data.min++, this.setData({
                list: a, min: this.data.min
            });
        }
    }
    catch (e) {
        r.handle(e, "selNum");
    } }, setTime: function () { var e = this, t = 0; i.setInterval("gameTimer", (function () { if (t += .5, t = parseFloat(t.toFixed(1)), e.setData({
        time: t
    }), t >= 30) {
        i.clearInterval("gameTimer");
        var n = e.data.min - 1;
        e.showModal("时间到", "在30秒内你完成了" + n + "分", "重新开始"), n > (wx.getStorageSync("dian_record") || 0) && (wx.setStorageSync("dian_record", n), a.success("新纪录！"));
    } }), 500); }, onShareAppMessage: function () { return getApp().getShare(); }
});
