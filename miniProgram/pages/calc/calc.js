"use strict";
var t, e, a, i, s = require("../../@babel/runtime/helpers/defineProperty"), o = require("../../@babel/runtime/helpers/objectSpread2"), n = getApp(), r = 1, h = "确定", c = [], l = 0, d = !1;
function u(t) { switch (t) {
    case "三位数除以一位数": return .01;
    case "三位数除以两位数":
    case "五位数除以三位数": return .03;
    case "乘法估算": return .05;
    default: return null;
} }
function f(t, e, a, i) { var s = !1; return -1 === a ? s = t == e : 0 === a ? s = "×" === i ? .95 * e <= t && t <= 1.05 * e : "/" === i || "÷" === i ? .97 * e <= t && t <= 1.03 * e : t == e : 6 != a && 11 != a && 15 != a && 16 != a && 18 != a ? s = t == e : 6 == a ? s = .99 * e <= t && t <= 1.01 * e : 11 == a || 16 == a ? s = .97 * e <= t && t <= 1.03 * e : 15 == a ? s = .95 * e <= t && t <= 1.05 * e : 18 == a && (s = .97 * e <= t && t <= 1.03 * e), s; }
function m(t, e) { return 18 === e ? t.toFixed(3) : t.toFixed(2); }
Page((s(t = {
    data: {
        previousCorrectAnswer: "", userAnswer: "", isLoading: !1, isKeyboard: !1, list: [], pingjia: "", haoshi: "0", daan: "", canshu1: "1", canshu2: "1", canshu3: "1", canshu4: "1", operator: "+", answer: "", num: "1", erorr: "0", time: "0:0:0", timer: "", showTime: !0, questionStartTime: 0, showQuestionTime: !1, total: "15", abcde: 12, tixing: "", btnLeft: 0, btnTop: 0, startX: 0, startY: 0, isLPencilSelect: !1, isMPencilSelect: !1, isSPencilSelect: !0, isColorSelect: !0, isEraser: !1, isMore: !0, obvious: "black", touch: {
            distance: 0, scale: 1, baseWidth: null, baseHeight: null, scaleWidth: null, scaleHeight: null
        }, pen: 3, color: "#000000", eraser: 20, buttonTop: 0, buttonLeft: 0, windowHeight: "", windowWidth: "", corner_data: "拖", tihaolist: [{
                tihao: 1, hege: 2.8, lianghao: 2.2, youxian: 1.8, time1: 0, time2: 0, time3: 0
            }, {
                tihao: 2, hege: 3.8, lianghao: 3, youxian: 2.4, time1: 0, time2: 0, time3: 0
            }, {
                tihao: 3, hege: 3.8, lianghao: 3, youxian: 2.4, time1: 0, time2: 0, time3: 0
            }, {
                tihao: 4, hege: 3.8, lianghao: 3, youxian: 2.4, time1: 0, time2: 0, time3: 0
            }, {
                tihao: 5, hege: 9, lianghao: 7.5, youxian: 6, time1: 0, time2: 0, time3: 0
            }, {
                tihao: 6, hege: 3.8, lianghao: 3, youxian: 2.4, time1: 0, time2: 0, time3: 0
            }, {
                tihao: 7, hege: 6, lianghao: 5, youxian: 4, time1: 0, time2: 0, time3: 0
            }, {
                tihao: 8, hege: 9, lianghao: 7.5, youxian: 6, time1: 0, time2: 0, time3: 0
            }, {
                tihao: 9, hege: 4, lianghao: 3.2, youxian: 2.6, time1: 0, time2: 0, time3: 0
            }, {
                tihao: 10, hege: 2.8, lianghao: 2.2, youxian: 1.8, time1: 0, time2: 0, time3: 0
            }, {
                tihao: 11, hege: 9, lianghao: 7.5, youxian: 6, time1: 0, time2: 0, time3: 0
            }, {
                tihao: 12, hege: 2.8, lianghao: 2.2, youxian: 1.8, time1: 0, time2: 0, time3: 0
            }, {
                tihao: 13, hege: 3.8, lianghao: 3, youxian: 2.4, time1: 0, time2: 0, time3: 0
            }, {
                tihao: 14, hege: 3.8, lianghao: 3, youxian: 2.4, time1: 0, time2: 0, time3: 0
            }, {
                tihao: 15, hege: 4.8, lianghao: 4, youxian: 3.2, time1: 0, time2: 0, time3: 0
            }, {
                tihao: 16, hege: 9, lianghao: 7.5, youxian: 6, time1: 0, time2: 0, time3: 0
            }, {
                tihao: 17, hege: 4.2, lianghao: 3.4, youxian: 2.8, time1: 0, time2: 0, time3: 0
            }, {
                tihao: 18, hege: 9, lianghao: 7.5, youxian: 6, time1: 0, time2: 0, time3: 0
            }], isReversedKeyboard: !1, isPenMode: !1, isNightMode: !1, keyboardMode: "normal", isKeyboardRandom: !1, keyboardLayout: [], currentStyle: "default", showContainer: !0, isPageHidden: !1, isPKMode: !1, pkQuestions: [], currentPKIndex: 0, pkId: "", pkProgress: "", showPKConfirm: !1, pkConfirmData: null, confirmButtonTop: 0, confirmButtonLeft: 0, restartButtonTop: 0, restartButtonLeft: 0, confirmStartPoint: null, restartStartPoint: null, confirmStartX: 0, confirmStartY: 0, confirmHasMoved: !1, restartStartX: 0, restartStartY: 0, restartHasMoved: !1, mode: "normal", nback: 0, isNBackMode: !1, hideKeyboard: !1, currentAnswerQuestion: 0, displayQuestionText: "", isCustomType: !1, customTypeConfig: null, customTimeStandard: null, showToast: !1, toastMessage: "", toastTimer: null, showExitModal: !1, drawHistory: [], keyHeight: 8, keyWidth: 26, lastTapTime: 0, resizeStartY: 0, resizeStartHeight: 0, resizeStartWidth: 0, keyboardBottom: 4, resizeStartX: 0, resizeStartBottom: 0, keyboardAlign: "center", showLeftArrow: !0, showRightArrow: !0, _resizeThrottleTimer: null, _pendingResizeData: null
    }, noTouch: function () { }, methods: {
        btnTouchStart: function (t) { this.startX = t.touches[0].clientX - this.btnLeft, this.startY = t.touches[0].clientY - this.btnTop; }, btnTouchMove: function (t) { var e = t.touches[0].clientX - this.startX, a = t.touches[0].clientY - this.startY; e < 0 && (e = 0), a < 0 && (a = 0), this.btnLeft = e + "px", this.btnTop = a + "px"; }, btnTouchEnd: function (t) { }
    }, beforeleave: function () { if (!this.data.isPageHidden) {
        if (this.data.num >= this.data.total)
            return getApp().globalData.goback = !0, void wx.navigateBack({
                delta: 1
            });
        this._isShowingModal || (this._isShowingModal = !0, this.setData({
            showExitModal: !0
        }));
    } }, onBackPress: function () { return this.beforeleave(), !0; }, onLoad: function (t) { var e = this, s = t.mode || "normal", l = "2-back" === s ? 2 : "1-back" === s ? 1 : 0, d = "normal" !== s; if (console.log("初始化参数:", {
        "模式": s, "N值": l, "是否NBack": d
    }), this.setData({
        mode: s, nback: l, isNBackMode: d
    }), d && (wx.onWindowResize && wx.onWindowResize((function (t) { var a = t.size; e._lastSize && a.windowWidth > e._lastSize.windowWidth && e.beforeleave(), e._lastSize = a; })), wx.onAppHide && wx.onAppHide((function () { e._isConfirmed || e.beforeleave(); }))), t.pkData)
        try {
            var f = JSON.parse(decodeURIComponent(t.pkData)), m = wx.getStorageSync("pk_records") || [];
            if (!m.find((function (t) { return t.id === f.pkId; }))) {
                var g = f.errorRange || u(f.tihao);
                m.length >= 50 && (m.splice(0, m.length - 49), console.log("PK记录已清理，保留最近50条")), m.push({
                    id: f.pkId, originalHistory: o(o({}, f.originalHistory), {}, {
                        errorRange: g
                    }), questions: f.questions.map((function (t) { return o(o({}, t), {}, {
                        tihao: f.tihao
                    }); })), status: "waiting", challenger: null, createTime: (new Date).getTime()
                }), wx.setStorageSync("pk_records", m);
            }
            this.setData({
                showPKConfirm: !0, pkConfirmData: {
                    tixing: f.tixing, total: f.questions.length, originUser: f.originalHistory.userName || "好友", originScore: f.originalHistory.accuracy + "%", originTime: f.originalHistory.timeTaken
                }, isPKMode: !0, pkQuestions: f.questions, currentPKIndex: 0, pkId: f.pkId, tixing: f.tixing, tihao: f.tihao, errorRange: f.errorRange || u(f.tihao), total: f.questions.length, abcde: f.questions.length + 1, pkProgress: "1/" + f.questions.length
            });
        }
        catch (t) {
            console.error("解析PK数据失败:", t), wx.showToast({
                title: "PK数据无效", icon: "none"
            });
        }
    else {
        if (a = t.tihao, i = t.tixing || t.title, "true" === t.powerType) {
            var p = {
                baseDigits: parseInt(t.baseDigits) || 2, baseMin: t.baseMin || "", baseMax: t.baseMax || "", powerModes: JSON.parse(t.powerModes || '["square"]'), rangeType: t.rangeType || "digits", displayFormat: t.displayFormat || "square"
            };
            this.data.powerTypeConfig = p, this.data.isPowerType = !0, this.data.tixing = t.tixing || "幂运算", this.setData({
                isPowerType: !0, powerTypeConfig: p, tixing: t.tixing || "幂运算"
            }), a = -1;
        }
        else if (t.firstDigits && t.operators) {
            var w = {
                firstDigits: parseInt(t.firstDigits), operators: JSON.parse(t.operators), secondType: t.secondType, secondDigits: parseInt(t.secondDigits) || 2, secondFixed: t.secondFixed || "", secondRangeMin: t.secondRangeMin || "", secondRangeMax: t.secondRangeMax || ""
            };
            this.data.customTypeConfig = w, this.data.isCustomType = !0, this.data.tixing = t.tixing || "自定义", this.setData({
                isCustomType: !0, customTypeConfig: w, tixing: t.tixing || "自定义"
            }), a = 0;
        }
        else
            this.setData({
                isCustomType: !1, isPowerType: !1
            });
        r = 1, h = "确定", this.init(a);
        var x = this.Timer();
        c = [];
        var y = this.data.nback, v = parseInt(n.globalData.gtotal);
        this.data.isNBackMode ? this.setData({
            total: v, abcde: v + y + 1
        }) : this.setData({
            total: v, abcde: v + 1
        }), this.setData({
            timer: x, l: [], list: []
        });
    } var k = this; wx.getSystemInfo({
        success: function (t) { console.log(t), console.log("height=" + t.windowHeight), console.log("width=" + t.windowWidth), k.setData({
            windowHeight: t.windowHeight, windowWidth: t.windowWidth, buttonTop: .25 * t.windowHeight, buttonLeft: .75 * t.windowWidth, confirmButtonTop: .25 * t.windowHeight, confirmButtonLeft: .75 * t.windowWidth, confirmStartX: 0, confirmStartY: 0, confirmHasMoved: !1, restartButtonTop: .25 * t.windowHeight, restartButtonLeft: .1 * t.windowWidth
        }); }
    }); var b = this.data.tihaolist.map((function (t) { return o(o({}, t), {}, {
        time1: parseInt(e.data.total * t.hege), time2: parseInt(e.data.total * t.lianghao), time3: parseInt(e.data.total * t.youxian)
    }); })); if (this.data.isPowerType && this.data.powerTypeConfig) {
        var T = function (t) { var e; if ("range" === t.rangeType) {
            var a = parseInt(t.baseMax) || 999;
            e = a <= 10 ? t.powerModes.includes("cube") ? 3.5 : 2.5 : a <= 30 ? t.powerModes.includes("cube") ? 6 : 4 : a <= 50 ? t.powerModes.includes("cube") ? 9 : 6 : a <= 100 ? t.powerModes.includes("cube") ? 13 : 8 : t.powerModes.includes("cube") ? 18 : 12;
        }
        else
            switch (t.baseDigits) {
                case 1:
                    e = t.powerModes.includes("cube") ? 3.5 : 2.5;
                    break;
                case 2:
                    e = t.powerModes.includes("cube") ? 13 : 8;
                    break;
                case 3:
                    e = t.powerModes.includes("cube") ? 18 : 12;
                    break;
                default: e = 8;
            } return t.powerModes && 2 === t.powerModes.length && (e *= 1.15), {
            hege: e, lianghao: .85 * e, youxian: .7 * e
        }; }(this.data.powerTypeConfig), S = {
            tihao: -1, hege: T.hege, lianghao: T.lianghao, youxian: T.youxian, time1: parseInt(this.data.total * T.hege), time2: parseInt(this.data.total * T.lianghao), time3: parseInt(this.data.total * T.youxian)
        };
        b.push(S), this.setData({
            customTimeStandard: S
        });
    }
    else if (this.data.isCustomType && this.data.customTypeConfig) {
        var F = function (t) { var e, a = t.firstDigits, i = t.operators, s = "fixed" === t.secondType, o = "range" === t.secondType; if (s)
            e = t.secondFixed.toString().length;
        else if (o) {
            var n = parseInt(t.secondRangeMax) || 99, r = ((parseInt(t.secondRangeMin) || 10) + n) / 2;
            e = Math.floor(Math.log10(r)) + 1;
        }
        else
            e = t.secondDigits; var h = 0; i.forEach((function (t) { var i = 0; if ("+" === t || "-" === t) {
            var o = Math.max(a, e);
            i = 2 === o ? 2.8 : 3 === o ? 3.8 : 4 === o ? 4.2 : 4.5, s && (i *= .9);
        }
        else if ("×" === t) {
            if (2 === a && 2 === e)
                i = 4.8;
            else if (3 === a && 1 === e)
                i = 6;
            else if (2 === a && 1 === e)
                i = 4;
            else if (4 === a && 1 === e)
                i = 7;
            else if (3 === a && 2 === e)
                i = 7;
            else if (4 === a && 2 === e)
                i = 8;
            else {
                var n = a + e;
                i = n <= 3 ? 4 : 4 === n ? 5 : 5 === n ? 6.5 : 6 === n ? 8 : 9;
            }
            s && (i *= .85);
        }
        else if ("÷" === t || "/" === t) {
            if (1 === e)
                i = 2 === a ? 3 : 3 === a ? 3.8 : 4 === a ? 4.5 : 5;
            else if (3 === a && 2 === e)
                i = 9;
            else if (5 === a && 3 === e)
                i = 9;
            else if (3 === a && 4 === e)
                i = 9;
            else if (4 === a && 2 === e)
                i = 9;
            else if (4 === a && 3 === e)
                i = 9;
            else if (2 === a && 2 === e)
                i = 8;
            else {
                var r = a - e;
                i = r >= 2 ? 7 : 1 === r ? 8.5 : 9;
            }
            s && (i *= .9);
        } h += i; })); var c = h / i.length; return {
            hege: c, lianghao: .85 * c, youxian: .7 * c
        }; }(this.data.customTypeConfig), D = {
            tihao: 0, hege: F.hege, lianghao: F.lianghao, youxian: F.youxian, time1: parseInt(this.data.total * F.hege), time2: parseInt(this.data.total * F.lianghao), time3: parseInt(this.data.total * F.youxian)
        };
        b.push(D), this.setData({
            customTimeStandard: D
        });
    } this.setData({
        tihaolist: b
    }); var M = wx.getStorageSync("keyboardMode") || "normal", C = "reversed" === M, R = "random" === M, A = this.generateKeyboardLayout(R, C); this.setData({
        keyboardMode: M, isReversedKeyboard: C, isKeyboardRandom: R, keyboardLayout: A
    }); var I = wx.getStorageSync("isPenMode") || !1; this.setData({
        isPenMode: I
    }); var N = wx.getStorageSync("home_style") || "default", P = "night" === N; this.setData({
        currentStyle: N, isNightMode: P
    }), "night" === N ? wx.setNavigationBarColor({
        frontColor: "#ffffff", backgroundColor: "#2d2d2d"
    }) : "minimal" === N ? wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#ffffff"
    }) : wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#e9f7eb"
    }); }, generateKeyboardLayout: function (t, e) { var a = [1, 2, 3, 4, 5, 6, 7, 8, 9]; if (t)
        for (var i = a.length - 1; i > 0; i--) {
            var s = Math.floor(Math.random() * (i + 1)), o = [a[s], a[i]];
            a[i] = o[0], a[s] = o[1];
        } return e && (a = [7, 8, 9, 4, 5, 6, 1, 2, 3]), a.push(0), a; }, regenerateKeyboardLayout: function () { var t = this.generateKeyboardLayout(this.data.isKeyboardRandom, this.data.isReversedKeyboard); this.setData({
        keyboardLayout: t
    }); }, init: function (t) { if (this.data.isPKMode)
        this.initPKQuestion();
    else {
        t = parseInt(t);
        var e, a, s, o = 0, n = 0;
        switch ((new Date).getTime(), t) {
            case -1:
                var r, c = this.data.powerTypeConfig;
                if ("range" === c.rangeType && (c.baseMin || c.baseMax)) {
                    var l = parseInt(c.baseMin) || 1, d = parseInt(c.baseMax) || 999;
                    r = this.GetRandomNum(l, d);
                }
                else {
                    var u = Math.pow(10, c.baseDigits - 1), f = Math.pow(10, c.baseDigits) - 1;
                    r = this.GetRandomNum(u, f);
                }
                e = r, "square" === c.powerModes[Math.floor(Math.random() * c.powerModes.length)] ? (s = "square", a = 2) : (s = "cube", a = 3);
                break;
            case 0:
                var m = this.data.customTypeConfig, g = Math.pow(10, m.firstDigits - 1), p = Math.pow(10, m.firstDigits) - 1;
                if (e = this.GetRandomNum(g, p), s = m.operators[Math.floor(Math.random() * m.operators.length)], "digits" === m.secondType) {
                    var w = Math.pow(10, m.secondDigits - 1), x = Math.pow(10, m.secondDigits) - 1;
                    a = this.GetRandomNum(w, x);
                }
                else if ("range" === m.secondType) {
                    var y = parseInt(m.secondRangeMin) || 10, v = parseInt(m.secondRangeMax) || 99;
                    a = this.GetRandomNum(y, v);
                }
                else
                    a = parseInt(m.secondFixed);
                if ("-" === s && e < a) {
                    var k = e;
                    e = a, a = k;
                }
                break;
            case 1:
                s = (e = this.GetRandomNum(11, 99)) > (a = this.GetRandomNum(11, 99)) ? "-" : "+";
                break;
            case 2:
                e = this.GetRandomNum(101, 999), a = this.GetRandomNum(101, 999), s = "+";
                break;
            case 3:
                var b = this.GetRandomNum(1, 898);
                e = (a = this.GetRandomNum(101, 999 - b)) + b, s = "-";
                break;
            case 4:
                e = this.GetRandomNum(11, 99), a = this.GetRandomNum(2, 9), s = "×";
                break;
            case 5:
                e = this.GetRandomNum(11, 99), a = this.GetRandomNum(11, 99), s = "×";
                break;
            case 6:
                e = this.GetRandomNum(101, 999), a = this.GetRandomNum(2, 9), s = "/";
                break;
            case 7:
                e = this.GetRandomNum(100, 999), a = this.GetRandomNum(2, 9), s = "×";
                break;
            case 8:
                e = this.GetRandomNum(10, 99), a = this.GetRandomNum(10, 99), o = this.GetRandomNum(10, 99), n = this.GetRandomNum(10, 99), s = "+";
                break;
            case 9:
                s = (e = this.GetRandomNum(101, 999)) > (a = this.GetRandomNum(101, 999)) ? "-" : "+";
                break;
            case 10:
                a = e = this.GetRandomNum(11, 30), s = "×";
                break;
            case 11:
                e = this.GetRandomNum(101, 999), a = this.GetRandomNum(11, 99), s = "/";
                break;
            case 12:
                e = 100, a = this.GetRandomNum(30, 89), s = "-";
                var T = this.GetRandomNum(1, 4), S = this.GetRandomNum(1, 8);
                1 != T && (e += 100 * S, a += 100 * S);
                break;
            case 13:
                e = this.GetRandomNum(11, 99), a = 11, s = "×";
                break;
            case 14:
                e = this.GetRandomNum(11, 99), a = 15, s = "×";
                break;
            case 15:
                e = this.GetRandomNum(11, 99), a = this.GetRandomNum(11, 99), s = "×";
                break;
            case 16:
                e = this.GetRandomNum(10001, 99999), a = this.GetRandomNum(101, 999), s = "/";
                break;
            case 17:
                var F = [[10, 99], [100, 999], [1e3, 9999]], D = F[Math.floor(3 * Math.random())], M = F[Math.floor(3 * Math.random())], C = this.GetRandomNum(D[0], D[1]), R = this.GetRandomNum(M[0], M[1]);
                s = Math.random() > .5 ? "+" : "-", e = C, a = R;
                break;
            case 18: e = this.GetRandomNum(101, 999), a = this.GetRandomNum(1e3, 9999), s = "/", i = "三位数除以四位数";
        }
        var A = 0;
        switch (t) {
            case -1:
                "square" === s ? A = parseFloat(e) * parseFloat(e) : "cube" === s && (A = parseFloat(e) * parseFloat(e) * parseFloat(e));
                break;
            case 0:
                switch (s) {
                    case "+":
                        A = parseFloat(e) + parseFloat(a);
                        break;
                    case "-":
                        A = parseFloat(e) - parseFloat(a);
                        break;
                    case "×":
                        A = parseFloat(e) * parseFloat(a);
                        break;
                    case "/":
                    case "÷": A = parseFloat((parseFloat(e) / parseFloat(a)).toFixed(2));
                }
                break;
            case 1:
                A = "+" === s ? parseFloat(e) + parseFloat(a) : parseFloat(e) - parseFloat(a);
                break;
            case 2:
                A = parseFloat(e) + parseFloat(a);
                break;
            case 3:
            case 12:
                A = parseFloat(e) - parseFloat(a);
                break;
            case 4:
            case 5:
            case 13:
            case 14:
            case 7:
            case 10:
            case 15:
                A = parseFloat(e) * parseFloat(a);
                break;
            case 6:
            case 11:
            case 16:
                A = parseFloat((parseFloat(e) / parseFloat(a)).toFixed(2));
                break;
            case 8:
                A = parseFloat(e) + parseFloat(a) + parseFloat(o) + parseFloat(n);
                break;
            case 9:
            case 17:
                A = "+" === s ? parseFloat(e) + parseFloat(a) : parseFloat(e) - parseFloat(a);
                break;
            case 18: A = parseFloat((parseFloat(e) / parseFloat(a)).toFixed(3));
        }
        var I = this.data.isNBackMode && this.data.num <= this.data.nback;
        if (this.setData({
            tihao: t, tixing: i, canshu1: e, canshu2: a, canshu3: o, canshu4: n, operator: s, answer: "", sbtn: h, correctAnswer: A, hideKeyboard: I, questionStartTime: Date.now()
        }), this.data.isNBackMode) {
            var N = this.data.num || 1, P = this.data.nback, H = "";
            if (N <= P)
                H = "请记忆此题答案（第".concat(N, "题）");
            else
                H = "请回答第".concat(N - P, "题的答案");
            this.setData({
                displayQuestionText: H, currentAnswerQuestion: N > P ? N - P : 0
            });
        }
    } }, initWithNum: function (t, e) { var a = this.data.num; this.data.num = e, this.init(t), this.data.num = a; }, switchChange: function () { r = 1 == r ? 2 : 1; }, click: function (t) { var e = this, i = t.currentTarget.id; if (a = t.currentTarget.dataset.tihao, "-" !== i) {
        if ("三位数除以四位数" === this.data.tixing && "clear" !== i && "delete" !== i && "back" !== i && "reback" !== i) {
            var s = this.data.answer;
            if ("enter" !== i)
                return void this.setData({
                    answer: s + i
                });
            s = parseFloat(s) / 100, this.setData({
                answer: s.toString()
            });
        }
        if ("home" !== i)
            if ("clear" !== i)
                if ("back" !== i) {
                    if ("reback" === i) {
                        if (this.data.showPKResult)
                            return void wx.showModal({
                                title: "提示", content: "确定要重新开始吗？", success: function (t) { if (t.confirm) {
                                    e.setData({
                                        currentPKIndex: 0, num: 1, answer: "", inputValue: "", time: "0:0:0", pkProgress: "1/" + e.data.pkQuestions.length, showPKResult: !1, pkAnswerList: null
                                    }), clearInterval(e.data.timer);
                                    var a = e.Timer();
                                    e.setData({
                                        timer: a
                                    }), e.data.pkQuestions = e.data.pkQuestions.map((function (t) { return o(o({}, t), {}, {
                                        userAnswer: null, isCorrect: null
                                    }); })), e.regenerateKeyboardLayout(), e.initPKQuestion();
                                } }
                            });
                        if (this.data.isPKMode) {
                            this.setData({
                                currentPKIndex: 0, num: 1, answer: "", inputValue: "", time: "0:0:0", pkProgress: "1/" + this.data.pkQuestions.length
                            }), clearInterval(this.data.timer);
                            var n = this.Timer();
                            return this.setData({
                                timer: n
                            }), this.data.pkQuestions = this.data.pkQuestions.map((function (t) { return o(o({}, t), {}, {
                                userAnswer: null, isCorrect: null
                            }); })), this.regenerateKeyboardLayout(), void this.initPKQuestion();
                        }
                        P = 1, h = "确定", c = [], this.setData({
                            num: 1, erorr: 0, answer: "", inputValue: "", time: "0:0:0", list: []
                        }), clearInterval(this.data.timer);
                        n = this.Timer();
                        return this.setData({
                            timer: n
                        }), this.regenerateKeyboardLayout(), void this.init(a);
                    }
                    if ("delete" === i) {
                        var r = (P = this.data.answer).length;
                        return P = r > 0 ? P.substr(0, r - 1) : "", void this.setData({
                            answer: P
                        });
                    }
                    if ("." !== i)
                        if ("enter" !== i) {
                            var l = 2 == P ? i + this.data.answer : this.data.answer + i;
                            this.setData({
                                answer: l, sbtn: this.data.isPKMode ? "确定" : h
                            });
                        }
                        else {
                            if (this.data.isNBackMode && this.data.hideKeyboard) {
                                var d = this.data.num || 1, u = this.data.nback, f = ((Date.now() - this.data.questionStartTime) / 1e3).toFixed(1);
                                c.push({
                                    a: this.data.canshu1, b: this.data.canshu2, c: null, d: m(this.data.correctAnswer, this.data.tihao), dx: m(this.data.correctAnswer, this.data.tihao), e: "", f: this.data.operator, g: this.data.canshu3, h: this.data.canshu4, p: null, q: parseFloat(f)
                                });
                                var g = parseFloat(d) + 1, p = g <= u;
                                return this.setData({
                                    num: g, hideKeyboard: p, currentAnswerQuestion: 0, displayQuestionText: p ? "请记忆此题答案（第".concat(g, "题）") : ""
                                }), void this.initWithNum(a, g);
                            }
                            if (this.data.isNBackMode && !this.data.hideKeyboard) {
                                var w = this.answerNBack();
                                if (this.clearInputValue(), w && w.isFinished) {
                                    var x = this.data.time, y = this.data.timer;
                                    clearInterval(y), this.setData({
                                        haoshi: x
                                    }), this.saveHistory(w.correctCount, w.answeredCount), this.showQuizResult(w.correctCount, w.answeredCount);
                                }
                                return;
                            }
                            if (this.data.isPKMode)
                                this.handlePKAnswer();
                            else {
                                var v = this.data.num, k = this.answerNormal(), b = this.data.total;
                                if (this.clearInputValue(), v >= b) {
                                    h = "提交";
                                    var T = this.data.erorr;
                                    v = this.data.num, k || this.setData({
                                        erorr: parseFloat(T) + 1
                                    }), this.init(a);
                                    x = this.data.time, y = this.data.timer;
                                    var S = T = this.data.erorr, F = v - T;
                                    clearInterval(y);
                                    var D, M, C = this.timeStringToSeconds(x);
                                    M = 0 === this.data.tihao ? this.data.tihaolist.find((function (t) { return 0 === t.tihao; })) : this.data.tihaolist[this.data.tihao - 1];
                                    var R = "";
                                    R = 0 === parseInt(S) && M ? C <= M.time3 ? "优秀" : C <= M.time2 ? "良好" : C <= M.time1 ? "合格" : "加油" : "加油", this.setData({
                                        haoshi: x, pingjia: R
                                    });
                                    var A = c.filter((function (t) { return t.p; })).length, I = c.length;
                                    this.saveHistory(A, I), D = "共答对了：" + A + "道题，共答错了：" + (I - A) + "道题，总计用时：" + x;
                                    var N = this;
                                    wx.showModal({
                                        title: "练习结果", content: D, mask: !1, icon: "none", duration: 1e5, showCancel: !0, cancelText: "确定", confirmText: "返回", success: function (t) { t.confirm && (N.setData({
                                            showContainer: !1
                                        }), setTimeout((function () { wx.navigateBack({
                                            delta: 1
                                        }); }), 300)); }
                                    }), this.setData({
                                        num: parseFloat(v) + 1, list: c
                                    });
                                }
                                else {
                                    T = this.data.erorr;
                                    v = this.data.num, this.setData({
                                        num: parseFloat(v) + 1
                                    }), k || this.setData({
                                        erorr: parseFloat(T) + 1
                                    }), this.init(a);
                                }
                            }
                        }
                    else
                        (P = this.data.answer).indexOf(".") < 0 && this.setData({
                            answer: P + ".", isKeyboard: !1
                        });
                }
                else
                    this.data.isPKMode ? wx.switchTab({
                        url: "/pages/home/home"
                    }) : (this.setData({
                        showContainer: !1
                    }), setTimeout((function () { wx.navigateBack({
                        delta: 1
                    }); }), 300));
            else
                this.setData({
                    answer: ""
                });
        else
            wx.switchTab({
                url: "/pages/home/home"
            });
    }
    else {
        var P;
        "-" === (P = this.data.answer) ? this.setData({
            answer: ""
        }) : "" === P ? this.setData({
            answer: "-"
        }) : this.setData({
            answer: P.startsWith("-") ? P.substring(1) : "-" + P
        });
    } }, answerNormal: function () { var t = this.data, e = t.canshu1, a = t.canshu2, i = t.canshu3, s = t.canshu4, o = t.operator, n = t.answer, r = t.tihao, h = parseFloat(n), l = function (t, e, a, i, s, o) { var n = 0; switch (t) {
        case -1:
            "square" === o ? n = parseFloat(e) * parseFloat(e) : "cube" === o && (n = parseFloat(e) * parseFloat(e) * parseFloat(e));
            break;
        case 0:
            switch (o) {
                case "+":
                    n = parseFloat(e) + parseFloat(a);
                    break;
                case "-":
                    n = parseFloat(e) - parseFloat(a);
                    break;
                case "×":
                    n = parseFloat(e) * parseFloat(a);
                    break;
                case "/":
                case "÷": n = parseFloat((parseFloat(e) / parseFloat(a)).toFixed(2));
            }
            break;
        case 1:
            n = "+" === o ? parseFloat(e) + parseFloat(a) : parseFloat(e) - parseFloat(a);
            break;
        case 2:
            n = parseFloat(e) + parseFloat(a);
            break;
        case 3:
        case 12:
            n = parseFloat(e) - parseFloat(a);
            break;
        case 4:
        case 5:
        case 13:
        case 14:
        case 7:
        case 10:
        case 15:
            n = parseFloat(e) * parseFloat(a);
            break;
        case 6:
        case 11:
        case 16:
            n = parseFloat((parseFloat(e) / parseFloat(a)).toFixed(2));
            break;
        case 8:
            n = parseFloat(e) + parseFloat(a) + parseFloat(i) + parseFloat(s);
            break;
        case 9:
        case 17:
            n = "+" === o ? parseFloat(e) + parseFloat(a) : parseFloat(e) - parseFloat(a);
            break;
        case 18: n = parseFloat((parseFloat(e) / parseFloat(a)).toFixed(3));
    } return n; }(r, e, a, i, s, o), d = f(h, l, r, o), u = "minimal" === this.data.currentStyle || "night" === this.data.currentStyle; u && !d ? this.showCustomToast("×") : wx.showToast({
        title: d ? "对" : "×", icon: d ? "success" : u ? "none" : "success", image: d || u ? "" : "/images/icon002.jpg", duration: 200
    }); var g = ((Date.now() - this.data.questionStartTime) / 1e3).toFixed(1); return c.push({
        a: e, b: a, c: h, d: l, dx: m(l, r), e: d ? "✓" : "×", f: o, g: i, h: s, p: d ? 1 : 0, q: parseFloat(g)
    }), console.log("记录答案:", {
        "题号": r, "正确答案": l, "格式化后": m(l, r), "用户答案": h
    }), this.setData({
        daan: m(l, r)
    }), d; }, saveHistory: function (t, e) { var a = this.data.time, i = this.data.tihao, s = this.data.tixing, o = this.data.mode, n = this.data.nback || 0, r = e > 0 ? Math.round(t / e * 100) : 0, h = "加油"; if (t === e) {
        var u, f = this.timeStringToSeconds(a);
        (u = 0 === i ? this.data.tihaolist.find((function (t) { return 0 === t.tihao; })) : this.data.tihaolist[i - 1]) && (console.log("评价计算:", {
            "题型": 0 === i ? "自定义" : i, "总用时": f, "优秀标准": u.time3, "良好标准": u.time2, "合格标准": u.time1
        }), f <= u.time3 ? h = "优秀" : f <= u.time2 ? h = "良好" : f <= u.time1 && (h = "合格"));
    } var m = null; if (0 === i) {
        var g = this.data.operator;
        "×" === g ? m = .05 : "/" !== g && "÷" !== g || (m = .03);
    }
    else
        6 === i ? m = .01 : 11 === i || 16 === i || 18 === i ? m = .03 : 15 === i && (m = .05); var p = ("normal" !== o ? c.filter((function (t) { return null !== t.p; })) : c).map((function (t) { return {
        question: -1 === i ? "square" === t.f ? "".concat(t.a, "²") : "cube" === t.f ? "".concat(t.a, "³") : "".concat(t.a, " ").concat(t.f) : "".concat(t.a, " ").concat(t.f, " ").concat(t.b).concat(t.g ? " + " + t.g : "").concat(t.h ? " + " + t.h : ""), userAnswer: t.c || "未作答", correctAnswer: t.d, isCorrect: 1 === t.p, tihao: i, questionTime: t.q || null
    }; })), w = new Date, x = {
        date: w.getFullYear() + "-" + (w.getMonth() + 1) + "-" + w.getDate() + " " + w.getHours() + ":" + w.getMinutes() + ":" + w.getSeconds(), accuracy: r, tishu: e, duishu: t, timeTaken: a, tixing: s, evaluation: h, tihao: i, errorRange: m, mode: "normal" === o ? "" : o, nback: n, questions: p
    }; wx.getStorage({
        key: "quiz_histories", success: function (t) { var e = []; try {
            e = JSON.parse(t.data);
        }
        catch (t) {
            e = [];
        } (e = function (t) { if (!Array.isArray(t) || 0 === t.length)
            return t; var e = 0; if (t.forEach((function (t) { e += t.tishu || 0; })), e <= 1500 && t.length <= 1500)
            return l = 0, d = !1, t; if (!d) {
            console.log("首次达到阈值，清理3条最旧记录");
            for (var a = 0, i = 0; i < t.length && a < 3; i++)
                t[i].questions && (t[i] = {
                    date: t[i].date, accuracy: t[i].accuracy, tishu: t[i].tishu, duishu: t[i].duishu, timeTaken: t[i].timeTaken, tixing: t[i].tixing, evaluation: t[i].evaluation, tihao: t[i].tihao, errorRange: t[i].errorRange, mode: t[i].mode || "", _hid: t[i]._hid, isExpanded: t[i].isExpanded
                }, a++);
            return console.log("首次清理完成，清理了", a, "条记录"), d = !0, l = 0, t;
        } if (++l % 10 != 0)
            return console.log("跳过清理（计数器：", l, "）"), t; console.log("执行定期清理（计数器：", l, "）"); for (var s = 0, o = t.length, n = t.length - 1; n >= 0; n--)
            if ((s += t[n].tishu || 0) > 1500) {
                o = n + 1;
                break;
            } for (var r = 0, h = 0; h < o; h++)
            t[h].questions && (t[h] = {
                date: t[h].date, accuracy: t[h].accuracy, tishu: t[h].tishu, duishu: t[h].duishu, timeTaken: t[h].timeTaken, tixing: t[h].tixing, evaluation: t[h].evaluation, tihao: t[h].tihao, errorRange: t[h].errorRange, mode: t[h].mode || "", _hid: t[h]._hid, isExpanded: t[h].isExpanded
            }, r++); return t.length > 1500 && (t = t.slice(-1500)), console.log("定期清理完成，清理了", r, "条记录"), t; }(e)).push(x), wx.setStorage({
            key: "quiz_histories", data: JSON.stringify(e), success: function () { console.log("历史记录保存成功"); }, fail: function (t) { console.error("保存历史记录失败:", t), wx.showToast({
                title: "保存失败，存储空间不足", icon: "none", duration: 2e3
            }); }
        }); }, fail: function () { var t = [x]; wx.setStorage({
            key: "quiz_histories", data: JSON.stringify(t), success: function () { console.log("历史记录创建成功"); }, fail: function (t) { console.error("创建历史记录失败:", t), wx.showToast({
                title: "保存失败，存储空间不足", icon: "none", duration: 2e3
            }); }
        }); }
    }); }, answerNBack: function () { var t = this.data.canshu1, e = this.data.canshu2, i = this.data.canshu3, s = this.data.canshu4, o = this.data.operator, n = parseFloat(this.data.answer), r = this.data.tihao, h = this.data.num, l = this.data.nback, d = parseInt(this.data.total); if (console.log("N-back答题:", {
        "当前题号": h, "总题数": d, "回溯步数": l, "用户答案": n, "l长度": c.length
    }), h > l && h <= d + l) {
        var u = h - l, g = u - 1;
        if (console.log("验证题目:", {
            "目标题号": u, "目标索引": g, "数组长度": c.length
        }), g >= 0 && g < c.length) {
            var p = c[g].d, w = f(n, p, r, c[g].f);
            console.log("验证结果:", {
                "目标答案": p, "用户答案": n, "是否正确": w
            }), c[g].c = n, c[g].p = w ? 1 : 0, c[g].e = w ? "✓" : "×";
            var x = "minimal" === this.data.currentStyle || "night" === this.data.currentStyle;
            x && !w ? this.showCustomToast("×") : wx.showToast({
                title: w ? "对" : "×", icon: w ? "success" : x ? "none" : "success", image: w || x ? "" : "/images/icon002.jpg", duration: 200
            });
            var y = parseFloat(h) + 1, v = h < d + l;
            v && (c.push({
                a: t, b: e, c: null, d: m(this.data.correctAnswer, r), dx: m(this.data.correctAnswer, this.data.tihao), e: "", f: o, g: i, h: s, p: null
            }), console.log("记录当前题目，l长度:", c.length));
            var k = v ? y - l : 0;
            if (this.setData({
                daan: this.data.correctAnswer.toFixed(18 == r ? 3 : 2), num: y, list: c, hideKeyboard: !1, currentAnswerQuestion: k, displayQuestionText: v ? "请回答第".concat(k, "题的答案") : ""
            }), v)
                return this.initWithNum(a, y), {
                    isFinished: !1
                };
            var b = 0, T = 0, S = [];
            return c.forEach((function (t) { null !== t.p && (T++, 1 === t.p && b++, S.push(t)); })), c = S, this.setData({
                list: c
            }), console.log("N-back答题结束:", {
                "总题数": d, "已验证题数": T, "正确题数": b
            }), {
                isFinished: !0, correctCount: b, answeredCount: T
            };
        }
        return console.error("索引越界:", {
            targetIndex: g, "l长度": c.length, "目标题号": u
        }), {
            isFinished: !1
        };
    } return console.error("题号超出范围:", {
        currentNum: h, backSteps: l, total: d
    }), {
        isFinished: !1
    }; }, finishNBackQuiz: function () { }, showQuizResult: function (t, e) { e > 0 && (t / e * 100).toFixed(2); var a = ""; if (t === e) {
        var i, s = this.timeStringToSeconds(this.data.time);
        (i = 0 === this.data.tihao ? this.data.tihaolist.find((function (t) { return 0 === t.tihao; })) : this.data.tihaolist[this.data.tihao - 1]) && (a = s <= i.time3 ? "评价：优秀" : s <= i.time2 ? "评价：良好" : s <= i.time1 ? "评价：合格" : "评价：加油");
    }
    else
        a = "评价：加油"; this.setData({
        pingjia: a, num: this.data.abcde
    }); }, GetRandomNum: function (t, e) { var a = e - t, i = Math.random(); return t + Math.round(i * a); }, Timer: function () { var t = 0, e = 0, a = 0, i = this; return setInterval((function () { ++t > 59 && (t = 0, e++), e > 59 && (t = 0, e = 0, a++); var s = a + ":" + e + ":" + t; i.setData({
        time: s
    }); }), 1e3); }, inputAnswer: function (t) { this.setData({
        answer: t.detail.value, isKeyboard: !0
    }); }, handleConfirm: function (t) { this.click({
        currentTarget: {
            id: "enter", dataset: {
                tihao: this.data.tihao
            }
        }
    }), this.setData({
        focus: !0, isKeyboard: !0
    }); }, clearInputValue: function () { var t = this.data.isKeyboard; this.setData({
        inputValue: "", focus: t
    }); }, canvasswitch: function () { this.setData({
        canvasshow: 1
    }); }, toggleTimeDisplay: function () { this.setData({
        showTime: !this.data.showTime
    }); }, toggleQuestionTime: function () { this.setData({
        showQuestionTime: !this.data.showQuestionTime
    }); }, delCanvas: function () { this.setData({
        canvasshow: 0
    }); }, colorMenu: function () { this.setData({
        isColorSelect: !1
    }); }, hidecolor: function (t) { this.setData({
        isColorSelect: !0, obvious: t.currentTarget.dataset.param, color: t.currentTarget.dataset.param
    }); }, closeColorList: function () { this.setData({
        isColorSelect: !0
    }); }
}, "closeColorList", (function () { this.setData({
    isColorSelect: !0
}); })), s(t, "startX", 0), s(t, "startY", 0), s(t, "isEraserSelect", !1), s(t, "touchStart", (function (t) { this.startDraw(t.touches[0].x, t.touches[0].y); })), s(t, "mouseDown", (function (t) { this.startDraw(t.clientX, t.clientY); })), s(t, "touchMove", (function (t) { this.drawing(t.touches[0].x, t.touches[0].y); })), s(t, "mouseMove", (function (t) { this.isDrawing && this.drawing(t.clientX, t.clientY); })), s(t, "touchEnd", (function () { this.endDraw(); })), s(t, "mouseUp", (function () { this.endDraw(); })), s(t, "startDraw", (function (t, e) { this.isDrawing = !0, this.startX = t, this.startY = e, this.context = wx.createContext(), this.context.fillStyle = "#fff", this.currentStroke = {
    color: this.data.color, width: this.isEraserSelect ? this.data.eraser : this.data.pen, isEraser: this.isEraserSelect, points: [{
            x: t, y: e
        }]
}, this.isEraserSelect ? (this.context.setStrokeStyle("#FFFFFF"), this.context.setLineCap("round"), this.context.setLineJoin("round"), this.context.setLineWidth(this.data.eraser), this.context.save(), this.context.beginPath(), this.context.arc(this.startX, this.startY, 5, 0, 2 * Math.PI, !0), this.context.fill(), this.context.restore()) : (this.context.setStrokeStyle(this.data.color), this.context.setLineWidth(this.data.pen), this.context.setLineCap("round"), this.context.setLineJoin("round")); })), s(t, "drawing", (function (t, e) { this.isEraserSelect ? (this.context.save(), this.context.moveTo(this.startX, this.startY), this.context.lineTo(t, e), this.context.stroke(), this.context.restore()) : (this.context.moveTo(this.startX, this.startY), this.context.lineTo(t, e), this.context.stroke()), this.startX = t, this.startY = e, this.currentStroke && this.currentStroke.points.push({
    x: t, y: e
}), wx.drawCanvas({
    canvasId: "myCanvas", reserve: !0, actions: this.context.getActions()
}); })), s(t, "endDraw", (function () { if (this.isDrawing = !1, this.currentStroke && this.currentStroke.points.length > 1) {
    var t = this.data.drawHistory || [];
    t.push(this.currentStroke), t.length > 3 && t.shift(), this.setData({
        drawHistory: t
    });
} this.currentStroke = null; })), s(t, "clearAll", (function () { this.setData({
    isMore: "true", drawHistory: []
}); var t = wx.createContext(); t.clearRect(100, 100, 50, 50), wx.drawCanvas({
    canvasId: "myCanvas", actions: t.getActions()
}); })), s(t, "undoCanvas", (function () { var t = this.data.drawHistory || []; if (0 !== t.length) {
    t.pop();
    var e = wx.createContext();
    e.clearRect(0, 0, this.data.windowWidth || 1e3, this.data.windowHeight || 1e3), wx.drawCanvas({
        canvasId: "myCanvas", reserve: !1, actions: e.getActions()
    }), t.forEach((function (t) { var e = wx.createContext(); if (e.setStrokeStyle(t.isEraser ? "#FFFFFF" : t.color), e.setLineWidth(t.width), e.setLineCap("round"), e.setLineJoin("round"), t.points.length > 0) {
        e.moveTo(t.points[0].x, t.points[0].y);
        for (var a = 1; a < t.points.length; a++)
            e.lineTo(t.points[a].x, t.points[a].y);
        e.stroke(), wx.drawCanvas({
            canvasId: "myCanvas", reserve: !0, actions: e.getActions()
        });
    } })), this.setData({
        drawHistory: t
    });
} })), s(t, "btn_Suspension_click", (function () { wx.showToast({
    title: "点击成功", icon: "success", duration: 1e3
}); })), s(t, "buttonStart", (function (t) { this.setData({
    corner_data: 0
}), e = t.touches[0]; })), s(t, "buttonMove", (function (t) { var a = t.touches[t.touches.length - 1], i = a.clientX - e.clientX, s = a.clientY - e.clientY; e = a; var o = this.data.buttonTop + s, n = this.data.buttonLeft + i; n + 50 >= this.data.windowWidth && (n = this.data.windowWidth - 50), n <= 0 && (n = 0), o <= 0 && (o = 0), o + 50 >= this.data.windowHeight && (o = this.data.windowHeight - 50), this.setData({
    buttonTop: o, buttonLeft: n
}); })), s(t, "buttonEnd", (function (t) { })), s(t, "adLoad", (function () { console.log("Banner 广告加载成功"); })), s(t, "adError", (function (t) { console.error("Banner 广告加载失败", t); })), s(t, "adClose", (function () { console.log("Banner 广告关闭"); })), s(t, "beforeleave", (function () { if (!this.data.isPageHidden) {
    if (this.data.num > this.data.total)
        return getApp().globalData.goback = !0, void wx.navigateBack({
            delta: 1
        });
    this._isShowingModal || (this._isShowingModal = !0, this.setData({
        showExitModal: !0
    }));
} })), s(t, "onUnload", (function () { wx.offWindowResize && wx.offWindowResize(), wx.offAppHide && wx.offAppHide(); })), s(t, "onBeforeBack", (function () { return this.beforeleave(), !0; })), s(t, "onTouchMove", (function (t) { if (1 === t.touches.length) {
    var e = t.touches[0], a = this.data.startX || e.clientX;
    if (!this.data.startX)
        return void this.setData({
            startX: e.clientX
        });
    e.clientX - a > 50 && this.beforeleave();
} })), s(t, "onTouchEnd", (function () { this.setData({
    startX: 0
}); })), s(t, "onBeforeEnter", (function () { console.log("页面进入前"); })), s(t, "onEnter", (function () { console.log("页面已进入"); })), s(t, "onBeforeLeave", (function () { return this.data.isPageHidden || this.beforeleave(), !0; })), s(t, "onLeave", (function () { console.log("页面已离开"); })), s(t, "onClickOverlay", (function () { console.log("点击遮罩层"); })), s(t, "onShow", (function () { this.setData({
    isPageHidden: !1
}); var t = wx.getStorageSync("home_style") || "default", e = "night" === t; this.data.currentStyle !== t && (this.setData({
    currentStyle: t, isNightMode: e
}), "night" === t ? wx.setNavigationBarColor({
    frontColor: "#ffffff", backgroundColor: "#2d2d2d"
}) : "minimal" === t ? wx.setNavigationBarColor({
    frontColor: "#000000", backgroundColor: "#ffffff"
}) : wx.setNavigationBarColor({
    frontColor: "#000000", backgroundColor: "#e9f7eb"
})); })), s(t, "onHide", (function () { this.setData({
    isPageHidden: !0
}); })), s(t, "initPKQuestion", (function () { var t, e = this.data.pkQuestions[this.data.currentPKIndex]; if (e) {
    var a = e.question.split(" "), i = parseInt(a[0]), s = a[1], o = parseInt(a[2]), n = a[3] ? parseInt(a[4]) : null, r = a[5] ? parseInt(a[6]) : null, h = e.tihao || parseInt(null === (t = e.question.match(/题(\d+)/)) || void 0 === t ? void 0 : t[1]);
    this.setData({
        canshu1: i, canshu2: o, canshu3: n, canshu4: r, operator: s, answer: "", sbtn: "确定", tihao: h, num: this.data.currentPKIndex + 1
    });
} })), s(t, "handlePKAnswer", (function () { var t = this, e = this.data.pkQuestions[this.data.currentPKIndex], a = parseFloat(this.data.answer), i = parseFloat(e.correctAnswer), s = !1, o = this.data.tixing, n = null, r = (wx.getStorageSync("pk_records") || []).find((function (e) { return e.id === t.data.pkId; })); null !== (n = r && r.originalHistory && r.originalHistory.errorRange ? r.originalHistory.errorRange : u(o)) ? s = Math.abs((a - i) / i) <= n : s = Math.abs(a - i) < 1e-4; if (this.data.pkQuestions[this.data.currentPKIndex].userAnswer = this.data.answer, this.data.pkQuestions[this.data.currentPKIndex].isCorrect = s, wx.showToast({
    title: s ? "答对了！" : "答错了", icon: s ? "success" : "error", duration: 500
}), this.setData({
    answer: "", inputValue: ""
}), this.data.currentPKIndex >= this.data.pkQuestions.length - 1)
    this.submitPKResult();
else {
    var h = this.data.currentPKIndex + 1;
    this.setData({
        currentPKIndex: h, pkProgress: h + 1 + "/" + this.data.pkQuestions.length
    }), this.initPKQuestion();
} })), s(t, "submitPKResult", (function () { var t = this, e = this.data.pkQuestions.filter((function (t) { return t.isCorrect; })).length, a = (e / this.data.pkQuestions.length * 100).toFixed(1), i = this.data.time, s = wx.getStorageSync("pk_records") || [], n = s.find((function (e) { return e.id === t.data.pkId; })); if (n && n.originalHistory) {
    n.status = "completed", n.challenger = {
        score: a, correctCount: e, totalCount: this.data.pkQuestions.length, answers: this.data.pkQuestions.map((function (t) { return o(o({}, t), {}, {
            userAnswer: t.userAnswer || "未作答", isCorrect: t.isCorrect || !1
        }); })), timeTaken: i
    }, wx.setStorageSync("pk_records", s);
    var r, h = n.originalHistory.accuracy;
    if (a > h)
        r = "恭喜你赢了！";
    else if (a < h)
        r = "继续加油！";
    else {
        var c = this.timeStringToSeconds(i), l = this.timeStringToSeconds(n.originalHistory.timeTaken);
        r = c < l ? "恭喜你赢了！用时更短！" : c > l ? "继续加油！对方用时更短！" : "平局！";
    }
    var d = this.data.pkQuestions.map((function (t, e) { var a = n.originalHistory.questions[e]; return {
        question: t.question, myAnswer: t.userAnswer || "未作答", myIsCorrect: t.isCorrect || !1, opponentAnswer: a && a.userAnswer || "未作答", opponentIsCorrect: !!a && a.isCorrect
    }; }));
    this.setData({
        num: this.data.total + 1, pkResultText: r, pkMyScore: a, pkMyCorrect: e, pkTotalQuestions: this.data.pkQuestions.length, pkMyTime: i, pkOpponentScore: h, pkOpponentCorrect: n.originalHistory.duishu, pkOpponentTotal: n.originalHistory.tishu, pkOpponentTime: n.originalHistory.timeTaken, pkAnswerList: d, showPKResult: !0
    }), wx.setStorageSync("pk_records", s);
}
else {
    var u = this.data.pkQuestions.map((function (t) { return {
        question: t.question, myAnswer: t.userAnswer || "未作答", myIsCorrect: t.isCorrect || !1, opponentAnswer: "-", opponentIsCorrect: !1
    }; }));
    this.setData({
        num: this.data.total + 1, pkResultText: "答题完成！", pkMyScore: a, pkMyCorrect: e, pkTotalQuestions: this.data.pkQuestions.length, pkMyTime: i, pkAnswerList: u, showPKResult: !0
    });
} })), s(t, "generateAnswerComparison", (function (t, e) { var a = "\n题目对比：\n"; return t.forEach((function (t, i) { var s = e[i]; a += "\n第".concat(i + 1, "题：\n"), a += "你的答案：".concat(t.userAnswer, "（").concat(t.isCorrect ? "✓" : "✗", "）\n"), a += "对方答案：".concat(s.userAnswer, "（").concat(s.isCorrect ? "✓" : "✗", "）\n"); })), a; })), s(t, "generateAnswerDetails", (function (t) { var e = "\n答题详情：\n"; return t.forEach((function (t, a) { e += "\n第".concat(a + 1, "题：\n"), e += "题目：".concat(t.question, "\n"), e += "你的答案：".concat(t.userAnswer, "（").concat(t.isCorrect ? "✓" : "✗", "）\n"), e += "正确答案：".concat(t.correctAnswer, "\n"); })), e; })), s(t, "timeStringToSeconds", (function (t) { var e = t.split(":"); return 3600 * parseInt(e[0]) + 60 * parseInt(e[1]) + parseInt(e[2]); })), s(t, "generateShareImage", (function () { wx.showLoading({
    title: "正在生成图片...", mask: !0
}); var t = 277.5 + 22.5 * this.data.pkAnswerList.length + 75 + 67.5; this.setData({
    windowWidth: 750, contentHeight: t
}); var e = wx.createCanvasContext("shareCanvas"); e.setFillStyle("#ffffff"), e.fillRect(0, 0, 750, t), e.setLineWidth(2), e.setStrokeStyle("#096e3f"), e.beginPath(), e.moveTo(15, 8), e.lineTo(735, 8), e.stroke(); e.setFillStyle("#000000"), e.setFontSize(28), e.setTextAlign("center"), e.fillText(this.data.tixing + " - PK结果", 375, 45), e.setFontSize(16), e.fillText(this.data.pkResultText, 375, 90); e.setFillStyle("#f0f8ff"), e.fillRect(15, 102.5, 355, 150), e.setFillStyle("#f5f5f5"), e.fillRect(380, 102.5, 355, 150); e.setTextAlign("center"), e.setFontSize(16), e.setFillStyle("#096e3f"), e.fillText("我的成绩", 192.5, 137.5), e.setFontSize(30), e.setFillStyle("#333333"), e.fillText(this.data.pkMyScore + "%", 192.5, 167.5), e.setFontSize(14), e.setFillStyle("#666666"), e.fillText("".concat(this.data.pkMyCorrect, "/").concat(this.data.pkTotalQuestions, "题"), 192.5, 187.5), e.fillText(this.data.pkMyTime, 192.5, 202.5), e.setFontSize(16), e.setFillStyle("#666666"), e.fillText("对手成绩", 557.5, 137.5), e.setFontSize(30), e.setFillStyle("#333333"), e.fillText(this.data.pkOpponentScore + "%", 557.5, 167.5), e.setFontSize(14), e.setFillStyle("#666666"), e.fillText("".concat(this.data.pkOpponentCorrect, "/").concat(this.data.pkOpponentTotal, "题"), 557.5, 187.5), e.fillText(this.data.pkOpponentTime, 557.5, 202.5); e.setFontSize(14), e.setFillStyle("#fff5e6"), e.fillRect(15, 277, 720, 37.5), e.setFillStyle("#333333"); e.fillText("题目", 30, 299.75), e.fillText("你的答案", 375, 299.75), e.fillText("对手答案", 555, 299.75), this.data.pkAnswerList.forEach((function (t, a) { var i = 322.5 + 22.5 * a; a % 2 == 0 && (e.setFillStyle("#f9f9f9"), e.fillRect(15, i - 11.25, 720, 22.5)), e.setTextAlign("left"), e.setFillStyle("#000000"), e.fillText("".concat(a + 1, ". ").concat(t.question), 30, i), e.setFillStyle(t.myIsCorrect ? "#096e3f" : "#ff0000"), e.fillText("".concat(t.myAnswer).concat(t.myIsCorrect ? "✓" : "✗"), 375, i), e.setFillStyle(t.opponentIsCorrect ? "#096e3f" : "#ff0000"), e.fillText("".concat(t.opponentAnswer).concat(t.opponentIsCorrect ? "✓" : "✗"), 555, i); })), e.setLineWidth(2), e.setStrokeStyle("#096e3f"), e.beginPath(), e.moveTo(15, t - 75 + 8), e.lineTo(735, t - 75 + 8), e.stroke(), e.setFontSize(16), e.setTextAlign("center"), e.setFillStyle("#999999"), e.fillText("行测小助手", 375, t - 15), e.draw(!1, (function () { setTimeout((function () { wx.canvasToTempFilePath({
    canvasId: "shareCanvas", success: function (t) { wx.hideLoading(), wx.showShareImageMenu({
        path: t.tempFilePath, success: function () { console.log("显示分享菜单成功"); }, fail: function (t) { console.error("显示分享菜单失败:", t), wx.showToast({
            title: "分享失败", icon: "none"
        }); }
    }); }, fail: function (t) { console.error("生成图片失败:", t), wx.hideLoading(), wx.showToast({
        title: "生成图片失败", icon: "none"
    }); }
}); }), 200); })); })), s(t, "startPK", (function () { this.setData({
    showPKConfirm: !1
}); var t = this.Timer(); this.setData({
    timer: t
}), this.initPKQuestion(); })), s(t, "cancelPK", (function () { wx.showModal({
    title: "提示", content: "确定要放弃本次PK吗？", success: function (t) { t.confirm && wx.switchTab({
        url: "/pages/home/home"
    }); }
}); })), s(t, "preventTouchMove", (function () { })), s(t, "confirmButtonStart", (function (t) { var e = t.touches[0]; this.setData({
    confirmStartX: e.clientX, confirmStartY: e.clientY, confirmHasMoved: !1
}); })), s(t, "confirmButtonMove", (function (t) { var e = t.touches[t.touches.length - 1], a = this.data.confirmStartX, i = this.data.confirmStartY, s = e.clientX - a, o = e.clientY - i, n = this.data.windowWidth; if (!(Math.sqrt(s * s + o * o) / n * 750 < 30)) {
    this.setData({
        confirmHasMoved: !0
    });
    var r = this.data.confirmButtonTop + .5 * (e.clientY - i), h = this.data.confirmButtonLeft + .5 * (e.clientX - a);
    h + 50 >= this.data.windowWidth && (h = this.data.windowWidth - 50), h <= 0 && (h = 0), r <= 0 && (r = 0), r + 50 >= this.data.windowHeight && (r = this.data.windowHeight - 50), this.setData({
        confirmButtonTop: r, confirmButtonLeft: h, confirmStartX: e.clientX, confirmStartY: e.clientY
    });
} })), s(t, "confirmButtonEnd", (function (t) { this.data.confirmHasMoved || this.click({
    currentTarget: {
        id: "enter", dataset: {
            tihao: this.data.tihao
        }
    }
}); })), s(t, "restartButtonStart", (function (t) { var e = t.touches[0]; this.setData({
    restartStartX: e.clientX, restartStartY: e.clientY, restartHasMoved: !1
}); })), s(t, "restartButtonMove", (function (t) { var e = t.touches[t.touches.length - 1], a = this.data.restartStartX, i = this.data.restartStartY, s = e.clientX - a, o = e.clientY - i, n = this.data.windowWidth; if (!(Math.sqrt(s * s + o * o) / n * 750 < 10)) {
    this.setData({
        restartHasMoved: !0
    });
    var r = this.data.restartButtonTop + .5 * (e.clientY - i), h = this.data.restartButtonLeft + .5 * (e.clientX - a);
    h + 50 >= this.data.windowWidth && (h = this.data.windowWidth - 50), h <= 0 && (h = 0), r <= 0 && (r = 0), r + 50 >= this.data.windowHeight && (r = this.data.windowHeight - 50), this.setData({
        restartButtonTop: r, restartButtonLeft: h, restartStartX: e.clientX, restartStartY: e.clientY
    });
} })), s(t, "restartButtonEnd", (function (t) { this.data.restartHasMoved || this.click({
    currentTarget: {
        id: "reback", dataset: {
            tihao: this.data.tihao
        }
    }
}); })), s(t, "showCustomToast", (function (t) { var e = this; this.data.toastTimer && clearTimeout(this.data.toastTimer), this.setData({
    showToast: !0, toastMessage: t
}); var a = setTimeout((function () { e.setData({
    showToast: !1, toastMessage: ""
}); }), 300); this.setData({
    toastTimer: a
}); })), s(t, "confirmExit", (function () { this._isShowingModal = !1, this._isConfirmed = !0, this.setData({
    showExitModal: !1
}), getApp().globalData.goback = !0, wx.navigateBack({
    delta: 1
}); })), s(t, "cancelExit", (function () { this._isShowingModal = !1, this.setData({
    showExitModal: !1, showContainer: !0
}); })), s(t, "preventBubble", (function () { })), s(t, "adLoad", (function (t) { console.log("广告加载成功", t); })), s(t, "adError", (function (t) { console.log("广告加载失败", t); })), s(t, "adClose", (function (t) { console.log("广告关闭", t); })), s(t, "keyboardResizeStart", (function (t) { this.setData({
    resizeStartY: t.touches[0].clientY, resizeStartX: t.touches[0].clientX, resizeStartHeight: this.data.keyHeight, resizeStartWidth: this.data.keyWidth, resizeStartBottom: this.data.keyboardBottom
}); })), s(t, "keyboardResizeMove", (function (t) { var e = this, a = t.touches[0].clientY, i = t.touches[0].clientX, s = this.data.resizeStartY - a, o = i - this.data.resizeStartX, n = Math.abs(o), r = Math.abs(s), h = null; if (n > r && n > 5) {
    var c = this.data.resizeStartBottom + o / 15;
    h = {
        keyboardBottom: c = Math.max(3, Math.min(10, c))
    };
}
else if (r > n && r > 5) {
    var l = this.data.resizeStartHeight + s / 20, d = 3.25 * (l = Math.max(6, Math.min(10, l)));
    h = {
        keyHeight: l, keyWidth: d = Math.max(19.5, Math.min(29, d))
    };
} h && (this.data._pendingResizeData = h, this.data._resizeThrottleTimer || (this.data._resizeThrottleTimer = setTimeout((function () { e.data._pendingResizeData && (e.setData(e.data._pendingResizeData), e.data._pendingResizeData = null), e.data._resizeThrottleTimer = null; }), 16))); })), s(t, "keyboardResizeEnd", (function (t) { this.data._pendingResizeData && (this.setData(this.data._pendingResizeData), this.data._pendingResizeData = null), this.data._resizeThrottleTimer && (clearTimeout(this.data._resizeThrottleTimer), this.data._resizeThrottleTimer = null), this.setData({
    resizeStartY: 0, resizeStartX: 0, resizeStartHeight: 0, resizeStartWidth: 0, resizeStartBottom: 0
}); })), s(t, "onResizeHandleTap", (function (t) { var e = Date.now(); e - this.data.lastTapTime < 300 && (this.setData({
    keyHeight: 8, keyWidth: 26, keyboardBottom: 4
}), wx.showToast({
    title: "已恢复默认", icon: "none", duration: 1e3
})), this.setData({
    lastTapTime: e
}); })), s(t, "alignKeyboardLeft", (function (t) { "flex-end" === this.data.keyboardAlign ? this.setData({
    keyboardAlign: "center", showLeftArrow: !0, showRightArrow: !0
}) : this.setData({
    keyboardAlign: "flex-start", showLeftArrow: !1, showRightArrow: !0
}); })), s(t, "alignKeyboardRight", (function (t) { "flex-start" === this.data.keyboardAlign ? this.setData({
    keyboardAlign: "center", showLeftArrow: !0, showRightArrow: !0
}) : this.setData({
    keyboardAlign: "flex-end", showLeftArrow: !0, showRightArrow: !1
}); })), t));
