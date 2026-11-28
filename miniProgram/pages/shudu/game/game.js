"use strict";
var t = require("../../../32B96E35C550F3DF54DF06328543B0B6.js"), s = require("../../../BD655946C550F3DFDB033141EB03B0B6.js");
Page({
    data: {
        chess: null, showchess: null, initchess: null, time: "0秒", show: 1, point: null, keys: [1, 2, 3, 4, 5, 6, 7, 8, 9]
    }, onLoad: function (t) { wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#c7edcc"
    }), this.name = t.name || 4, wx.showLoading({
        title: "题目生成中..."
    }), this.initData((function () { wx.hideLoading(); })); }, onReady: function () { }, onUnload: function (t) { this.inter && clearInterval(this.inter); }, initData: function (a) { var e = s.initLayout(this.name); "function" == typeof a && a(), e.index >= 250 && t.alert("提示：当前可能存在多解，可以返回重新开始"); var i = null; for (var n in e.resetData)
        if (0 == e.resetData[n]) {
            i = n;
            break;
        } this.setData({
        chess: e.layout, showchess: e.solving, initchess: e.resetData, show: 1, point: i
    }), this.setInter(); }, resetData: function () { this.inter && clearInterval(this.inter), this.setData({
        showchess: this.data.initchess, time: "0秒"
    }), this.setInter(); }, resetPage: function () { this.inter && clearInterval(this.inter), this.setData({
        showchess: this.data.initchess, time: "0秒"
    }); var e = s.initLayout(this.name); "function" == typeof a && a(), e.index >= 250 && t.alert("提示：当前可能存在多解，可以返回重新开始"); var i = null; for (var n in e.resetData)
        if (0 == e.resetData[n]) {
            i = n;
            break;
        } this.setData({
        chess: e.layout, showchess: e.solving, initchess: e.resetData, show: 1, point: i
    }), this.setInter(); }, selInput: function (t) { this.setData({
        point: t.currentTarget.dataset.index
    }); }, selNam: function (t) { var a = this.data.showchess; a[this.data.point] = t.currentTarget.dataset.item, this.setData({
        showchess: a
    }); }, subData: function () { var t = this.data.chess, a = !0; for (var s in t) {
        if (this.data.showchess[s] != t[s]) {
            a = !1;
            break;
        }
        if (!a)
            break;
    } a ? this.setData({
        show: 2
    }) : this.setData({
        show: 3
    }); }, againTap: function () { 3 == this.data.show ? this.setData({
        show: 1
    }) : (clearInterval(this.inter), wx.showLoading({
        title: "题目生成中..."
    }), this.initData((function () { wx.hideLoading(); }))); }, seeData: function () { this.setData({
        showchess: this.data.chess
    }); }, retrunTap: function () { clearInterval(this.inter), wx.navigateBack(); }, setInter: function () { var a = this, s = 0; this.inter = setInterval((function () { s += 1, a.setData({
        time: t.formatSeconds(s)
    }); }), 1e3); }, onShareAppMessage: function (t) { return getApp().getShare(); }
});
