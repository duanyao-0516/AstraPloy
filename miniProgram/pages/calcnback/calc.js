"use strict";
var t, a, e, i = require("../../@babel/runtime/helpers/objectSpread2"), o = require("../../@babel/runtime/helpers/typeof"), n = getApp(), s = 1, r = "确定", h = [];
Page({
    data: {
        moshi: 1, hideKeyboard: !0, previousCorrectAnswer: 1, userAnswer: "", correctAnswer: "", isLoading: !1, isKeyboard: !1, list: [], pingjia: "", haoshi: "0", daan: "", canshu1: "1", canshu2: "1", canshu3: "1", canshu4: "1", operator: "+", answer: "", num: 1, erorr: "-1", time: "0:0:0", timer: "", total: "10", abcde: 12, tixing: "", btnLeft: 0, btnTop: 0, startX: 0, startY: 0, isLPencilSelect: !1, isMPencilSelect: !1, isSPencilSelect: !0, isColorSelect: !0, isEraser: !1, isMore: !0, obvious: "black", touch: {
            distance: 0, scale: 1, baseWidth: null, baseHeight: null, scaleWidth: null, scaleHeight: null
        }, pen: 3, color: "#000000", eraser: 20, buttonTop: 0, confirmButtonTop: 0, confirmButtonLeft: 0, restartButtonTop: 0, restartButtonLeft: 0, confirmStartPoint: null, restartStartPoint: null, windowHeight: "", windowWidth: "", corner_data: "拖", tihaolist: [{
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
            }], isReversedKeyboard: !1, isPenMode: !1, isNightMode: !1, mode: "1-back", showContainer: !0, isPageHidden: !1, title: "", nback: 1
    }, noTouch: function () { }, methods: {
        btnTouchStart: function (t) { this.startX = t.touches[0].clientX - this.btnLeft, this.startY = t.touches[0].clientY - this.btnTop; }, btnTouchMove: function (t) { var a = t.touches[0].clientX - this.startX, e = t.touches[0].clientY - this.startY; a < 0 && (a = 0), e < 0 && (e = 0), this.btnLeft = a + "px", this.btnTop = e + "px"; }, btnTouchEnd: function (t) { }
    }, beforeleave: function () { var t = this; if (!this.data.isPageHidden) {
        if (this.data.num > this.data.total)
            return getApp().globalData.goback = !0, void wx.navigateBack({
                delta: 1
            });
        this._isShowingModal || (this._isShowingModal = !0, wx.showModal({
            title: "提示", content: "确定要退出当前练习吗？", success: function (a) { (t._isShowingModal = !1, a.confirm) ? (t._isConfirmed = !0, getApp().globalData.goback = !0, wx.navigateBack({
                delta: 1
            })) : t.setData({
                showContainer: !0
            }); }
        }));
    } }, onBackPress: function () { return this.beforeleave(), !0; }, onLoad: function (t) { var o = this, c = t.title || "两位数加减", d = (t.mode || "1-back").toLowerCase(), u = "2-back" === d ? 2 : 1; console.log("初始化参数:", {
        "标题": c, "模式": d, "N值": u
    }), this.setData({
        title: c, nback: u, mode: d, showContainer: !0, moshi: u
    }), wx.onWindowResize && wx.onWindowResize((function (t) { var a = t.size; o._lastSize && a.windowWidth > o._lastSize.windowWidth && o.beforeleave(), o._lastSize = a; })), wx.onAppHide && wx.onAppHide((function () { o._isConfirmed || o.beforeleave(); })), a = t.tihao, e = t.tixing, s = 1, r = "确定", this.init(a); var l = this.Timer(); h = [], n.globalData.gtotal || (n.globalData.gtotal = 10), this.setData({
        total: n.globalData.gtotal, abcde: "2-back" === d ? parseInt(n.globalData.gtotal) + 3 : parseInt(n.globalData.gtotal) + 2, mode: d
    }), this.setData({
        timer: l, l: [], list: []
    }); var m = "2-back" === this.data.mode ? 2 : 1; this.setData({
        moshi: m
    }), this.setData({
        corner_data: "拖"
    }); var g = this; wx.getSystemInfo({
        success: function (t) { console.log(t), console.log("height=" + t.windowHeight), console.log("width=" + t.windowWidth), g.setData({
            windowHeight: t.windowHeight, windowWidth: t.windowWidth, confirmButtonTop: .3 * t.windowHeight, confirmButtonLeft: .7 * t.windowWidth, restartButtonTop: .3 * t.windowHeight, restartButtonLeft: .1 * t.windowWidth
        }); }
    }); var f = this.data.tihaolist.map((function (t) { return i(i({}, t), {}, {
        time1: parseInt(o.data.total * t.hege), time2: parseInt(o.data.total * t.lianghao), time3: parseInt(o.data.total * t.youxian)
    }); })); this.setData({
        tihaolist: f
    }); var w = wx.getStorageSync("isReversedKeyboard") || !1; this.setData({
        isReversedKeyboard: w
    }); var b = wx.getStorageSync("isPenMode") || !1; this.setData({
        isPenMode: b
    }); var p = wx.getStorageSync("isNightMode") || !1; this.setData({
        isNightMode: p
    }), p && wx.setNavigationBarColor({
        frontColor: "#ffffff", backgroundColor: "#2d2d2d", animation: {
            duration: 200, timingFunc: "easeIn"
        }
    }); }, init: function (t) { t = parseInt(t); var a, i, o, n = 0, s = 0; (new Date).getTime(); var h = this.data.num <= ("2-back" === this.data.mode ? 2 : 1); switch (this.setData({
        hideKeyboard: h
    }), t) {
        case 1:
            o = (a = this.GetRandomNum(11, 99)) > (i = this.GetRandomNum(11, 99)) ? "-" : "+";
            break;
        case 2:
            a = this.GetRandomNum(101, 999), i = this.GetRandomNum(101, 999), o = "+";
            break;
        case 3:
            var c = 0;
            (a = this.GetRandomNum(101, 999)) < (i = this.GetRandomNum(101, 999)) && (c = a, a = i, i = c), o = "-";
            break;
        case 4:
            a = this.GetRandomNum(11, 99), i = this.GetRandomNum(2, 9), o = "×";
            break;
        case 5:
            a = this.GetRandomNum(11, 99), i = this.GetRandomNum(11, 99), o = "×";
            break;
        case 6:
            a = this.GetRandomNum(101, 999), i = this.GetRandomNum(2, 9), o = "/";
            break;
        case 7:
            a = this.GetRandomNum(100, 999), i = this.GetRandomNum(2, 9), o = "×";
            break;
        case 8:
            a = this.GetRandomNum(10, 99), i = this.GetRandomNum(10, 99), n = this.GetRandomNum(10, 99), s = this.GetRandomNum(10, 99), o = "+";
            break;
        case 9:
            o = (a = this.GetRandomNum(101, 999)) > (i = this.GetRandomNum(101, 999)) ? "-" : "+";
            break;
        case 10:
            i = a = this.GetRandomNum(11, 30), o = "×";
            break;
        case 11:
            a = this.GetRandomNum(101, 999), i = this.GetRandomNum(11, 99), o = "/";
            break;
        case 12:
            a = 100, i = this.GetRandomNum(30, 89), o = "-";
            var d = this.GetRandomNum(1, 4), u = this.GetRandomNum(1, 8);
            1 != d && (a += 100 * u, i += 100 * u);
            break;
        case 13:
            a = this.GetRandomNum(11, 99), i = 11, o = "×";
            break;
        case 14:
            a = this.GetRandomNum(11, 99), i = 15, o = "×";
            break;
        case 15:
            a = this.GetRandomNum(11, 99), i = this.GetRandomNum(11, 99), o = "×";
            break;
        case 16:
            a = this.GetRandomNum(10001, 99999), i = this.GetRandomNum(101, 999), o = "/";
            break;
        case 17:
            var l = [[10, 99], [100, 999], [1e3, 9999]], m = l[Math.floor(3 * Math.random())], g = l[Math.floor(3 * Math.random())], f = this.GetRandomNum(m[0], m[1]), w = this.GetRandomNum(g[0], g[1]);
            o = Math.random() > .5 ? "+" : "-", a = f, i = w;
            break;
        case 18: a = this.GetRandomNum(101, 999), i = this.GetRandomNum(1e3, 9999), o = "/", e = "三位数除以四位数";
    } this.setData({
        tihao: t, tixing: e, canshu1: a, canshu2: i, canshu3: n, canshu4: s, operator: o, answer: "", sbtn: r
    }); var b = function (t, a, e, i, o, n) { var s = 0; switch (t) {
        case 1:
            s = "+" === n ? parseFloat(a) + parseFloat(e) : parseFloat(a) - parseFloat(e);
            break;
        case 2:
            s = parseFloat(a) + parseFloat(e);
            break;
        case 3:
        case 12:
            s = parseFloat(a) - parseFloat(e);
            break;
        case 4:
        case 5:
        case 13:
        case 14:
        case 7:
        case 10:
        case 15:
            s = parseFloat(a) * parseFloat(e);
            break;
        case 6:
        case 11:
        case 16:
            s = parseFloat(parseFloat(a) / parseFloat(e));
            break;
        case 8:
            s = parseFloat(a) + parseFloat(e) + parseFloat(i) + parseFloat(o);
            break;
        case 9:
        case 17:
            s = "+" === n ? parseFloat(a) + parseFloat(e) : parseFloat(a) - parseFloat(e);
            break;
        case 18: s = parseFloat(parseFloat(a) / parseFloat(e));
    } return s; }(t, a, i, n, s, o); this.setData({
        correctAnswer: b
    }); }, switchChange: function () { s = 1 == s ? 2 : 1; }, click: function (t) { var a = this, e = t.currentTarget.id; switch (i = t.currentTarget.dataset.tihao, e) {
        case "clear":
            this.setData({
                answer: ""
            });
            break;
        case "-":
            "-" === (o = this.data.answer) ? this.setData({
                answer: ""
            }) : "" === o ? this.setData({
                answer: "-"
            }) : this.setData({
                answer: o.startsWith("-") ? o.substring(1) : "-" + o
            });
            break;
        case "reback":
            clearInterval(this.data.timer), (new Date).getTime(), h = [];
            this.data.mode;
            this.setData({
                hideKeyboard: !0, answer: "", num: "1", erorr: "-1", time: "0:0:0", timer: "", title: "", operator: e, l: [], list: []
            }), setTimeout((function () { var t = a.Timer(); a.setData({
                timer: t
            }), a.init(i); }));
            break;
        case "back":
            this.setData({
                showContainer: !1
            }), setTimeout((function () { wx.navigateBack({
                delta: 1
            }); }), 300);
            break;
        case "delete":
            var i = (o = this.data.answer).length;
            o = i > 1 ? o.substr(0, i - 1) : "", this.setData({
                answer: o
            });
            break;
        case ".":
            var o;
            (o = this.data.answer).indexOf(".") >= 0 || this.setData({
                answer: o + ".", isKeyboard: !1
            });
            break;
        case "enter":
            var n = this.data.num, s = this.answer(), c = this.data.total;
            this.clearInputValue(), this.setData({
                previousCorrectAnswer: this.data.correctAnswer
            }), this.setData({
                hideKeyboard: !1
            });
            var d = this.data.mode;
            if ("2-back" === d ? n > c + 1 : n > c) {
                r = "提交";
                var u = this.data.erorr;
                "2-back" === d && n === c + 2 || s || this.setData({
                    erorr: parseFloat(u) + 1
                }), this.init(i);
                var l = this.data.time;
                c = this.data.timer;
                clearInterval(c);
                var m = "共答对了：" + h.filter((function (t) { return 1 === t.p; })).length + "道题，共答错了：" + h.filter((function (t) { return 0 === t.p; })).length + "道题，总计用时：" + l;
                this.setData({
                    haoshi: l, num: parseFloat(n) + 1, list: h.filter((function (t) { return null !== t.p; }))
                });
                var g = h.filter((function (t) { return t.p; })).length, f = Math.round(g / h.length * 100), w = h.length, b = g, p = this.data.tihao, x = l, v = this.data.tixing, k = new Date, D = k.getFullYear() + "-" + (k.getMonth() + 1) + "-" + k.getDate() + " " + k.getHours() + ":" + k.getMinutes() + ":" + k.getSeconds(), F = function (t) { var a = t.split(":"); return 3600 * parseInt(a[0], 10) + 60 * parseInt(a[1], 10) + parseInt(a[2], 10); }(x), y = function (t, a, e, i, o) { if (t === a) {
                    var n = o.find((function (t) { return t.tihao === i; }));
                    if (n) {
                        if (console.log("评价计算:", {
                            "总用时": e, "优秀标准": n.time3, "良好标准": n.time2, "合格标准": n.time1
                        }), e <= n.time3)
                            return "优秀";
                        if (e <= n.time2)
                            return "良好";
                        if (e <= n.time1)
                            return "合格";
                    }
                    else
                        console.warn("未找到对应题号的时间标准:", i);
                } return "加油"; }(b, w, F, p, this.data.tihaolist);
                this.setData({
                    pingjia: y
                });
                var S = this;
                wx.getStorage({
                    key: "quiz_histories", success: function (t) { var a = JSON.parse(t.data); a.push({
                        date: D, accuracy: f, tishu: w, duishu: b, timeTaken: x, tixing: v, mode: S.data.mode, evaluation: y, questions: h.map((function (t) { return {
                            question: "".concat(t.a, " ").concat(t.f, " ").concat(t.b).concat(t.g ? " + " + t.g : "").concat(t.h ? " + " + t.h : ""), userAnswer: t.c || "未作答", correctAnswer: 18 == S.data.tihao ? t.dx : t.d, isCorrect: 1 === t.p
                        }; }))
                    }), wx.setStorage({
                        key: "quiz_histories", data: JSON.stringify(a)
                    }); }, fail: function () { var t = [{
                            date: D, accuracy: f, tishu: w, duishu: b, timeTaken: x, tixing: v, mode: S.data.mode, evaluation: y, questions: h.map((function (t) { return {
                                question: "".concat(t.a, " ").concat(t.f, " ").concat(t.b).concat(t.g ? " + " + t.g : "").concat(t.h ? " + " + t.h : ""), userAnswer: t.c || "未作答", correctAnswer: t.d, isCorrect: 1 === t.p
                            }; }))
                        }]; wx.setStorage({
                        key: "quiz_histories", data: JSON.stringify(t)
                    }); }
                }), wx.showModal({
                    title: "练习结果", content: m, mask: !1, icon: "none", duration: 1e5, showCancel: !0, cancelText: "确定", confirmText: "返回", success: function (t) { t.confirm && wx.navigateBack(); }
                }), this.setData({
                    num: parseFloat(n) + 1, list: h
                });
            }
            else {
                u = this.data.erorr, n = this.data.num;
                this.setData({
                    isKeyboard: !1
                }), this.setData({
                    num: parseFloat(n) + 1
                }), s || this.setData({
                    erorr: parseFloat(u) + 1
                }), this.init(i);
            }
            break;
        default:
            var N;
            N = 2 == o ? e + this.data.answer : this.data.answer + e, this.setData({
                answer: N, sbtn: r
            });
    } }, answer: function () { var t = this.data.canshu1, a = this.data.canshu2, e = this.data.canshu3, i = this.data.canshu4, n = this.data.operator, s = parseFloat(this.data.answer), r = this.data.tihao, c = this.data.num, d = this.data.mode, u = "2-back" === d ? 2 : 1, l = parseInt(this.data.total); if (console.log("当前状态:", {
        "题号": c, "模式": d, "用户答案": s, "当前题目参数": {
            canshu1: t, canshu2: a, canshu3: e, canshu4: i, operator: n
        }
    }), c <= u)
        return console.log("第".concat(c, "题：仅展示，不检查答案（").concat(d, "模式）")), this.setData({
            hideKeyboard: !0
        }), h.push({
            a: t, b: a, c: null, d: this.data.correctAnswer.toFixed(2), dx: 18 == this.data.tihao ? this.data.correctAnswer.toFixed(3) : this.data.correctAnswer.toFixed(2), e: "", f: n, g: e, h: i, p: null
        }), !0; var m = c - u - 1; if (m >= 0 && m < h.length) {
        var g = function (t, a, e) { console.log("开始检查答案:", {
            "用户答案": t, "正确答案": a, "题号": e, "类型": {
                "用户答案类型": o(t), "正确答案类型": o(a)
            }
        }); var i = !1; return 6 != e && 11 != e && 15 != e && 16 != e ? (i = t == a, console.log("普通题目判断:", {
            "判断方式": "完全相等", "结果": i, "判断过程": "".concat(t, " == ").concat(a, " = ").concat(i)
        })) : 6 == e ? (i = .99 * a <= t && t <= 1.01 * a, console.log("题号6判断:", {
            "判断方式": "允许1%误差", "结果": i, "允许范围": {
                "最小值": (.99 * a).toFixed(4), "最大值": (1.01 * a).toFixed(4)
            }, "判断过程": "".concat((.99 * a).toFixed(4), " <= ").concat(t, " <= ").concat((1.01 * a).toFixed(4), " = ").concat(i)
        })) : 11 == e || 16 == e ? (i = .97 * a <= t && t <= 1.03 * a, console.log("题号11或16判断:", {
            "判断方式": "允许3%误差", "结果": i, "允许范围": {
                "最小值": (.97 * a).toFixed(4), "最大值": (1.03 * a).toFixed(4)
            }, "判断过程": "".concat((.97 * a).toFixed(4), " <= ").concat(t, " <= ").concat((1.03 * a).toFixed(4), " = ").concat(i)
        })) : 15 == e && (i = .95 * a <= t && t <= 1.05 * a, console.log("题号15判断:", {
            "判断方式": "允许5%误差", "结果": i, "允许范围": {
                "最小值": (.95 * a).toFixed(4), "最大值": (1.05 * a).toFixed(4)
            }, "判断过程": "".concat((.95 * a).toFixed(4), " <= ").concat(t, " <= ").concat((1.05 * a).toFixed(4), " = ").concat(i)
        })), console.log("最终判断结果:", {
            "用户答案": t, "正确答案": a, "题号": e, "是否正确": i
        }), i; }(s, h[m].d, r);
        return h[m].c = s, h[m].p = g ? 1 : 0, h[m].e = g ? "✓" : "×", c <= l && h.push({
            a: t, b: a, c: null, d: this.data.correctAnswer.toFixed(2), dx: 18 == this.data.tihao ? this.data.correctAnswer.toFixed(3) : this.data.correctAnswer.toFixed(2), e: "", f: n, g: e, h: i, p: null
        }), wx.showToast({
            title: g ? "对" : "错", icon: "success", image: g ? "" : "/images/icon002.jpg", duration: 200
        }), g;
    } return !1; }, GetRandomNum: function (t, a) { var e = a - t, i = Math.random(); return t + Math.round(i * e); }, compareAnswers: function (t) { var a = parseFloat(this.data.previousCorrectAnswer), e = !1; return isNaN(a) || t !== a || (e = !0), e; }, Timer: function () { var t = 0, a = 0, e = 0, i = this; return setInterval((function () { ++t > 59 && (t = 0, a++), a > 59 && (t = 0, a = 0, e++); var o = e + ":" + a + ":" + t; i.setData({
        time: o
    }); }), 1e3); }, inputAnswer: function (t) { this.setData({
        answer: t.detail.value, isKeyboard: !0
    }); }, clearInputValue: function () { var t = this.data.isKeyboard; this.setData({
        inputValue: "", focus: t
    }); }, canvasswitch: function () { this.setData({
        canvasshow: 1
    }); }, delCanvas: function () { this.setData({
        canvasshow: 0
    }); }, colorMenu: function () { this.setData({
        isColorSelect: !1
    }); }, hidecolor: function (t) { this.setData({
        isColorSelect: !0, obvious: t.currentTarget.dataset.param, color: t.currentTarget.dataset.param
    }); }, startX: 0, startY: 0, isEraserSelect: !1, touchStart: function (t) { this.startX = t.changedTouches[0].x, this.startY = t.changedTouches[0].y, this.context = wx.createContext(), this.context.fillStyle = "#fff", this.isEraserSelect ? (this.context.setStrokeStyle("#FFFFFF"), this.context.setLineCap("round"), this.context.setLineJoin("round"), this.context.setLineWidth(this.data.eraser), this.context.save(), this.context.beginPath(), this.context.arc(this.startX, this.startY, 5, 0, 2 * Math.PI, !0), this.context.fill(), this.context.restore()) : (this.context.setStrokeStyle(this.data.color), this.context.setLineWidth(this.data.pen), this.context.setLineCap("round"), this.context.beginPath()); }, touchMove: function (t) { var a = t.changedTouches[0].x, e = t.changedTouches[0].y; this.isEraserSelect ? (this.context.save(), this.context.moveTo(this.startX, this.startY), this.context.lineTo(a, e), this.context.stroke(), this.context.restore(), this.startX = a, this.startY = e) : (this.context.moveTo(this.startX, this.startY), this.context.lineTo(a, e), this.context.stroke(), this.startX = a, this.startY = e), wx.drawCanvas({
        canvasId: "myCanvas", reserve: !0, actions: this.context.getActions()
    }); }, touchEnd: function () { }, clearAll: function () { this.setData({
        isMore: "true"
    }); var t = wx.createContext(); t.clearRect(100, 100, 50, 50), wx.drawCanvas({
        canvasId: "myCanvas", actions: t.getActions()
    }); }, btn_Suspension_click: function () { wx.showToast({
        title: "点击成功", icon: "success", duration: 1e3
    }); }, buttonStart: function (a) { this.setData({
        corner_data: 0
    }), t = a.touches[0]; }, buttonMove: function (a) { var e = a.touches[a.touches.length - 1], i = e.clientX - t.clientX, o = e.clientY - t.clientY; t = e; var n = this.data.buttonTop + o, s = this.data.buttonLeft + i; s + 50 >= this.data.windowWidth && (s = this.data.windowWidth - 50), s <= 0 && (s = 0), n <= 0 && (n = 0), n + 50 >= this.data.windowHeight && (n = this.data.windowHeight - 50), this.setData({
        buttonTop: n, buttonLeft: s
    }); }, buttonEnd: function (t) { }, adLoad: function () { console.log("Banner 广告加载成功"); }, adError: function (t) { console.error("Banner 广告加载失败", t); }, adClose: function () { console.log("Banner 广告关闭"); }, handleConfirm: function (t) { this.click({
        currentTarget: {
            id: "enter", dataset: {
                tihao: this.data.tihao
            }
        }
    }), this.setData({
        focus: !0, isKeyboard: !0
    }); }, onUnload: function () { wx.offWindowResize && wx.offWindowResize(), wx.offAppHide && wx.offAppHide(); }, onBeforeBack: function () { return this.beforeleave(), !0; }, onTouchMove: function (t) { if (1 === t.touches.length) {
        var a = t.touches[0], e = this.data.startX || a.clientX;
        if (!this.data.startX)
            return void this.setData({
                startX: a.clientX
            });
        a.clientX - e > 50 && this.beforeleave();
    } }, onTouchEnd: function () { this.setData({
        startX: 0
    }); }, onShow: function () { this.setData({
        isPageHidden: !1
    }); }, onHide: function () { this.setData({
        isPageHidden: !0
    }); }, onBeforeEnter: function () { console.log("页面进入前"); }, onEnter: function () { console.log("页面已进入"); }, onBeforeLeave: function () { return this.data.isPageHidden || this.beforeleave(), !0; }, onLeave: function () { console.log("页面已离开"); }, onClickOverlay: function () { console.log("点击遮罩层"); }, confirmButtonStart: function (t) { this.setData({
        confirmStartPoint: t.touches[0]
    }); }, confirmButtonMove: function (t) { var a = t.touches[t.touches.length - 1], e = a.clientX - this.data.confirmStartPoint.clientX, i = a.clientY - this.data.confirmStartPoint.clientY, o = this.data.confirmButtonTop + i, n = this.data.confirmButtonLeft + e; n + 75 >= this.data.windowWidth && (n = this.data.windowWidth - 75), n <= 0 && (n = 0), o <= 0 && (o = 0), o + 75 >= this.data.windowHeight && (o = this.data.windowHeight - 75), this.setData({
        confirmButtonTop: o, confirmButtonLeft: n, confirmStartPoint: a
    }); }, confirmButtonEnd: function (t) { }, restartButtonStart: function (t) { this.setData({
        restartStartPoint: t.touches[0]
    }); }, restartButtonMove: function (t) { var a = t.touches[t.touches.length - 1], e = a.clientX - this.data.restartStartPoint.clientX, i = a.clientY - this.data.restartStartPoint.clientY, o = this.data.restartButtonTop + i, n = this.data.restartButtonLeft + e; n + 75 >= this.data.windowWidth && (n = this.data.windowWidth - 75), n <= 0 && (n = 0), o <= 0 && (o = 0), o + 75 >= this.data.windowHeight && (o = this.data.windowHeight - 75), this.setData({
        restartButtonTop: o, restartButtonLeft: n, restartStartPoint: a
    }); }, restartButtonEnd: function (t) { }
});
