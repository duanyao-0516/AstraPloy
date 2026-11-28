"use strict";
var t = getApp(), e = require("../../utils/device.js");
Page({
    data: {
        appPlatform: "wx", showTips: !1, isiPhoneX: !1, isiPad: !1, showModal: !1, showModalWB: !1, showRizhi: !1, left: 0, right: 40, bottom: 40, bgColor: "#178526", btnList: [], powerList: [{
                title: "资料分析专项", tip: "提供实际做题中常用公式的专项练习", showItem: !1, item: [{
                        title: "填空题", tip: "根据公式填入答案", page: "/pages/ziliao/ziliao"
                    }, {
                        title: "实战题", tip: "根据题目选择答案", page: "/pages/ziliao/xuanze/index/index"
                    }]
            }], deviceInfo: {}, responsiveClass: "", currentStyle: "default", showStylePicker: !1, styleList: [{
                key: "default", name: "默认风格", icon: "🌿", desc: "绿色清新"
            }, {
                key: "minimal", name: "极简风格", icon: "⚫", desc: "黑白低调"
            }, {
                key: "night", name: "夜间模式", icon: "🌙", desc: "护眼深色"
            }], showSpringFestival: !1, showLanternFestival: !1
    }, checkSpringFestivalTime: function () { var t = new Date, e = new Date("2026-02-16T18:00:00+08:00"), a = new Date("2026-02-24T00:00:00+08:00"); return t >= e && t < a; }, checkLanternFestivalTime: function () { var t = new Date, e = new Date("2026-03-03T00:00:00+08:00"), a = new Date("2026-03-03T23:59:59+08:00"); return t >= e && t < a; }, onClickPowerInfo: function (t) { var e = t.currentTarget.dataset.index, a = this.data.powerList; a[e].showItem = !a[e].showItem, this.setData({
        powerList: a
    }); }, jumpPage: function (t) { wx.navigateTo({
        url: t.currentTarget.dataset.page
    }); }, openMeituanCoupon1: function () { wx.navigateToMiniProgram({
        appId: "wxde8ac0a21135c07d", path: "/pages/union/proxy/proxy?spreadUrl=https://u.jd.com/2OJzmSd"
    }); }, submit: function () { this.setData({
        showModal: !0, showModalWB: !1
    }); }, submitWB: function () { this.setData({
        showModalWB: !0, showModal: !1
    }); }, rizhi: function () { this.setData({
        showRizhi: !0
    }); }, preventTouchMove: function () { return !1; }, go: function () { this.setData({
        showModal: !1, showRizhi: !1, showModalWB: !1
    }); }, onLoad: function (a) { var i = this, n = t.globalData.appPlatform, o = t.globalData.isiPhoneX, s = t.globalData.isiPad, r = e.getDeviceInfo(), l = e.getResponsiveClassNames(r), c = wx.getStorageSync("home_style") || "default", h = "night" === c ? "#666666" : "#5677fc", g = this.checkSpringFestivalTime(), f = this.checkLanternFestivalTime(); this.setData({
        appPlatform: n, isiPhoneX: o, isiPad: s, animation: !0, deviceInfo: r, responsiveClass: l, currentStyle: c, bgColor: h, showSpringFestival: g, showLanternFestival: f
    }), this.setNavigationBarStyle(c), this.orientationHandler = function (t) { i.handleOrientationChange(t); }, e.onOrientationChange(this.orientationHandler); }, setNavigationBarStyle: function (t) { "minimal" === t ? (wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#ffffff"
    }), wx.setNavigationBarTitle({
        title: ""
    })) : "night" === t ? (wx.setNavigationBarColor({
        frontColor: "#ffffff", backgroundColor: "#000"
    }), wx.setNavigationBarTitle({
        title: "行测小助手"
    })) : (wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#e9f7eb"
    }), wx.setNavigationBarTitle({
        title: "行测小助手"
    })); }, onUnload: function () { this.orientationHandler && (e.offOrientationChange(this.orientationHandler), this.orientationHandler = null); }, handleOrientationChange: function (t) { var a = e.getDeviceInfo(), i = e.getResponsiveClassNames(a); this.setData({
        deviceInfo: a, responsiveClass: i
    }); }, showStylePicker: function () { this.setData({
        showStylePicker: !0
    }); }, closeStylePicker: function () { this.setData({
        showStylePicker: !1
    }); }, switchStyle: function (t) { var e = t.currentTarget.dataset.style, a = "night" === e ? "#666666" : "#5677fc"; this.setData({
        currentStyle: e, showStylePicker: !1, bgColor: a
    }), wx.setStorageSync("home_style", e), this.setNavigationBarStyle(e); }, onClick: function (t) { this.showStylePicker(); }, onReady: function () { }, onShow: function () { "function" == typeof this.getTabBar && this.getTabBar() && this.getTabBar().setData({
        selected: 0
    }); var t = wx.getStorageSync("home_style") || "default", e = "night" === t ? "#666666" : "#5677fc"; t !== this.data.currentStyle ? (this.setData({
        currentStyle: t, bgColor: e
    }), this.setNavigationBarStyle(t)) : (this.setNavigationBarStyle(this.data.currentStyle), this.setData({
        bgColor: e
    })); }, onHide: function () { }, onPullDownRefresh: function () { }, onReachBottom: function () { }, onShareAppMessage: function () { }, onButtonTap: function (t) { switch (t.currentTarget.id) {
        case "fuli":
            wx.switchTab({
                url: "/pages/usercenter/usercenter"
            });
            break;
        case "bili":
            this.setData({
                modalHidden2: !1
            });
            break;
        case "weibo": wx.navigateToMiniProgram({
            appId: "wx9074de28009e1111", path: "/pages/profile/profile?nickname=网友红领巾&objectUid=1187051904"
        });
    } }, adLoad: function () { console.log("Banner 广告加载成功"); }, adError: function (t) { console.error("Banner 广告加载失败", t); }, adClose: function () { console.log("Banner 广告关闭"); }
});
