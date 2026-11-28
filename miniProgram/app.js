"use strict";
var e, o, n = require("@babel/runtime/helpers/defineProperty"), a = require("45773FD02F34A5DF231157D77968C0B0.js"), t = require("6E8AAE802F34A5DF08ECC6873E58C0B0.js"), s = 30, r = 5;
App((o = {
    onLaunch: function () { var e = this, o = wx.getStorageSync("logs") || []; o.unshift(Date.now()), wx.setStorageSync("logs", o), wx.login({
        success: function (e) { }
    }), wx.getSetting({
        success: function (o) { o.authSetting["scope.userInfo"] && wx.getUserInfo({
            success: function (o) { e.globalData.userInfo = o.userInfo, e.userInfoReadyCallback && e.userInfoReadyCallback(o); }
        }); }
    }); }, getUserInfo: function (e) { var o = this; this.globalData.userInfo ? "function" == typeof e && e(this.globalData.userInfo) : wx.login({
        success: function () { wx.getUserInfo({
            success: function (n) { o.globalData.userInfo = n.userInfo, "function" == typeof e && e(o.globalData.userInfo); }
        }); }
    }); }, globalData: (e = {
        userInfo: null, gtotal: "10", gpracticeMode: "fast", gfastCheck: "checked", gnormalCheck: "", gmodeMaskStatus: "none", appPlatform: "wx", isiPhoneX: !1, isiPad: !1, sessionKey: ""
    }, n(e, "userInfo", null), n(e, "token", null), n(e, "isLogining", !1), n(e, "onTokenGot", []), n(e, "onUserInfoGot", []), e)
}, n(o, "onLaunch", (function () { var e = wx.getStorageSync("workTime"), o = wx.getStorageSync("restTime"); e || wx.setStorage({
    key: "workTime", data: s
}), o || wx.setStorage({
    key: "restTime", data: r
}); var n = this; wx.getSystemInfo({
    success: function (e) { var o = e.model; -1 != o.search("iPhone X") || -1 != o.search("iPhone 11") || -1 != o.search("<iPhone13,2>") || -1 != o.search("<iPhone13,3>") || -1 != o.search("<iPhone13,4>") ? n.globalData.isiPhoneX = !0 : n.globalData.isiPhoneX = !1, -1 != o.search("iPad") || e.screenHeight / e.screenWidth <= 1.5 ? n.globalData.isiPad = !0 : n.globalData.isiPad = !1, e.AppPlatform && "qq" == e.AppPlatform ? n.globalData.appPlatform = "qq" : n.globalData.appPlatform = "wx"; }
}), this.login(); })), n(o, "login", (function () { var e = this; e.globalData.isLogining || (e.globalData.isLogining = !0, wx.login({
    success: function (o) { var n = o.code, t = e.globalData.appPlatform; a("/login", {
        code: n, app_name: "SchulteGrid", app_platform: t
    }).then((function (o) { var n = o.token, a = o.user, t = o.sessionKey; e.globalData.token = n, e.globalData.userInfo = a, e.globalData.sessionKey = t, e.triggerToken(!0), e.globalData.isLogining = !1; })).catch((function (o) { e.triggerToken(!1), e.globalData.isLogining = !1; })); }
})); })), n(o, "triggerToken", (function (e) { for (; this.globalData.onTokenGot.length > 0;)
    this.globalData.onTokenGot.pop()(e); })), n(o, "triggerUserInfo", (function (e) { for (; this.globalData.onUserInfoGot.length > 0;)
    this.globalData.onUserInfoGot.pop()(e); })), n(o, "getUserInfo", (function () { var e = this; if (null == e.globalData.token)
    return console.log("getUserInfo - token为空"), void e.triggerUserInfo(!1); e.globalData.userInfo && e.globalData.userInfo.name && e.globalData.userInfo.avatar && t(new Date).differ(new Date(e.globalData.userInfo.updateTime)) <= 1 ? e.triggerUserInfo(!0) : wx.getSetting({
    success: function (o) { if (!o.authSetting["scope.userInfo"])
        return console.log("用户未授权获取userinfo"), void e.triggerUserInfo(!1); e.updateUserInfo(); }, fail: function (o) { console.log("wx.getSetting失败"), e.triggerUserInfo(!1); }, complete: function (e) { }
}); })), n(o, "updateUserInfo", (function () { var e = this; wx.getUserInfo({
    lang: "zh_CN", withCredentials: !0, fail: function (o) { console.log("updateUserInfo - err" + JSON.stringify(o.errMsg)), e.triggerUserInfo(!1); }, success: function (o) { var n = o.userInfo, a = n.nickName, t = n.gender, s = n.city, r = n.country, i = n.province, l = n.avatarUrl, g = o.encryptedData ? o.encryptedData : null, c = o.iv ? o.iv : null, f = e.globalData.sessionKey; t = 1 === t ? "male" : 2 === t ? "female" : "unknown", e.updateRequest({
        name: a, gender: t, avatar: l, city: s, province: i, country: r, sessionKey: f, encryptedData: g, iv: c
    }); }
}); })), n(o, "updateRequest", (function (e) { var o = this; a("/updateUserInfo", e).then((function (e) { o.globalData.userInfo = e.user, o.triggerUserInfo(!0); })).catch((function (e) { console.log("同步用户信息失败: " + e), o.triggerUserInfo(!1); })); })), o));
