"use strict";
var t = require("../../../../32B96E35C550F3DF54DF06328543B0B6.js"), e = require("../../../../utils/device.js"), a = require("../../../../utils/timer.js").timerManager, r = require("../../../../utils/loading.js").loadingManager, i = require("../../../../utils/errorHandler.js").errorHandler;
Page({
    data: {
        currdata: null, showdata: null, initdata: null, answer: null, time: null, curr: 0, className: "", deviceInfo: {}, responsiveClass: "", cellSize: 210, fontSize: 140, showResult: !1, resultSuccess: !1, resultTitle: "", resultNumbers: [], clickedNumbers: [], usedSeconds: 0
    }, onLoad: function (t) { var a = this, r = e.getDeviceInfo(), s = e.getResponsiveClassNames(r), n = 210, o = 140; r.screenWidth >= 1024 ? (n = 260, o = 180) : r.screenWidth >= 768 ? (n = 240, o = 160) : r.screenWidth < 375 && (n = 180, o = 120), this.setData({
        deviceInfo: r, responsiveClass: s, cellSize: n, fontSize: o
    }), this.orientationHandler = function (t) { a.handleOrientationChange(t); }, e.onOrientationChange(this.orientationHandler); this.index = t.name || 0, this.level = [{
            title: "入门", time: 25, size: 9, sort: !1, error: 3
        }, {
            title: "简单", time: 20, size: 9, sort: !0, error: 3
        }, {
            title: "一般", time: 20, size: 16, sort: !1, error: 3
        }, {
            title: "提高", time: 20, size: 16, sort: !0, error: 3
        }, {
            title: "困难", time: 15, size: 25, sort: !1, error: 3
        }, {
            title: "最强大脑", time: 15, size: 25, sort: !0, error: 3
        }, {
            title: "yyds", time: 15, size: 36, sort: !0, error: 3
        }][this.index], wx.setNavigationBarTitle({
        title: this.level.title
    }), this.setData({
        currdata: this.level
    }); try {
        this.initData();
    }
    catch (t) {
        i.handle(t, "initData");
    } }, onUnload: function () { a.clearAll(), this.orientationHandler && (e.offOrientationChange(this.orientationHandler), this.orientationHandler = null); }, handleOrientationChange: function (t) { var a = e.getDeviceInfo(), r = e.getResponsiveClassNames(a), i = 210, s = 140; a.screenWidth >= 1024 ? (i = 260, s = 180) : a.screenWidth >= 768 ? (i = 240, s = 160) : a.screenWidth < 375 && (i = 180, s = 120), this.setData({
        deviceInfo: a, responsiveClass: r, cellSize: i, fontSize: s
    }); }, onReady: function () { }, initData: function () { try {
        var e = [];
        this.hide = [];
        for (var a = 1; a <= this.level.size; a++)
            e.push(a), this.hide.push(0);
        var r = this.level.sort ? t.randomArray(e, e.length) : e;
        e = t.randomArray(e, e.length), this.setData({
            showdata: e, initdata: e, answer: r, time: "0秒", curr: 0, className: "li_" + this.level.size, showResult: !1, clickedNumbers: [], resultNumbers: []
        }), this.setInter();
    }
    catch (t) {
        i.handle(t, "initData");
    } }, resetData: function () { var t = this; wx.showModal({
        title: "提示", content: "你确定需要重置吗？", success: function (e) { e.confirm && (a.clearInterval("gameTimer"), t.initData()); }
    }), this.data.currdata.error = 3; }, setInter: function () { var e = this, r = 0; a.setInterval("gameTimer", (function () { if ((r += 1) == e.data.currdata.time && 0 == e.data.curr && e.setData({
        showdata: e.hide
    }), r >= 120)
        return a.clearInterval("gameTimer"), void e.showResultPage(!1); e.setData({
        time: t.formatSeconds(r), usedSeconds: r
    }); }), 1e3); }, clickNum: function (t) { try {
        var e = t.currentTarget.dataset.num, s = t.currentTarget.dataset.index, n = this.data.clickedNumbers.concat([{
                num: e, index: s, order: this.data.curr + 1, correct: e == this.data.answer[this.data.curr]
            }]);
        this.setData({
            clickedNumbers: n
        }), e == this.data.answer[this.data.curr] ? (1 == ++this.data.curr && (this.data.showdata = this.hide), this.data.showdata[s] = e, this.setData({
            showdata: this.data.showdata, curr: this.data.curr
        }), this.data.curr == this.data.answer.length && (a.clearInterval("gameTimer"), r.success("挑战成功！"), this.saveBestRecord(), this.showResultPage(!0))) : this.data.currdata.error <= 0 ? (a.clearInterval("gameTimer"), r.error("挑战失败"), this.showResultPage(!1)) : (this.data.currdata.error--, this.setData({
            currdata: this.data.currdata
        }), r.error("错了！剩余机会：" + this.data.currdata.error));
    }
    catch (t) {
        i.handle(t, "clickNum");
    } }, showResultPage: function (t) { for (var e = [], a = this.data.initdata, r = this.data.clickedNumbers, i = 0; i < a.length; i++) {
        var s = a[i], n = r.find((function (t) { return t.index === i; })), o = "normal", c = 0;
        n && (n.correct ? (o = "correct", c = n.order) : o = "wrong"), e.push({
            num: s, status: o, order: c
        });
    } this.setData({
        showResult: !0, resultSuccess: t, resultTitle: t ? "挑战成功！" : "挑战失败", resultNumbers: e
    }); }, backToLevel: function () { wx.navigateBack(); }, showModal: function (t, e, a) { var r = this; wx.showModal({
        title: t, content: e, showCancel: !1, confirmText: a || "马上开始", success: function (t) { t.confirm && r.initData(); }
    }); }, onShareAppMessage: function () { return getApp().getShare(); }, saveBestRecord: function () { try {
        var t = this.level.title, e = "immediate_record_".concat(t), a = this.data.usedSeconds, r = wx.getStorageSync(e);
        (!r || a < r) && (wx.setStorageSync(e, a), console.log("新纪录！".concat(t, ": ").concat(a, "秒")));
    }
    catch (t) {
        console.error("保存记录失败:", t);
    } }
});
