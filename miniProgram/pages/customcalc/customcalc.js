"use strict";
getApp();
var t = [];
Page({
    data: {
        canshu1: "1", canshu2: "1", operator: "+", answer: "", num: 1, time: "0:0:0", timer: "", total: 10, list: [], firstDigits: 2, operators: ["+"], secondType: "digits", secondDigits: 2, secondFixed: "", tixing: "自定义", mode: "normal", nback: 0, isNBackMode: !1, currentAnswerQuestion: 0, displayQuestionText: "", hideKeyboard: !1, abcde: 11
    }, onLoad: function (a) { this.setData({
        firstDigits: parseInt(a.firstDigits), operators: JSON.parse(a.operators), secondType: a.secondType, secondDigits: parseInt(a.secondDigits), secondFixed: a.secondFixed, tixing: a.tixing || "自定义", mode: a.mode || "normal", nback: "2-back" === a.mode ? 2 : "1-back" === a.mode ? 1 : 0, isNBackMode: "normal" !== a.mode
    }); var s = this.data.nback; this.data.isNBackMode ? this.setData({
        total: 10, abcde: 10 + s + 1
    }) : this.setData({
        total: 10, abcde: 11
    }), this.initCustomQuestion(); var i = this.Timer(); t = [], this.setData({
        timer: i, list: []
    }); }, initCustomQuestion: function () { var t, a, s, i = this.data; if (t = this.generateRandomNumber(i.firstDigits), s = i.operators[Math.floor(Math.random() * i.operators.length)], a = "digits" === i.secondType ? this.generateRandomNumber(i.secondDigits) : parseInt(i.secondFixed), "-" === s && t < a) {
        var e = [a, t];
        t = e[0], a = e[1];
    }
    else
        "÷" === s && (t = a * this.generateRandomNumber(i.firstDigits - 1)); var n = 0; switch (s) {
        case "+":
            n = t + a;
            break;
        case "-":
            n = t - a;
            break;
        case "×":
            n = t * a;
            break;
        case "÷": n = t / a;
    } this.setData({
        canshu1: t.toString(), canshu2: a.toString(), operator: s, correctAnswer: n
    }); }, generateRandomNumber: function (t) { var a = Math.pow(10, t - 1), s = Math.pow(10, t) - 1; return Math.floor(Math.random() * (s - a + 1)) + a; }, click: function (a) { var s = this.data.num, i = parseInt(this.data.total), e = this.data.nback; if (this.data.isNBackMode && s <= e) {
        t.push({
            a: this.data.canshu1, f: this.data.operator, b: this.data.canshu2, c: null, d: this.data.correctAnswer.toFixed(2), p: null
        });
        var n = s + 1;
        return this.setData({
            hideKeyboard: !1, num: n, displayQuestionText: "请记忆此题答案（第".concat(n, "题）")
        }), void this.initCustomQuestion();
    } if (!this.data.isNBackMode || this.data.hideKeyboard) {
        if (!this.data.hideKeyboard) {
            var r = parseFloat(this.data.answer), o = Math.abs(r - this.data.correctAnswer) < .01;
            if (wx.showToast({
                title: o ? "对" : "错", icon: o ? "success" : "none", duration: 200
            }), t.push({
                a: this.data.canshu1, f: this.data.operator, b: this.data.canshu2, c: r, d: this.data.correctAnswer.toFixed(2), p: o ? 1 : 0
            }), this.setData({
                answer: ""
            }), s >= i) {
                clearInterval(this.data.timer), this.setData({
                    haoshi: this.data.time
                });
                var d = 0;
                t.forEach((function (t) { 1 === t.p && d++; })), this.saveHistory(d, i), this.showResult(d, i);
            }
            else
                this.setData({
                    num: s + 1, list: t
                }), this.initCustomQuestion();
        }
    }
    else {
        var h = parseFloat(this.data.answer), c = (this.data.tihao, s - e - 1);
        if (c >= 0 && c < t.length) {
            var u = t[c].d, l = Math.abs(h - u) < .01;
            t[c].c = h, t[c].p = l ? 1 : 0, wx.showToast({
                title: l ? "对" : "错", icon: l ? "success" : "none", duration: 200
            });
            var m = s + 1;
            if (m < i + e)
                return t.push({
                    a: this.data.canshu1, f: this.data.operator, b: this.data.canshu2, c: null, d: this.data.correctAnswer.toFixed(2), p: null
                }), this.setData({
                    num: m, list: t, answer: "", currentAnswerQuestion: m - e
                }), void this.initCustomQuestion();
            var p = 0, g = 0, f = [];
            t.forEach((function (t) { null !== t.p && (g++, 1 === t.p && p++, f.push(t)); })), t = f, this.setData({
                list: t
            }), clearInterval(this.data.timer), this.setData({
                haoshi: this.data.time
            }), this.saveHistory(p, g), this.showResult(p, g);
        }
    } }, saveHistory: function (t, a) { var s = this, i = a > 0 ? (t / a * 100).toFixed(2) : 0, e = this.data.time; wx.getStorage({
        key: "quiz_histories", success: function (n) { var r = JSON.parse(n.data || "[]"); r.push({
            date: (new Date).toLocaleString(), tixing: s.data.tixing, tihao: 0, tishu: a, duishu: t, timeTaken: e, accuracy: i, mode: s.data.mode, nback: s.data.nback
        }), wx.setStorage({
            key: "quiz_histories", data: JSON.stringify(r)
        }); }, fail: function () { var n = [{
                date: (new Date).toLocaleString(), tixing: s.data.tixing, tihao: 0, tishu: a, duishu: t, timeTaken: e, accuracy: i, mode: s.data.mode, nback: s.data.nback
            }]; wx.setStorage({
            key: "quiz_histories", data: JSON.stringify(n)
        }); }
    }); }, showResult: function (t, a) { a > 0 && (t / a * 100).toFixed(2); var s = "加油"; if (t === a) {
        var i = this.timeStringToSeconds(this.data.time);
        s = i <= 20 ? "评价：优秀" : i <= 30 ? "评价：良好" : i <= 40 ? "评价：合格" : "评价：加油";
    }
    else
        s = "评价：加油"; this.setData({
        pingjia: s, num: this.data.abcde
    }); }, timeStringToSeconds: function (t) { var a = t.split(":"); return 3600 * parseInt(a[0]) + 60 * parseInt(a[1]) + parseInt(a[2]); }, Timer: function () { var t = 0, a = 0, s = 0, i = this; return setInterval((function () { ++t > 59 && (t = 0, a++), a > 59 && (t = 0, a = 0, s++); var e = s + ":" + a + ":" + t; i.setData({
        time: e
    }); }), 1e3); }, inputAnswer: function (t) { this.setData({
        answer: t.detail.value
    }); }, clearInput: function () { this.setData({
        answer: ""
    }); }
});
