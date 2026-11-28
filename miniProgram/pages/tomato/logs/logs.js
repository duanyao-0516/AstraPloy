"use strict";
require("../../../utils/util.js");
var t = require("../../../utils/wxcharts.js"), e = (getApp(), null), o = 0, n = 0, a = 0;
Page({
    data: {
        logs: [], lognum: "", modalHidden: !0, toastHidden: !0
    }, onShow: function () { this.setData({
        lognum: wx.getStorageSync("lognum")
    }), wx.setNavigationBarTitle({
        title: "任务记录"
    }), this.getLogs(); var i = 320; try {
        i = wx.getSystemInfoSync().windowWidth;
    }
    catch (t) {
        console.error("获取屏幕尺寸失败");
    } (e = new t({
        animation: !0, canvasId: "ringCanvas", type: "ring", extra: {
            ringWidth: 20, pie: {
                offsetAngle: -45
            }
        }, title: {
            name: o / 2, color: "#7cb5ec", fontSize: 25
        }, subtitle: {
            name: "专注次数", color: "#666666", fontSize: 15
        }, series: [{
                name: "work", data: n / 2, stroke: !0, color: "#3596f1"
            }, {
                name: "rest", data: a / 2, stroke: !1, color: "#0fc975"
            }], disablePieStroke: !0, width: i, height: 170, dataLabel: !1, legend: !1, background: "#f5f5f5", padding: 0
    })).addEventListener("renderComplete", (function () { console.log("ringChar绘图完成"); })), setTimeout((function () { e.stopAnimation(); }), 500); }, getLogs: function () { var t = wx.getStorageSync("logs"), e = 0; n = 0, a = 0, t && t.forEach((function (t, o, i) { t.startTime = new Date(t.startTime).toLocaleString(), "work" == t.type && n++, "rest" == t.type && a++, e += t.keepTime; })), o = t.length, wx.setStorageSync("lognum", o), this.setData({
        logs: t, totalTime: e
    }); }, onLoad: function () { }, onHide: function () { }, switchModal: function () { this.setData({
        modalHidden: !this.data.modalHidden
    }), o = 0, n = 0, a = 0; }, hideToast: function () { this.setData({
        toastHidden: !0
    }); }, clearLog: function (t) { wx.setStorageSync("logs", []), this.switchModal(), this.setData({
        toastHidden: !1
    }), this.getLogs(), wx.vibrateShort(); }, goposter: function () { this.data.worknum, wx.navigateTo({
        url: "/pages/poster/poster?lognum=".concat(o)
    }); }, onShareAppMessage: function (t) { if ("button" === t.from)
        return console.log(t.target), {
            title: "管理时间，保持专注！让自律成为习惯！", path: "/pages/index/index", imageUrl: "/image/share.jpg"
        }; }, onShareTimeline: function (t) { return {
        title: "管理时间，保持专注，让自律成为习惯！", query: {}, imageUrl: "/image/about.png"
    }; }
});
