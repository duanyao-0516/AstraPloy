"use strict";
Page({
    data: {
        level: 3, schulteGrid: [], gridSize: "150rpx", fontSize: "80rpx", isStart: !1, count: 3, currentNumber: 0, score: {
            best: -1, bestToday: -1
        }, time: "0.000", endGame: !1, isPK: !1, isWin: !1, pk: {}, isiPhoneX: !1, isiPad: !1
    }, mydata: {
        startTime: 0, timer: null, time2: null
    }, onLoad: function (t) { var e = this, a = t.level || "5", r = !!t.pk, i = {}; r && (i = JSON.parse(decodeURIComponent(t.pk))); var s = "150rpx", n = "80rpx"; switch (a) {
        case "3":
            s = "150rpx", n = "80rpx";
            break;
        case "4":
            s = "140rpx", n = "80rpx";
            break;
        case "5":
            s = "120rpx", n = "75rpx";
            break;
        case "6":
            s = "100rpx", n = "65rpx";
            break;
        case "7":
            s = "90rpx", n = "60rpx";
            break;
        case "8":
            s = "80rpx", n = "50rpx";
            break;
        case "9": s = "70rpx", n = "45rpx";
    } var m = {
        best: -1, bestToday: -1
    }; try {
        var o = wx.getStorageSync(a);
        o && (m = {
            best: parseFloat(o.best || o), bestToday: parseFloat(o.bestToday || -1)
        });
    }
    catch (t) {
        console.log(t);
    } this.setData({
        level: parseInt(a), gridSize: s, fontSize: n, isPK: r, pk: i, score: m
    }, (function () { e.beginGame(); })); }, onUnload: function () { this.mydata.timer && (clearInterval(this.mydata.timer), this.mydata.timer = null), this.mydata.time2 && (clearInterval(this.mydata.time2), this.mydata.time2 = null); }, shuffle: function (t) { for (var e = t.length - 1; e > 0; e--) {
        var a = Math.floor(Math.random() * (e + 1)), r = [t[a], t[e]];
        t[e] = r[0], t[a] = r[1];
    } return t; }, beginGame: function () { var t = this; this.setData({
        isStart: !1, count: 3, currentNumber: 0, time: "0.000", endGame: !1, isWin: !1
    }); for (var e = this.data.level, a = Array.from({
        length: e * e
    }, (function (t, e) { return e + 1; })), r = this.shuffle(a), i = [], s = 0; s < e; s++) {
        var n = r.slice(s * e, (s + 1) * e);
        i.push(n);
    } this.setData({
        schulteGrid: i
    }, (function () { t.startGame(); })), setTimeout((function () { t.startTimer(); }), 3e3); }, startGame: function () { var t = this; this.mydata.timer = setInterval((function () { 1 === t.data.count ? (clearInterval(t.mydata.timer), t.mydata.timer = null, t.setData({
        isStart: !0
    }), t.mydata.startTime = (new Date).getTime()) : t.setData({
        count: t.data.count - 1
    }); }), 1e3); }, startTimer: function () { var t = this; this.mydata.time2 = setInterval((function () { var e = (((new Date).getTime() - t.mydata.startTime) / 1e3).toFixed(3); t.setData({
        time: e
    }); }), 33); }, onButtonTap: function (t) { var e = t.currentTarget.id, a = t.currentTarget.dataset.number; switch (e) {
        case "btnHelp":
            wx.showModal({
                title: "训练说明", content: "按顺序从 1 选到 ".concat(this.data.level * this.data.level), showCancel: !1
            });
            break;
        case "btnOk":
            this.mydata.time2 && (clearInterval(this.mydata.time2), this.mydata.time2 = null), this.beginGame();
            break;
        case "btnBack":
            wx.navigateBack();
            break;
        case "item": a === this.data.currentNumber + 1 && (a === this.data.level * this.data.level && this.endGame(), this.setData({
            currentNumber: a
        }));
    } }, endGame: function () { this.mydata.time2 && (clearInterval(this.mydata.time2), this.mydata.time2 = null); var t = parseFloat(this.data.time), e = this.data.level.toString(), a = this.data.score; (-1 === a.best || t < a.best) && (a.best = t), (-1 === a.bestToday || t < a.bestToday) && (a.bestToday = t), wx.setStorage({
        key: e, data: a
    }), this.setData({
        endGame: !0, score: a, isWin: this.data.isPK && t < parseFloat(this.data.pk.score)
    }); }, onShareAppMessage: function () { return {
        title: "舒尔特方格训练", path: "/pages/index/index", imageUrl: ""
    }; }
});
