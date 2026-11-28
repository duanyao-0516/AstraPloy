"use strict";
var e, t = require("../../@babel/runtime/helpers/defineProperty"), o = require("../../@babel/runtime/helpers/toConsumableArray"), i = require("../../utils/device.js");
Page((t(e = {
    data: {
        left: 0, right: 40, bottom: 40, bgColor: "#5677fc", btnList: [], list: [{
                bgColor: "#fff", imgUrl: "/images/coupon/didi.png", imgHeight: 64, imgWidth: 64, text: "滴滴红包", fontSize: 34, color: "#fff"
            }], deviceInfo: {}, gridColumns: 3, responsiveClass: "", isLoading: !0, currentStyle: "default"
    }, onLoad: function (e) { var t = this, n = i.getDeviceInfo(), a = i.calculateGridColumns(n.screenWidth, {
        mobileCols: 3, tabletCols: 4, desktopCols: 5, largeCols: 6
    }), s = i.getResponsiveClassNames(n), r = wx.getStorageSync("home_style") || "default"; this.setData({
        btnList: o(this.data.list), deviceInfo: n, gridColumns: a, responsiveClass: s, isLoading: !1, currentStyle: r
    }), this.setNavigationBarStyle(r), i.onOrientationChange((function (e) { t.handleOrientationChange(e); })); }, setNavigationBarStyle: function (e) { "minimal" === e ? (wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#ffffff"
    }), wx.setNavigationBarTitle({
        title: ""
    })) : "night" === e ? (wx.setNavigationBarColor({
        frontColor: "#ffffff", backgroundColor: "#000000"
    }), wx.setNavigationBarTitle({
        title: "思维能力训练"
    })) : (wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#e9f7eb"
    }), wx.setNavigationBarTitle({
        title: "思维能力训练"
    })); }, onShow: function () { var e = wx.getStorageSync("home_style") || "default"; e !== this.data.currentStyle && (this.setData({
        currentStyle: e
    }), this.setNavigationBarStyle(e)); }, onUnload: function () { i.offOrientationChange(); }, handleOrientationChange: function (e) { var t = i.getDeviceInfo(), o = i.calculateGridColumns(t.screenWidth, {
        mobileCols: 3, tabletCols: 4, desktopCols: 5, largeCols: 6
    }), n = i.getResponsiveClassNames(t); this.setData({
        deviceInfo: t, gridColumns: o, responsiveClass: n
    }); }, onClick: function (e) { switch (e.detail.index) {
        case -1:
            util.toast("您点击了悬浮按钮");
            break;
        case 0: wx.navigateToMiniProgram({
            appId: "wxaf35009675aa0b2a", path: "/webx/entry/block-prevention?scene=YQwoRwR&source_id=20769jutuike123456&ref_from=dunion"
        });
    } }, onReady: function () { }
}, "onShow", (function () { })), t(e, "onHide", (function () { })), t(e, "onUnload", (function () { })), t(e, "onPullDownRefresh", (function () { })), t(e, "onReachBottom", (function () { })), t(e, "onShareAppMessage", (function () { })), t(e, "openKdy", (function () { wx.navigateToMiniProgram({
    appId: "wx89752980e795bfde", path: "/pages/movie/cinemas?pub_id=20769&sid=123456&source=jutuike"
}); })), e));
