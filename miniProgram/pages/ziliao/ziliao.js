"use strict";
var e = require("../../@babel/runtime/helpers/toConsumableArray"), t = require("../../utils/device.js");
Page({
    data: {
        left: 0, right: 20, bottom: 40, bgColor: "#5677fc", btnList: [], list: [{
                bgColor: "#fff", imgUrl: "/images/coupon/huaxiaozhu.png", imgHeight: 64, imgWidth: 64, text: "花小猪打车", fontSize: 34, color: "#fff"
            }], showPenModeDialog: !1, showFeedbackDialog: !1, showKeyboardLayoutDialog: !1, isQuickFeedback: wx.getStorageSync("isQuickFeedback") || !1, deviceInfo: {}, responsiveClass: "", currentStyle: "default", showAd: !1
    }, onLoad: function () { var a = this; this.setData({
        btnList: e(this.data.list)
    }); var o = t.getDeviceInfo(), i = t.getResponsiveClassNames(o), n = wx.getStorageSync("home_style") || "default", s = "night" === n ? "#666666" : "#5677fc", r = wx.getStorageSync("isPenMode") || !1, d = wx.getStorageSync("isReversedKeyboard") || !1, c = wx.getStorageSync("isQuickFeedback") || !1; this.setData({
        isPenMode: r, isReversedKeyboard: d, isQuickFeedback: c, deviceInfo: o, responsiveClass: i, currentStyle: n, bgColor: s
    }), this.setNavigationBarStyle(n), this.orientationHandler = function (e) { a.handleOrientationChange(e); }, t.onOrientationChange(this.orientationHandler), setTimeout((function () { a.setData({
        showAd: !0
    }); }), 300); }, setNavigationBarStyle: function (e) { "minimal" === e ? (wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#ffffff"
    }), wx.setNavigationBarTitle({
        title: ""
    })) : "night" === e ? (wx.setNavigationBarColor({
        frontColor: "#ffffff", backgroundColor: "#000000"
    }), wx.setNavigationBarTitle({
        title: "资料分析填空题"
    })) : (wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#e9f7eb"
    }), wx.setNavigationBarTitle({
        title: "资料分析填空题"
    })); }, handleOrientationChange: function (e) { var a = t.getDeviceInfo(), o = t.getResponsiveClassNames(a); this.setData({
        deviceInfo: a, responsiveClass: o
    }); }, switchKeyboardLayout: function (e) { var t; t = void 0 !== e.detail && void 0 !== e.detail.value ? e.detail.value : void 0 !== e.currentTarget.dataset.checked ? e.currentTarget.dataset.checked : !this.data.isReversedKeyboard, this.setData({
        isReversedKeyboard: t
    }), wx.setStorageSync("isReversedKeyboard", t); }, togglePenMode: function (e) { var t; t = void 0 !== e.detail && void 0 !== e.detail.value ? e.detail.value : void 0 !== e.currentTarget.dataset.checked ? e.currentTarget.dataset.checked : !this.data.isPenMode, this.setData({
        isPenMode: t
    }), wx.setStorageSync("isPenMode", t); }, switchFeedbackMode: function (e) { var t; t = void 0 !== e.detail && void 0 !== e.detail.value ? e.detail.value : void 0 !== e.currentTarget.dataset.checked ? e.currentTarget.dataset.checked : !this.data.isQuickFeedback, this.setData({
        isQuickFeedback: t
    }), wx.setStorageSync("isQuickFeedback", t); }, showPenModeInfo: function (e) { e && "function" == typeof e.stopPropagation && e.stopPropagation(), this.setData({
        showPenModeDialog: !0
    }); }, hidePenModeInfo: function () { this.setData({
        showPenModeDialog: !1
    }); }, showKeyboardLayoutInfo: function (e) { e && "function" == typeof e.stopPropagation && e.stopPropagation(), this.setData({
        showKeyboardLayoutDialog: !0
    }); }, hideKeyboardLayoutInfo: function () { this.setData({
        showKeyboardLayoutDialog: !1
    }); }, showFeedbackInfo: function (e) { e && "function" == typeof e.stopPropagation && e.stopPropagation(), this.setData({
        showFeedbackDialog: !0
    }); }, hideFeedbackInfo: function () { this.setData({
        showFeedbackDialog: !1
    }); }, onClick: function (e) { switch (e.detail.index) {
        case -1:
            util.toast("您点击了悬浮按钮");
            break;
        case 0: wx.navigateToMiniProgram({
            appId: "wxd98a20e429ce834b", path: "/pages/chitu/index?scene=9wjOwjA&source_id=20769jutuike123456&ref_from=dunion"
        });
    } }, onReady: function () { }, onShow: function () { var e = wx.getStorageSync("home_style") || "default", t = "night" === e ? "#666666" : "#5677fc"; e !== this.data.currentStyle ? (this.setData({
        currentStyle: e, bgColor: t
    }), this.setNavigationBarStyle(e)) : (this.setNavigationBarStyle(this.data.currentStyle), this.setData({
        bgColor: t
    })); }, onHide: function () { }, onUnload: function () { this.orientationHandler && (t.offOrientationChange(this.orientationHandler), this.orientationHandler = null); }, onPullDownRefresh: function () { }, onReachBottom: function () { }, onShareAppMessage: function () { }, opendidi: function () { wx.navigateToMiniProgram({
        appId: "wxaf35009675aa0b2a", path: "/pages/index/index?scene=mDg79Kq&source_id=20769jutuike123456"
    }); }, opengaode: function () { wx.navigateToMiniProgram({
        appId: "wxbc0cf9b963bd3550", path: "shareActivity/basic_activity/page/BasicActivityPop/BasicActivityPop?page_id=4k1Khw5X8wy&gd_from=outside_coupon_&pid=mm_1368340106_1991850209_111340650126&relationId=2813920363"
    }); }, adLoad: function () { console.log("Banner 广告加载成功"); }, adError: function (e) { console.error("Banner 广告加载失败", e); }, adClose: function () { console.log("Banner 广告关闭"); }
});
