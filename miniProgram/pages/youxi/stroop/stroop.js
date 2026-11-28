"use strict";
var e = require("../../../@babel/runtime/helpers/toConsumableArray"), t = {
    "红": "#FF0000", "蓝": "#0000FF", "绿": "#00FF00", "黄": "#FFE135", "紫": "#800080", "橙": "#FFA500"
}, a = {
    "#FF0000": "红", "#0000FF": "蓝", "#00FF00": "绿", "#FFE135": "黄", "#800080": "紫", "#FFA500": "橙"
}, r = require("../../../utils/device.js");
Page({
    data: {
        gameStarted: !1, level: 1, currentQuestion: null, score: 0, totalQuestions: 0, showResult: !1, bestRecords: [], currentStreak: 0, bestStreak: 0, startTime: 0, usedTime: 0, accuracyText: "0.0", usedTimeText: "0.0", isChecking: !1, showingWords: !0, currentWordIndex: 0, progressWidth: 100, currentQuestionIndex: 0, memoryScore: 0, memoryWords: [], memoryQuestions: [], currentWord: null, showInstructions: !1, userAnswers: [], isFlipping: !1, deviceInfo: {}, responsiveClass: "", gridColumns: 3, currentStyle: "default"
    }, onLoad: function () { var e = this; this.loadBestRecords(); var t = r.getDeviceInfo(), a = r.calculateGridColumns(t.screenWidth, {
        mobileCols: 3, tabletCols: 3, desktopCols: 4, largeCols: 4
    }), o = r.getResponsiveClassNames(t); this.setData({
        deviceInfo: t, responsiveClass: o, gridColumns: a
    }), r.onOrientationChange((function (t) { e.handleOrientationChange(t); })), this.loadCurrentStyle(); }, onShow: function () { this.loadCurrentStyle(); }, loadCurrentStyle: function () { var e = wx.getStorageSync("home_style") || "default"; this.setData({
        currentStyle: e
    }), this.setNavigationBarStyle(e); }, setNavigationBarStyle: function (e) { "minimal" === e ? (wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#ffffff", animation: {
            duration: 300, timingFunc: "easeIn"
        }
    }), wx.setNavigationBarTitle({
        title: ""
    })) : "night" === e ? (wx.setNavigationBarColor({
        frontColor: "#ffffff", backgroundColor: "#000000", animation: {
            duration: 300, timingFunc: "easeIn"
        }
    }), wx.setNavigationBarTitle({
        title: "斯特鲁普"
    })) : (wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#e9f7eb", animation: {
            duration: 300, timingFunc: "easeIn"
        }
    }), wx.setNavigationBarTitle({
        title: "斯特鲁普"
    })); }, onUnload: function () { r.offOrientationChange(); }, handleOrientationChange: function (e) { var t = r.getDeviceInfo(), a = r.calculateGridColumns(t.screenWidth, {
        mobileCols: 3, tabletCols: 3, desktopCols: 4, largeCols: 4
    }), o = r.getResponsiveClassNames(t); this.setData({
        deviceInfo: t, responsiveClass: o, gridColumns: a
    }); }, loadBestRecords: function () { var e = wx.getStorageSync("stroop_best_records") || new Array(9).fill(null); this.setData({
        bestRecords: e
    }); }, startGame: function (e) { var t = parseInt(e.currentTarget.dataset.level); 9 !== t ? (this.setData({
        level: t, gameStarted: !0, showResult: !1, startTime: (new Date).getTime()
    }), 9 === t ? this.initLevel9() : (8 !== t && this.setData({
        totalQuestions: 0, currentStreak: 0
    }), this.generateQuestion())) : this.setData({
        level: t, showInstructions: !0
    }); }, generateQuestion: function () { 1 === this.data.level ? this.generateLevel1Question() : 2 === this.data.level ? this.generateLevel2Question() : 3 === this.data.level ? this.generateLevel3Question() : 4 === this.data.level ? this.generateLevel4Question() : 5 === this.data.level ? this.generateLevel5Question() : 6 === this.data.level ? this.generateLevel6Question() : 7 === this.data.level ? this.generateLevel7Question() : 8 === this.data.level && this.generateLevel8Question(); }, generateLevel1Question: function () { var e = Object.keys(t), r = Math.floor(Math.random() * e.length), o = Math.floor(Math.random() * e.length), n = e[r], s = Math.random() < .5 ? t[n] : t[e[o]], i = n === a[s]; console.log("生成问题(难度1):", {
        text: n, color: s, colorName: a[s], isMatched: i
    }), this.setData({
        currentQuestion: {
            text: n, color: s, isMatched: i
        }, isChecking: !1
    }); }, generateLevel2Question: function () { var e = Object.keys(t), r = Math.floor(Math.random() * e.length), o = Math.floor(Math.random() * e.length), n = e[r], s = t[e[o]], i = Math.random() < .8 ? "color" : "meaning", c = "color" === i ? a[s] : n, l = this.generateOptions(c, e); console.log("生成问题(难度2):", {
        text: n, color: s, questionType: i, correctAnswer: c, options: l
    }), this.setData({
        currentQuestion: {
            text: n, color: s, questionType: i, correctAnswer: c, options: l
        }, isChecking: !1
    }); }, generateOptions: function (e, t) { for (var a = [e], r = t.filter((function (t) { return t !== e; })); a.length < 6 && r.length > 0;) {
        var o = Math.floor(Math.random() * r.length);
        a.push(r[o]), r.splice(o, 1);
    } for (var n = a.length - 1; n > 0; n--) {
        var s = Math.floor(Math.random() * (n + 1)), i = [a[s], a[n]];
        a[n] = i[0], a[s] = i[1];
    } return a; }, generateLevel3Question: function () { var e = Object.keys(t), r = Math.floor(Math.random() * e.length), o = Math.floor(Math.random() * e.length), n = e[r], s = t[e[o]], i = Math.floor(Math.random() * e.length), c = Math.floor(Math.random() * e.length), l = e[i], h = t[e[c]], u = Math.random() < .5 ? "colorToMeaning" : "meaningToColor", d = !1; d = "colorToMeaning" === u ? a[s] === l : n === a[h], console.log("生成问题(难度3):", {
        leftText: n, leftColor: s, rightText: l, rightColor: h, compareType: u, isMatched: d
    }), this.setData({
        currentQuestion: {
            leftText: n, leftColor: s, rightText: l, rightColor: h, compareType: u, isMatched: d
        }, isChecking: !1
    }); }, generateLevel4Question: function () { var e = Object.keys(t), r = Math.floor(Math.random() * e.length), o = Math.floor(Math.random() * e.length), n = Math.floor(Math.random() * e.length), s = e[r], i = t[e[o]], c = t[e[n]], l = ["frameToColor", "frameToMeaning", "colorToMeaning"], h = l[Math.floor(Math.random() * l.length)], u = !1; switch (h) {
        case "frameToColor":
            u = c === i;
            break;
        case "frameToMeaning":
            u = a[c] === s;
            break;
        case "colorToMeaning": u = a[i] === s;
    } console.log("生成问题(难度4):", {
        text: s, textColor: i, frameColor: c, compareType: h, isMatched: u
    }), this.setData({
        currentQuestion: {
            text: s, textColor: i, frameColor: c, compareType: h, isMatched: u
        }, isChecking: !1
    }); }, generateLevel5Question: function () { var e, r, o = Object.keys(t), n = Math.floor(Math.random() * o.length), s = Math.floor(Math.random() * o.length), i = Math.floor(Math.random() * o.length), c = o[n], l = t[o[s]], h = t[o[i]], u = Math.random(); switch (e = u < .6 ? "textColor" : u < .75 ? "frameColor" : "meaning") {
        case "textColor":
            r = a[l];
            break;
        case "frameColor":
            r = a[h];
            break;
        case "meaning": r = c;
    } var d = this.generateOptions(r, o); console.log("生成问题(难度5):", {
        text: c, textColor: l, frameColor: h, questionType: e, correctAnswer: r, options: d
    }), this.setData({
        currentQuestion: {
            text: c, textColor: l, frameColor: h, questionType: e, correctAnswer: r, options: d
        }, isChecking: !1
    }); }, generateLevel6Question: function () { var e = Object.keys(t), r = Math.floor(Math.random() * e.length), o = Math.floor(Math.random() * e.length), n = Math.floor(Math.random() * e.length), s = e[r], i = t[e[o]], c = t[e[n]], l = Math.floor(Math.random() * e.length), h = Math.floor(Math.random() * e.length), u = Math.floor(Math.random() * e.length), d = e[l], g = t[e[h]], m = t[e[u]], f = ["leftFrameToRightMeaning", "leftColorToRightMeaning", "leftMeaningToRightFrame", "leftMeaningToRightColor"], v = f[Math.floor(Math.random() * f.length)], M = !1; switch (v) {
        case "leftFrameToRightMeaning":
            M = a[c] === d;
            break;
        case "leftColorToRightMeaning":
            M = a[i] === d;
            break;
        case "leftMeaningToRightFrame":
            M = s === a[m];
            break;
        case "leftMeaningToRightColor": M = s === a[g];
    } console.log("生成问题(难度6):", {
        leftText: s, leftColor: i, leftFrameColor: c, rightText: d, rightColor: g, rightFrameColor: m, compareType: v, isMatched: M
    }), this.setData({
        currentQuestion: {
            leftText: s, leftColor: i, leftFrameColor: c, rightText: d, rightColor: g, rightFrameColor: m, compareType: v, isMatched: M
        }, isChecking: !1
    }); }, generateLevel7Question: function () { for (var e = Object.keys(t), a = [], r = Math.floor(9 * Math.random()), o = 0; o < 9; o++)
        if (o === r) {
            var n = e[Math.floor(Math.random() * e.length)], s = t[n];
            a.push({
                text: n, color: s, isMatch: !0
            });
        }
        else {
            var i = void 0, c = void 0;
            do {
                i = Math.floor(Math.random() * e.length), c = Math.floor(Math.random() * e.length);
            } while (i === c);
            var l = e[i], h = t[e[c]];
            a.push({
                text: l, color: h, isMatch: !1
            });
        } console.log("生成问题(难度7):", {
        grid: a, matchedIndex: r
    }), this.setData({
        currentQuestion: {
            grid: a, matchedIndex: r
        }, isChecking: !1
    }); }, generateLevel8Question: function () { for (var e = Object.keys(t), r = [], o = 0; o < 64; o++) {
        var n = Math.floor(Math.random() * e.length), s = Math.floor(Math.random() * e.length), i = e[n], c = t[e[s]];
        r.push({
            text: i, color: c, eliminated: !1, selected: !1, textValue: i, colorValue: a[c]
        });
    } this.setData({
        currentQuestion: {
            grid: r, selectedIndex: -1
        }, isChecking: !1, score: 0
    }); }, canPairMatch: function (e, t) { return e.colorValue === t.textValue || e.textValue === t.colorValue; }, checkRemainingPairs: function () { for (var e = this.data.currentQuestion.grid.filter((function (e) { return !e.eliminated; })), t = 0; t < e.length; t++)
        for (var a = t + 1; a < e.length; a++)
            if (this.canPairMatch(e[t], e[a]))
                return !0; return !1; }, selectGridItem: function (e) { var t = this; if (!this.data.isChecking) {
        var a = parseInt(e.currentTarget.dataset.index), r = this.data.currentQuestion, o = r.grid;
        if (!o[a].eliminated) {
            if (-1 === r.selectedIndex)
                return o[a].selected = !0, r.selectedIndex = a, void this.setData({
                    currentQuestion: r
                });
            if (r.selectedIndex === a)
                return o[a].selected = !1, r.selectedIndex = -1, void this.setData({
                    currentQuestion: r
                });
            var n = o[r.selectedIndex], s = o[a];
            this.canPairMatch(n, s) ? (n.eliminated = !0, s.eliminated = !0, n.selected = !1, r.selectedIndex = -1, this.setData({
                currentQuestion: r, score: this.data.score + 1
            }), wx.showToast({
                title: "配对成功！", icon: "success", duration: 300
            }), setTimeout((function () { var e = t.checkRemainingPairs(), a = o.every((function (e) { return e.eliminated; })); e && !a || t.showFinalResult(); }), 300)) : (n.selected = !1, r.selectedIndex = -1, this.setData({
                currentQuestion: r
            }), wx.showToast({
                title: "配对失败", icon: "error", duration: 300
            }));
        }
    } }, checkAnswer: function (e) { var t = this; if (!this.data.isChecking && this.data.currentQuestion) {
        this.setData({
            isChecking: !0
        });
        var r = !1;
        if (1 === this.data.level)
            r = "true" === e.currentTarget.dataset.answer === (this.data.currentQuestion.text === a[this.data.currentQuestion.color]);
        else if (2 === this.data.level) {
            r = e.currentTarget.dataset.answer === this.data.currentQuestion.correctAnswer;
        }
        else if (3 === this.data.level) {
            r = "true" === e.currentTarget.dataset.answer === this.data.currentQuestion.isMatched;
        }
        else if (4 === this.data.level) {
            r = "true" === e.currentTarget.dataset.answer === this.data.currentQuestion.isMatched;
        }
        else if (5 === this.data.level) {
            r = e.currentTarget.dataset.answer === this.data.currentQuestion.correctAnswer;
        }
        else if (6 === this.data.level) {
            r = "true" === e.currentTarget.dataset.answer === this.data.currentQuestion.isMatched;
        }
        else if (7 === this.data.level) {
            r = parseInt(e.currentTarget.dataset.index) === this.data.currentQuestion.matchedIndex;
        }
        else if (8 === this.data.level) {
            r = parseInt(e.currentTarget.dataset.index) === this.data.currentQuestion.matchedIndex;
        }
        var o = this.data.score + (r ? 1 : 0), n = r ? this.data.currentStreak + 1 : 0, s = this.data.totalQuestions + 1;
        this.setData({
            score: o, totalQuestions: s, currentStreak: n, bestStreak: Math.max(this.data.bestStreak, n)
        }), wx.showToast({
            title: r ? "正确！" : "错误！", icon: r ? "success" : "error", duration: 300
        }), s >= 10 ? this.showFinalResult() : setTimeout((function () { t.generateQuestion(); }), 300);
    } }, showFinalResult: function () { var e = Date.now() - this.data.startTime, t = (e / 1e3).toFixed(1); if (8 === this.data.level)
        this.setData({
            showResult: !0, usedTime: e, usedTimeText: t, accuracyText: "100.0", isChecking: !1
        }), this.saveRecord(e, 100);
    else {
        var a = (this.data.score / this.data.totalQuestions * 100).toFixed(1);
        this.setData({
            showResult: !0, usedTime: e, accuracyText: a, usedTimeText: t, isChecking: !1
        }), this.saveRecord(e, a);
    } }, saveRecord: function (e, t) { var a = this.data.bestRecords, r = this.data.level - 1; if (8 === this.data.level)
        (!a[r] || e < a[r].time) && (a[r] = {
            accuracy: 100, time: e, score: this.data.score
        }, wx.setStorageSync("stroop_best_records", a), this.setData({
            bestRecords: a
        }), wx.showToast({
            title: "新纪录！", icon: "success"
        }));
    else {
        var o = {
            accuracy: parseFloat(t), time: e, streak: this.data.bestStreak
        };
        (!a[r] || o.accuracy > a[r].accuracy || o.accuracy === a[r].accuracy && o.time < a[r].time) && (a[r] = o, wx.setStorageSync("stroop_best_records", a), this.setData({
            bestRecords: a
        }), wx.showToast({
            title: "新纪录！", icon: "success"
        }));
    } }, backToLevels: function () { this.setData({
        gameStarted: !1, showResult: !1, isChecking: !1
    }); }, initLevel9: function () { for (var r = this, o = Object.keys(t), n = Array(5).fill(null).map((function (e, r) { var n = Math.floor(Math.random() * o.length), s = Math.floor(Math.random() * o.length), i = o[n], c = t[o[s]]; return console.log("生成第".concat(r + 1, "个词语:"), {
        text: i, color: c, colorName: a[c]
    }), {
        text: i, color: c, colorName: a[c]
    }; })), s = [], i = 0; i < 5; i++)
        for (var c = 0; c < 5; c++)
            if (i !== c) {
                var l = Math.random() < .5 ? "color-meaning" : "meaning-color", h = n[i], u = n[c], d = "color-meaning" === l ? h.colorName === u.text : h.text === u.colorName;
                s.push({
                    from: i, to: c, type: l, isMatch: d
                });
            } var g = s.filter((function (e) { return e.isMatch; })), m = s.filter((function (e) { return !e.isMatch; })), f = []; if (!(g.length > 0))
        return this.initLevel9(); var v = Math.floor(Math.random() * g.length); f.push(g[v]); var M = this.shuffleArray([].concat(e(g.slice(0, v)), e(g.slice(v + 1)), e(m))); f = [].concat(e(f), e(M.slice(0, 4))); var x = (f = this.shuffleArray(f)).map((function (e, t) { var a = n[e.from], o = n[e.to]; return console.log("第".concat(t + 1, "题(").concat("color-meaning" === e.type ? "颜色对含义" : "含义对颜色", "):"), {
        from: "color-meaning" === e.type ? "第".concat(e.from + 1, "个词的颜色(").concat(a.colorName, ")") : "第".concat(e.from + 1, "个词的含义(").concat(a.text, ")"), to: "color-meaning" === e.type ? "第".concat(e.to + 1, "个词的含义(").concat(o.text, ")") : "第".concat(e.to + 1, "个词的颜色(").concat(o.colorName, ")"), isMatch: e.isMatch
    }), {
        questionText: r.generateQuestionText(e.from + 1, e.to + 1, e.type), correctAnswer: e.isMatch, debug: {
            fromWord: a, toWord: o, type: e.type, comparison: {
                type: e.type, value1: "color-meaning" === e.type ? a.colorName : a.text, value2: "color-meaning" === e.type ? o.text : o.colorName, isMatch: e.isMatch
            }
        }
    }; })); this.setData({
        memoryWords: n, memoryQuestions: x, showingWords: !0, currentWordIndex: 0, currentQuestionIndex: 0, memoryScore: 0, progressWidth: 100, currentWord: n[0], currentQuestion: x[0], userAnswers: []
    }), this.startWordDisplay(); }, generateQuestionText: function (e, t, a) { return "color-meaning" === a ? "第".concat(e, "个文字的颜色是否与第").concat(t, "个文字的含义一致？") : "第".concat(e, "个文字的含义是否与第").concat(t, "个文字的颜色一致？"); }, shuffleArray: function (e) { for (var t = e.length - 1; t > 0; t--) {
        var a = Math.floor(Math.random() * (t + 1)), r = [e[a], e[t]];
        e[t] = r[0], e[a] = r[1];
    } return e; }, startWordDisplay: function () { var e = this, t = setInterval((function () { e.data.progressWidth > 0 && e.setData({
        progressWidth: e.data.progressWidth - 2
    }); }), 40); setTimeout((function () { if (clearInterval(t), e.data.currentWordIndex < 4) {
        var a = e.data.currentWordIndex + 1;
        e.setData({
            currentWordIndex: a, currentWord: e.data.memoryWords[a], progressWidth: 100
        }), e.startWordDisplay();
    }
    else
        e.setData({
            showingWords: !1, currentQuestion: e.data.memoryQuestions[0], startTime: (new Date).getTime()
        }); }), 2e3); }, checkMemoryAnswer: function (t) { var a = this; if (!this.data.isChecking) {
        this.setData({
            isChecking: !0
        });
        var r = "true" === t.currentTarget.dataset.answer, o = this.data.memoryQuestions[this.data.currentQuestionIndex], n = e(this.data.userAnswers);
        if (n[this.data.currentQuestionIndex] = r, this.setData({
            userAnswers: n
        }), console.log("第".concat(this.data.currentQuestionIndex + 1, "题判断:"), {
            "问题类型": "color-meaning" === o.debug.type ? "颜色对含义" : "含义对颜色", "比较值1": o.debug.comparison.value1, "比较值2": o.debug.comparison.value2, "正确答案": o.correctAnswer, "用户答案": r, "判断结果": r === o.correctAnswer ? "正确" : "错误"
        }), r === o.correctAnswer ? (this.setData({
            memoryScore: this.data.memoryScore + 1
        }), wx.showToast({
            title: "答对了！", icon: "success", duration: 300
        })) : wx.showToast({
            title: "答错了", icon: "error", duration: 300
        }), this.data.currentQuestionIndex < 4) {
            var s = this.data.currentQuestionIndex + 1;
            setTimeout((function () { a.setData({
                currentQuestionIndex: s, currentQuestion: a.data.memoryQuestions[s], isChecking: !1, isFlipping: !0
            }), setTimeout((function () { a.setData({
                isFlipping: !1
            }); }), 300); }), 300);
        }
        else {
            var i = this.data.memoryScore / 5 * 100, c = (new Date).getTime() - this.data.startTime;
            if (100 === i) {
                var l = this.data.bestRecords;
                (!l[8] || c < l[8].time) && (l[8] = {
                    time: c, accuracy: i
                }, this.setData({
                    bestRecords: l
                }), wx.setStorageSync("stroopBestRecords", l));
            }
            setTimeout((function () { a.setData({
                showResult: !0, accuracy: i, usedTime: c, accuracyText: i.toFixed(0), usedTimeText: (c / 1e3).toFixed(1), isChecking: !1
            }); }), 300);
        }
    } }, startMemoryTest: function () { this.setData({
        showInstructions: !1, gameStarted: !0, showResult: !1
    }), this.initLevel9(); }
});
