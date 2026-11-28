"use strict";
var e = require("../../../utils/util.js"), t = {
    work: "学习", rest: "休息"
}, i = {
    stop: "结束", start: "开始"
}, a = 45, r = -45;
Page({
    data: {
        remainTimeText: "", timerType: "work", log: {}, completed: !1, isRuning: !1, leftDeg: a, rightDeg: r, vibison: "", soundison: "", musicIndex: 0, music: ["静音", "鸟鸣", "流水", "田野", "蛐蛐", "雨声", "海面", "随机"], musicUrl: ["http://antiserver.kuwo.cn/anti.s?useless=/resource/&format=mp3&rid=MUSIC_252259305&response=res&type=convert_url&", "http://antiserver.kuwo.cn/anti.s?useless=/resource/&format=mp3&rid=MUSIC_308036856&response=res&type=convert_url&", "http://antiserver.kuwo.cn/anti.s?useless=/resource/&format=mp3&rid=MUSIC_145325287&response=res&type=convert_url&", "http://antiserver.kuwo.cn/anti.s?useless=/resource/&format=mp3&rid=MUSIC_217335159&response=res&type=convert_url&", "http://antiserver.kuwo.cn/anti.s?useless=/resource/&format=mp3&rid=MUSIC_298088419&response=res&type=convert_url&", "http://antiserver.kuwo.cn/anti.s?useless=/resource/&format=mp3&rid=MUSIC_210869976&response=res&type=convert_url&"], musicCoverUrl: "https://s3.ax1x.com/2021/03/12/6NLUV1.jpg"
    }, onLoad: function (e) { }, onShow: function () { if (wx.getStorageSync("keepSCon") ? (wx.setKeepScreenOn({
        keepScreenOn: !0
    }), console.log("keep sceen on open!")) : wx.setKeepScreenOn({
        keepScreenOn: !1
    }), !this.data.isRuning) {
        var t = e.formatTime(wx.getStorageSync("workTime"), "HH"), i = e.formatTime(wx.getStorageSync("restTime"), "HH");
        this.setData({
            workTime: t, restTime: i, remainTimeText: t + ":00"
        });
    } if (!this.data.isRuning)
        try {
            var a = e.formatTime(wx.getStorageSync("workTime"), "HH"), r = e.formatTime(wx.getStorageSync("restTime"), "HH");
            this.setData({
                workTime: a, restTime: r, remainTimeText: a + ":00"
            });
        }
        catch (e) {
            console.error(e);
        } }, startTimer: function (e) { var a = Date.now(), r = this.getTime(), o = this.data.isRuning, n = e.target.dataset.type, s = this.data[n + "Time"], m = 60 * s * 1e3; o ? this.stopTimer() : this.timer = setInterval(function () { this.updateTimer(), this.startNameAnimation(); }.bind(this), 1e3); var u = this.logName || t[n]; this.setData({
        isRuning: !o, completed: !1, timerType: n, remainTimeText: s + ":00", taskName: u
    }), this.data.log = {
        name: u, startTime: Date.now(), startTimeShow: r, keepTime: m, endTime: m + a, action: i[o ? "stop" : "start"], type: n
    }, this.saveLog(this.data.log); }, startNameAnimation: function () { var e = wx.createAnimation({
        duration: 450
    }); e.opacity(.2).step(), e.opacity(1).step(), this.setData({
        nameAnimation: e.export()
    }); }, stopTimer: function () { this.setData({
        leftDeg: a, rightDeg: r
    }), this.viblong(), this.timer && clearInterval(this.timer); }, viblong: function () { var e = wx.getStorageSync("vibison"); this.setData({
        vibison: e
    }), e && wx.vibrateLong(); }, vibshort: function () { var e = wx.getStorageSync("vibison"); this.setData({
        vibison: e
    }), e && wx.vibrateShort(); }, updateTimer: function () { var t, i = this.data.log, o = Date.now(), n = Math.round((i.endTime - o) / 1e3), s = e.formatTime(Math.floor(n / 3600) % 24, "HH"), m = e.formatTime(Math.floor(n / 60) % 60, "MM"), u = e.formatTime(Math.floor(n) % 60, "SS"); if (n > 0) {
        var c = ("00" === s ? "" : s + ":") + m + ":" + u;
        this.setData({
            remainTimeText: c
        });
    }
    else if (0 == n)
        return this.setData({
            completed: !0
        }), this.stopTimer(), void this.dingdong("sound/finish.mp3"); 1e3 * n > (t = i.keepTime / 2) ? this.setData({
        leftDeg: a - 180 * (o - i.startTime) / t
    }) : (this.setData({
        leftDeg: -135
    }), this.setData({
        rightDeg: r - 180 * (o - (i.startTime + t)) / t
    })); }, goToPage1: function () { wx.navigateTo({
        url: "../../tomato/todos/todos"
    }); }, goToPage2: function () { wx.navigateTo({
        url: "../../tomato/logs/logs"
    }); }, goToPage3: function () { wx.navigateTo({
        url: "../../tomato/setting/setmore/setmore"
    }); }, changemusic: function (e) { var t = this; this.setData({
        musicIndex: e.detail.value
    }); var i = wx.getBackgroundAudioManager(); if (0 == e.detail.value)
        return i.stop(), void i.onStop((function () { })); i.onStop((function () { })); var a = wx.getBackgroundAudioManager(); if (a.title = this.data.music[e.detail.value], a.singer = "专注时钟", a.coverImgUrl = this.data.musicCoverUrl, 7 == e.detail.value) {
        var r = this.GetRandomNum(1, 6);
        a.src = this.data.musicUrl[r - 1], a.onEnded((function () { a.src = t.data.musicUrl[t.GetRandomNum(0, 5)]; }));
    }
    else
        a.src = this.data.musicUrl[e.detail.value - 1], a.onEnded((function () { a.src = t.data.musicUrl[e.detail.value - 1]; })); }, GetRandomNum: function (e, t) { var i = t - e, a = Math.random(); return e + Math.round(a * i); }, changeLogName: function (e) { this.logName = e.detail.value; }, saveLog: function (e) { var t = wx.getStorageSync("logs") || []; t.unshift(e), t.length > 200 && (t = t.slice(0, 200), console.log("番茄钟日志已清理，保留最近200条")), wx.setStorageSync("logs", t); }, onShareAppMessage: function (e) { if ("button" === e.from)
        return console.log(e.target), {
            title: "管理时间，保持专注！让自律成为习惯！", path: "/pages/index/index", imageUrl: "/image/share.jpg"
        }; }, onShareTimeline: function (e) { return {
        title: "管理时间，保持专注，让自律成为习惯！", query: {}, imageUrl: "/image/about.png"
    }; }, getTime: function () { var e = new Date; return this.appendZero(e.getFullYear()) + "年 " + this.appendZero(e.getMonth() + 1) + "月" + this.appendZero(e.getDate()) + "日    " + this.appendZero(e.getHours()) + ":" + this.appendZero(e.getMinutes()) + ":" + this.appendZero(e.getSeconds()); }, appendZero: function (e) { return e < 10 ? "0" + e : e; }
});
