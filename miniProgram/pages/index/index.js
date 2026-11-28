"use strict";
var e = require("../../utils/device.js");
Page({
    data: {
        version: "v1.0.6", appPlatform: "wx", showTips: !1, isiPhoneX: !1, isiPad: !1, deviceInfo: {}, responsiveClass: "", gridColumns: 3, btnHeight: 140, currentStyle: "default"
    }, onLoad: function (a) { var t = this, i = getApp().globalData.appPlatform, n = getApp().globalData.isiPhoneX, o = getApp().globalData.isiPad, s = e.getDeviceInfo(), r = e.calculateGridColumns(s.screenWidth, {
        mobileCols: 3, tabletCols: 3, desktopCols: 4, largeCols: 5
    }), l = 140; s.screenWidth >= 1024 ? l = 180 : s.screenWidth >= 768 && (l = 160); var g = e.getResponsiveClassNames(s), p = wx.getStorageSync("home_style") || "default"; this.setData({
        appPlatform: i, isiPhoneX: n, isiPad: o, deviceInfo: s, gridColumns: r, btnHeight: l, responsiveClass: g, currentStyle: p
    }), this.setNavigationBarStyle(p), e.onOrientationChange((function (e) { t.handleOrientationChange(e); })); }, onUnload: function () { e.offOrientationChange(); }, setNavigationBarStyle: function (e) { "minimal" === e ? (wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#ffffff"
    }), wx.setNavigationBarTitle({
        title: ""
    })) : "night" === e ? (wx.setNavigationBarColor({
        frontColor: "#ffffff", backgroundColor: "#000000"
    }), wx.setNavigationBarTitle({
        title: "舒尔特方格"
    })) : (wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#e9f7eb"
    }), wx.setNavigationBarTitle({
        title: "舒尔特方格"
    })); }, onShow: function () { var e = wx.getStorageSync("home_style") || "default"; e !== this.data.currentStyle && (this.setData({
        currentStyle: e
    }), this.setNavigationBarStyle(e)), wx.getStorageSync("isFirst") || (this.setData({
        showTips: !0
    }), wx.setStorage({
        key: "isFirst", data: "true"
    })); }, handleOrientationChange: function (a) { var t = e.getDeviceInfo(), i = e.calculateGridColumns(t.screenWidth, {
        mobileCols: 3, tabletCols: 3, desktopCols: 4, largeCols: 5
    }), n = 140; t.screenWidth >= 1024 ? n = 180 : t.screenWidth >= 768 && (n = 160); var o = e.getResponsiveClassNames(t); this.setData({
        deviceInfo: t, gridColumns: i, btnHeight: n, responsiveClass: o
    }); }, onReady: function () { }, onHide: function () { }, onPullDownRefresh: function () { }, onReachBottom: function () { }, onShareAppMessage: function () { return {
        title: "舒尔特方格", path: "/pages/index/index", imageUrl: ""
    }; }, onButtonTap: function (e) { switch (e.currentTarget.id) {
        case "btnHelp":
            this.setData({
                showTips: !1
            });
            break;
        case "btn":
            var a = e.currentTarget.dataset.level;
            wx.navigateTo({
                url: "/pages/game/game?level=" + a
            });
            break;
        case "btnScore":
            wx.navigateTo({
                url: "/pages/score/score"
            });
            break;
        case "btnTips":
            var t = getApp(), i = -1;
            t && t.globalData.userInfo && t.globalData.userInfo.id && (i = t.globalData.userInfo.id), wx.navigateToMiniProgram({
                appId: "wx25aa8aec4f3e11f9", path: "/pages/like/like?appname=SchulteGrid&userid=" + i + "&text=衷心希望舒尔特方格练习能帮助您改善专注力。"
            });
            break;
        case "btnPinYin":
            wx.navigateToMiniProgram({
                appId: "wx18bf6772cb0c2b3a", path: "/pages/splash/splash"
            });
            break;
        case "btn24Game":
            wx.navigateToMiniProgram({
                appId: "wx3dee2ec6b1b4e967", path: "/pages/index/index"
            });
            break;
        case "btnShiZi":
            wx.navigateToMiniProgram({
                appId: "wx36004311e73264da", path: "/pages/splash/splash"
            });
            break;
        case "btnZiDian": wx.navigateToMiniProgram({
            appId: "wxf1fd4128cda5757b", path: "/pages/splash/splash"
        });
    } }
});
