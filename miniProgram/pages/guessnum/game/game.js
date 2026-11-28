"use strict";
require("../../../@babel/runtime/helpers/Arrayincludes");
var t = require("../../../utils/device.js"), e = require("../../../utils/loading.js").loadingManager, a = require("../../../utils/errorHandler.js").errorHandler;
Page({
    data: {
        guess: null, list: [], nums: [1, 2, 3, 4, 5, 6, 7, 8, 9, 0], value: "", isanswer: !1, deviceInfo: {}, responsiveClass: "", keyHeight: 110, guessBoxSize: 125
    }, onLoad: function (e) { var n = this, s = t.getDeviceInfo(), i = t.getResponsiveClassNames(s), r = 110, o = 125; s.screenWidth >= 1024 ? (r = 140, o = 150) : s.screenWidth >= 768 && (r = 125, o = 140), this.setData({
        deviceInfo: s, responsiveClass: i, keyHeight: r, guessBoxSize: o
    }), this.orientationHandler = function (t) { n.handleOrientationChange(t); }, t.onOrientationChange(this.orientationHandler), wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#f5f9f6"
    }); try {
        this.initData();
    }
    catch (t) {
        a.handle(t, "initData");
    } }, onUnload: function () { this.orientationHandler && (t.offOrientationChange(this.orientationHandler), this.orientationHandler = null); }, handleOrientationChange: function (e) { var a = t.getDeviceInfo(), n = t.getResponsiveClassNames(a), s = 110, i = 125; a.screenWidth >= 1024 ? (s = 140, i = 150) : a.screenWidth >= 768 && (s = 125, i = 140), this.setData({
        deviceInfo: a, responsiveClass: n, keyHeight: s, guessBoxSize: i
    }); }, initData: function () { try {
        var t = Object.assign([], this.data.nums), e = parseInt(6 * Math.random(), 10);
        t.sort((function () { return .5 < Math.random() ? -1 : 1; })), this.setData({
            guess: t.slice(e, e + 4).join(""), list: [], value: "", isanswer: !1
        });
    }
    catch (t) {
        a.handle(t, "initData");
    } }, jdResult: function (t) { for (var e = this.data.guess, a = ["0", "A", "0", "B"], n = 0; n < e.length; n++) {
        var s = t.indexOf(e[n]);
        s === n ? a[0] = (++a[0]).toString() : -1 !== s && (a[2] = (++a[2]).toString());
    } return a.join(""); }, selNum: function (t) { try {
        if (this.jdSuccess())
            return;
        var n = t.currentTarget.dataset.num, s = this.data.value;
        if (s.includes(n))
            return void e.error("不能重复输入");
        if (s.length < 4) {
            var i = s + n;
            this.setData({
                value: i
            });
        }
    }
    catch (t) {
        a.handle(t, "selNum");
    } }, guessNum: function () { var t = this; try {
        if (4 !== this.data.value.length)
            return;
        if (this.data.list.length >= 14)
            return void a.showModal("提示", "次数已达最大限制了");
        var n = this.jdResult(this.data.value), s = this.data.list.concat([{
                rel: n, num: this.data.value
            }]);
        this.setData({
            value: "", list: s
        }), this.jdSuccess() && (e.success("回答正确！"), wx.showModal({
            title: "恭喜您", content: "猜了" + s.length + "次，回答正确!", showCancel: !1, success: function (e) { e.confirm && t.initData(); }
        }));
    }
    catch (t) {
        a.handle(t, "guessNum");
    } }, clearNum: function () { this.setData({
        value: ""
    }); }, resetData: function () { try {
        this.initData(), e.success("已重置");
    }
    catch (t) {
        a.handle(t, "resetData");
    } }, seeData: function () { this.setData({
        isanswer: !this.data.isanswer
    }); }, jdSuccess: function () { var t = this.data.list; return 0 !== t.length && "4A0B" === t[t.length - 1].rel; }, onShareAppMessage: function () { return getApp().getShare(); }
});
