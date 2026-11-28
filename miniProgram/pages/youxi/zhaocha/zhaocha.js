"use strict";
var e = require("../../../@babel/runtime/helpers/slicedToArray"), t = require("../../../utils/device.js"), a = require("../../../utils/timer.js").timerManager, i = require("../../../utils/loading.js").loadingManager, r = require("../../../utils/errorHandler.js").errorHandler;
Page({
    data: {
        board: [], hiddenChar: "", found: !1, gameOver: !1, time: 0, difficulty: 3, deviceInfo: {}, responsiveClass: "", cellSize: 32, boardWidth: 600
    }, onLoad: function (a) { var i = this, n = t.getDeviceInfo(), o = t.getResponsiveClassNames(n), s = 32, d = 600; n.screenWidth >= 1024 ? (s = 48, d = 800) : n.screenWidth >= 768 ? (s = 40, d = 700) : n.screenWidth < 375 && (s = 28, d = 520), this.setData({
        deviceInfo: n, responsiveClass: o, cellSize: s, boardWidth: d
    }), this.orientationHandler = function (e) { i.handleOrientationChange(e); }, t.onOrientationChange(this.orientationHandler); var c = a.difficulty || 3, h = this.getRandomChars(), l = e(h, 2), f = l[0], u = l[1]; this.setData({
        difficulty: c
    }); try {
        this.initGame(c, f, u);
    }
    catch (e) {
        r.handle(e, "initGame");
    } }, onUnload: function () { a.clearAll(), this.orientationHandler && (t.offOrientationChange(this.orientationHandler), this.orientationHandler = null); }, handleOrientationChange: function (e) { var a = t.getDeviceInfo(), i = t.getResponsiveClassNames(a), r = 32, n = 600; a.screenWidth >= 1024 ? (r = 48, n = 800) : a.screenWidth >= 768 ? (r = 40, n = 700) : a.screenWidth < 375 && (r = 28, n = 520), this.setData({
        deviceInfo: a, responsiveClass: i, cellSize: r, boardWidth: n
    }); }, getRandomChars: function () { var e = [["土", "士"], ["茶", "荼"], ["己", "已"], ["孑", "孓"], ["雎", "睢"], ["氽", "汆"], ["戌", "戍"], ["祇", "祗"], ["祗", "袛"], ["鹜", "骛"], ["妹", "妺"], ["姬", "姫"], ["洗", "冼"], ["朕", "联"], ["毫", "亳"], ["采", "釆"], ["垚", "壵"], ["裹", "裏"], ["汩", "汨"], ["塵", "麈"], ["口", "囗"], ["市", "巿"], ["壸", "壶"], ["王", "壬"], ["芙", "芺"], ["嬲", "嫐"], ["毳", "掱"], ["萬", "萭"], ["匸", "匚"], ["祟", "崇"], ["赢", "羸"], ["薜", "薛"], ["丐", "丏"], ["迴", "迥"], ["拔", "拨"], ["畲", "畬"], ["苟", "茍"], ["木", "朩"], ["查", "査"], ["春", "舂"], ["壳", "売"], ["于", "干"], ["大", "太"], ["未", "末"], ["己", "已"], ["千", "干"], ["壬", "王"], ["夭", "天"], ["免", "兔"], ["人", "入"], ["工", "土"], ["日", "目"], ["口", "囗"], ["田", "由"], ["甲", "申"], ["曰", "日"], ["早", "旱"], ["乙", "乃"], ["白", "自"], ["皿", "血"], ["刃", "刀"], ["我", "找"], ["戊", "戌"], ["水", "氷"], ["犬", "大"], ["牛", "午"], ["为", "办"], ["少", "歹"], ["夫", "矢"], ["失", "矢"], ["兆", "北"], ["戌", "戍"], ["成", "戊"], ["或", "域"], ["找", "我"], ["持", "特"], ["待", "持"], ["微", "徵"], ["至", "到"], ["己", "起"], ["包", "抱"], ["习", "刁"], ["勺", "勾"], ["匚", "匸"], ["刀", "刁"], ["九", "几"], ["乙", "己"], ["乃", "及"], ["夭", "天"], ["尸", "户"], ["卜", "上"], ["未", "朱"], ["夫", "失"], ["天", "夫"], ["木", "术"], ["米", "来"], ["夹", "来"], ["失", "矢"], ["午", "牛"], ["手", "毛"], ["火", "灭"]]; return e[Math.floor(Math.random() * e.length)]; }, initGame: function (e, t, a) { try {
        var i = this.generateBoard(e, a), n = this.generateHiddenPosition(e), o = n.row, s = n.col;
        i[o][s] = t, this.setData({
            board: i, hiddenChar: t, found: !1, gameOver: !1, time: 0
        }), this.startTimer();
    }
    catch (e) {
        r.handle(e, "initGame");
    } }, generateBoard: function (e, t) { for (var a = Array(e * e).fill(t), i = [], r = 0; r < e; r++) {
        var n = a.slice(r * e, (r + 1) * e);
        i.push(n);
    } return i; }, generateHiddenPosition: function (e) { return {
        row: Math.floor(Math.random() * e), col: Math.floor(Math.random() * e)
    }; }, cellTapped: function (e) { try {
        var t = e.currentTarget.dataset, a = t.row, n = t.col, o = this.data, s = o.hiddenChar, d = o.board, c = o.found, h = o.gameOver;
        if (!c && !h) {
            this.stopTimer();
            var l = d[a][n] === s, f = this.data.time.toFixed(2);
            this.setData({
                found: l, gameOver: !0, time: f
            }), l ? (i.success("找到了！用时" + f + "秒"), this.saveBestRecord(parseFloat(f))) : i.error("错了，用时" + f + "秒");
        }
    }
    catch (e) {
        r.handle(e, "cellTapped");
    } }, startTimer: function () { var e = this; a.setInterval("gameTimer", (function () { e.setData({
        time: e.data.time + .1
    }); }), 100); }, stopTimer: function () { a.clearInterval("gameTimer"); }, restartGame: function () { try {
        var e = this.data.difficulty || 3;
        wx.redirectTo({
            url: "/pages/youxi/zhaocha/zhaocha?difficulty=".concat(e)
        });
    }
    catch (e) {
        r.handle(e, "restartGame");
    } }, showHint: function () { var e = this; try {
        for (var t, i, n = this.data, o = n.hiddenChar, s = n.board, d = 0; d < s.length; d++) {
            for (var c = 0; c < s[0].length; c++)
                if (s[d][c] === o) {
                    t = d, i = c;
                    break;
                }
            if (void 0 !== t)
                break;
        }
        var h = JSON.parse(JSON.stringify(s));
        h[t][i] = '<span class="hint-text">'.concat(s[t][i], "</span>"), this.setData({
            board: h
        }), a.setTimeout("hintTimer", (function () { e.setData({
            board: s
        }); }), 500);
    }
    catch (e) {
        r.handle(e, "showHint");
    } }, saveBestRecord: function (e) { try {
        var t = this.data.difficulty, a = "zhaocha_record_".concat(t), i = wx.getStorageSync(a);
        (!i || e < i) && (wx.setStorageSync(a, e), console.log("新纪录！难度".concat(t, ": ").concat(e, "秒")));
    }
    catch (e) {
        console.error("保存记录失败:", e);
    } }
});
