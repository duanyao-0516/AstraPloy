"use strict";
var t = require("../../../@babel/runtime/helpers/toConsumableArray"), e = require("../../../@babel/runtime/helpers/slicedToArray"), a = require("../../../@babel/runtime/helpers/regeneratorRuntime"), r = require("../../../@babel/runtime/helpers/asyncToGenerator"), n = require("../../../utils/device.js");
Page({
    data: {
        gameStarted: !1, level: 1, score: 0, totalQuestions: 0, timeText: "00:00", showResult: !1, accuracyText: "0.0", usedTimeText: "0.0", bestRecords: [], currentQuestion: null, isChecking: !1, selectedOptions: [!1, !1, !1, !1, !1, !1, !1, !1], optionCanvases: [], optionStates: new Array(8).fill(""), selectedPair: [], matchedPairs: [], matchedCount: 0, attempts: 0, deviceInfo: {}, responsiveClass: "", gridColumns: 3, currentStyle: "default"
    }, onLoad: function () { var t = this; this.loadBestRecords(); var e = n.getDeviceInfo(), a = n.calculateGridColumns(e.screenWidth, {
        mobileCols: 3, tabletCols: 3, desktopCols: 4, largeCols: 4
    }), r = n.getResponsiveClassNames(e); this.setData({
        deviceInfo: e, responsiveClass: r, gridColumns: a
    }), n.onOrientationChange((function (e) { t.handleOrientationChange(e); })), this.loadCurrentStyle(); }, onShow: function () { this.loadCurrentStyle(); }, loadCurrentStyle: function () { var t = wx.getStorageSync("home_style") || "default"; this.setData({
        currentStyle: t
    }), this.setNavigationBarStyle(t); }, setNavigationBarStyle: function (t) { "minimal" === t ? (wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#ffffff", animation: {
            duration: 300, timingFunc: "easeIn"
        }
    }), wx.setNavigationBarTitle({
        title: ""
    })) : "night" === t ? (wx.setNavigationBarColor({
        frontColor: "#ffffff", backgroundColor: "#000000", animation: {
            duration: 300, timingFunc: "easeIn"
        }
    }), wx.setNavigationBarTitle({
        title: "图形旋转"
    })) : (wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#e9f7eb", animation: {
            duration: 300, timingFunc: "easeIn"
        }
    }), wx.setNavigationBarTitle({
        title: "图形旋转"
    })); }, onUnload: function () { n.offOrientationChange(), this.timer && clearInterval(this.timer); }, handleOrientationChange: function (t) { var e = n.getDeviceInfo(), a = n.calculateGridColumns(e.screenWidth, {
        mobileCols: 3, tabletCols: 3, desktopCols: 4, largeCols: 4
    }), r = n.getResponsiveClassNames(e); this.setData({
        deviceInfo: e, responsiveClass: r, gridColumns: a
    }); }, loadBestRecords: function () { var t = wx.getStorageSync("rotate_best_records") || new Array(9).fill(null); this.setData({
        bestRecords: t
    }); }, startGame: function (t) { var e = this; return r(a().mark((function r() { var n; return a().wrap((function (a) { for (;;)
        switch (a.prev = a.next) {
            case 0:
                if (!((n = parseInt(t.currentTarget.dataset.level)) >= 5 && n <= 9)) {
                    a.next = 4;
                    break;
                }
                return wx.showToast({
                    title: "正在建设中，暂未开放", icon: "none", duration: 2e3
                }), a.abrupt("return");
            case 4: return e.setData({
                level: n, gameStarted: !0, showResult: !1, score: 0, totalQuestions: 0, timeText: "00:00"
            }), e.startTime = Date.now(), e.startTimer(), a.next = 9, e.initCanvas();
            case 9: e.generateQuestion();
            case 10:
            case "end": return a.stop();
        } }), r); })))(); }, initCanvas: function () { var n = this; return r(a().mark((function r() { var i, o, s, c, l, h; return a().wrap((function (a) { for (;;)
        switch (a.prev = a.next) {
            case 0: return a.prev = 0, a.next = 3, new Promise((function (t) { return setTimeout(t, 100); }));
            case 3:
                if (1 !== n.data.level) {
                    a.next = 17;
                    break;
                }
                return a.next = 6, Promise.all([n.getCanvas("standardCanvas"), n.getCanvas("rotatedCanvas")]);
            case 6:
                i = a.sent, o = e(i, 2), s = o[0], c = o[1], n.standardCanvas = s.node, n.standardCtx = s.node.getContext("2d"), n.rotatedCanvas = c.node, n.rotatedCtx = c.node.getContext("2d"), n.initCanvasSize([n.standardCanvas, n.rotatedCanvas]), a.next = 43;
                break;
            case 17:
                if (2 !== n.data.level) {
                    a.next = 27;
                    break;
                }
                return a.next = 20, Promise.all([n.getCanvas("standardCanvas")].concat(t(Array(8).fill(0).map((function (t, e) { return n.getCanvas("optionCanvas".concat(e)); })))));
            case 20:
                l = a.sent, n.standardCanvas = l[0].node, n.standardCtx = n.standardCanvas.getContext("2d"), n.optionCanvases = l.slice(1).map((function (t) { var e = t.node; return {
                    canvas: e, ctx: e.getContext("2d")
                }; })), n.initCanvasSize([n.standardCanvas].concat(t(n.optionCanvases.map((function (t) { return t.canvas; }))))), a.next = 43;
                break;
            case 27:
                if (3 !== n.data.level) {
                    a.next = 40;
                    break;
                }
                return a.next = 30, Promise.all([n.getCanvas("largeCanvas")].concat(t(Array(4).fill(0).map((function (t, e) { return n.getCanvas("optionCanvas".concat(e)); })))));
            case 30:
                h = a.sent, n.largeCanvas = h[0].node, n.largeCtx = n.largeCanvas.getContext("2d"), n.optionCanvases = h.slice(1).map((function (t) { var e = t.node; return {
                    canvas: e, ctx: e.getContext("2d")
                }; })), n.largeCanvas.width = 600 * wx.getSystemInfoSync().pixelRatio, n.largeCanvas.height = 600 * wx.getSystemInfoSync().pixelRatio, n.largeCtx.scale(wx.getSystemInfoSync().pixelRatio, wx.getSystemInfoSync().pixelRatio), n.optionCanvases.forEach((function (t) { var e = t.canvas; e.width = 240 * wx.getSystemInfoSync().pixelRatio, e.height = 240 * wx.getSystemInfoSync().pixelRatio, e.getContext("2d").scale(wx.getSystemInfoSync().pixelRatio, wx.getSystemInfoSync().pixelRatio); })), a.next = 43;
                break;
            case 40:
                if (4 !== n.data.level) {
                    a.next = 43;
                    break;
                }
                return a.next = 43, n.initLevel4Canvas();
            case 43:
                a.next = 49;
                break;
            case 45: a.prev = 45, a.t0 = a.catch(0), console.error("Canvas initialization failed:", a.t0), wx.showToast({
                title: "初始化失败，请重试", icon: "none"
            });
            case 49:
            case "end": return a.stop();
        } }), r, null, [[0, 45]]); })))(); }, getCanvas: function (t) { var e = this; return new Promise((function (a, r) { e.createSelectorQuery().select("#".concat(t)).fields({
        node: !0, size: !0
    }).exec((function (e) { e[0] ? a(e[0]) : r(new Error("Failed to get canvas: ".concat(t))); })); })); }, initCanvasSize: function (t) { var e = wx.getSystemInfoSync().pixelRatio; t.forEach((function (t) { var a = t.width < 300 ? 160 : 300; t.width = a * e, t.height = a * e; var r = t.getContext("2d"); r.scale(e, e), r.clearRect(0, 0, a, a); })); }, generateQuestion: function () { 1 === this.data.level ? this.generateLevel1Question() : 2 === this.data.level ? this.generateLevel2Question() : 3 === this.data.level ? this.generateLevel3Question() : 4 === this.data.level && this.generateLevel4Question(); }, isCentralSymmetrical: function (t) { for (var e = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : 3, a = 0; a < e; a++)
        for (var r = 0; r < e; r++) {
            var n = a * e + r, i = (e - 1 - a) * e + (e - 1 - r);
            if (t[n] !== t[i])
                return !1;
        } return !0; }, isSymmetrical: function (t) { var e = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : 3, a = function () { for (var a = 0; a < e; a++)
        for (var r = 0; r < e; r++) {
            var n = a * e + (e - 1 - r);
            if (t[a * e + r] !== t[n])
                return !1;
        } return !0; }, r = function () { for (var a = 0; a < e; a++)
        for (var r = 0; r < e; r++) {
            var n = (e - 1 - r) * e + a;
            if (t[r * e + a] !== t[n])
                return !1;
        } return !0; }, n = function () { for (var a = 0; a < e; a++)
        for (var r = 0; r < e; r++) {
            var n = r * e + a;
            if (t[a * e + r] !== t[n])
                return !1;
        } return !0; }, i = function () { for (var a = 0; a < e; a++)
        for (var r = 0; r < e; r++) {
            var n = (e - 1 - r) * e + (e - 1 - a);
            if (t[a * e + r] !== t[n])
                return !1;
        } return !0; }; return a() || r() || n() || i(); }, generateRandomGrid: function () { var t, e = 0; do {
        t = Array(9).fill(!1);
        for (var a = 0; a < 3; a++) {
            var r = void 0;
            do {
                r = Math.floor(Math.random() * t.length);
            } while (t[r]);
            t[r] = !0;
        }
        if (++e >= 100) {
            console.warn("无法生成满足条件的网格，使用当前网格");
            break;
        }
    } while (this.isSymmetrical(t)); return t; }, areGridsEqual: function (t, e) { return !!t.every((function (t, a) { return t === e[a]; })) || (!!t.every((function (t, a) { var r = Math.floor(a / 3); return t === e[3 * (a % 3) + (2 - r)]; })) || (!!t.every((function (t, a) { return t === e[8 - a]; })) || !!t.every((function (t, a) { var r = Math.floor(a / 3); return t === e[3 * (2 - a % 3) + r]; })))); }, drawGrid: function (t, e) { var a = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : 0, r = arguments.length > 3 && void 0 !== arguments[3] ? arguments[3] : 3, n = t.canvas.width / wx.getSystemInfoSync().pixelRatio, i = n / 2, o = n / 2, s = n < 300, c = s ? 140 / r : 240 / r, l = s ? 1 : 2, h = s ? .5 : 1; t.save(), t.clearRect(0, 0, n, n), t.translate(i, o), t.rotate(a * Math.PI / 180), t.translate(-i, -o); for (var d = c * r + l * (r - 1), u = i - d / 2, f = o - d / 2, v = 0; v < r; v++)
        for (var g = 0; g < r; g++) {
            var m = u + g * (c + l), C = f + v * (c + l);
            t.fillStyle = e[v * r + g] ? "#4CAF50" : "#FFFFFF", t.fillRect(m, C, c, c), t.strokeStyle = "#333333", t.lineWidth = h, t.strokeRect(m, C, c, c);
        } s && (t.strokeStyle = "#333333", t.lineWidth = 2 * h, t.strokeRect(u - l, f - l, d + 2 * l, d + 2 * l)), t.restore(); }, checkAnswer: function (t) { var e = this; if (!this.data.isChecking) {
        this.setData({
            isChecking: !0
        });
        var a = "true" === t.currentTarget.dataset.answer === this.data.currentQuestion.canRotate, r = this.data.score + (a ? 1 : 0), n = this.data.totalQuestions + 1;
        this.setData({
            score: r, totalQuestions: n
        }), wx.showToast({
            title: a ? "正确！" : "错误！", icon: a ? "success" : "error", duration: 300
        }), n >= 10 ? this.showFinalResult() : setTimeout((function () { e.generateQuestion(), e.setData({
            isChecking: !1
        }); }), 300);
    } }, startTimer: function () { var t = this; this.timer = setInterval((function () { var e = Math.floor((Date.now() - t.startTime) / 1e3), a = Math.floor(e / 60).toString().padStart(2, "0"), r = (e % 60).toString().padStart(2, "0"); t.setData({
        timeText: "".concat(a, ":").concat(r)
    }); }), 1e3); }, showFinalResult: function () { clearInterval(this.timer); var t = Date.now() - this.startTime; if (4 === this.data.level) {
        this.setData({
            showResult: !0, accuracyText: "", usedTimeText: (t / 1e3).toFixed(1)
        });
        var e = this.data.bestRecords, a = this.data.level - 1;
        (!e[a] || t < e[a].time) && (e[a] = {
            time: t
        }, wx.setStorageSync("rotate_best_records", e), this.setData({
            bestRecords: e
        }), wx.showToast({
            title: "新纪录！", icon: "success"
        }));
    }
    else {
        var r = (this.data.score / this.data.totalQuestions * 100).toFixed(1);
        if (this.setData({
            showResult: !0, accuracyText: r, usedTimeText: (t / 1e3).toFixed(1)
        }), "100.0" === r) {
            var n = this.data.bestRecords, i = this.data.level - 1;
            (!n[i] || t < n[i].time) && (n[i] = {
                time: t, accuracy: 100
            }, wx.setStorageSync("rotate_best_records", n), this.setData({
                bestRecords: n
            }), wx.showToast({
                title: "新纪录！", icon: "success"
            }));
        }
    } }, backToLevels: function () { this.timer && (clearInterval(this.timer), this.timer = null), this.setData({
        gameStarted: !1, showResult: !1, score: 0, totalQuestions: 0, timeText: "00:00", currentQuestion: null, isChecking: !1, selectedOptions: new Array(8).fill(!1), optionStates: new Array(8).fill(""), selectedPair: [], matchedPairs: [], matchedCount: 0, attempts: 0
    }), this.standardCanvas = null, this.standardCtx = null, this.rotatedCanvas = null, this.rotatedCtx = null, this.largeCanvas = null, this.largeCtx = null, this.optionCanvases = []; }, generateTranslatedGrid: function (t) { var e = Array(9).fill(!1), a = Math.floor(2 * Math.random()) + 1, r = Math.random() < .5; return t.forEach((function (t, n) { if (t) {
        var i = Math.floor(n / 3), o = n % 3, s = i, c = o;
        r ? c = (o + a) % 3 : s = (i + a) % 3, e[3 * s + c] = !0;
    } })), e; }, generateMirroredGrid: function (t) { var e = Array(9).fill(!1), a = Math.random() < .5; return t.forEach((function (t, r) { if (t) {
        var n = Math.floor(r / 3), i = r % 3, o = n, s = i;
        a ? s = 2 - i : o = 2 - n, e[3 * o + s] = !0;
    } })), e; }, generateSingleCellChange: function (e) { var a = t(e), r = e.map((function (t, e) { return t ? e : -1; })).filter((function (t) { return -1 !== t; })), n = r[Math.floor(Math.random() * r.length)], i = e.map((function (t, e) { return t ? -1 : e; })).filter((function (t) { return -1 !== t; })), o = i[Math.floor(Math.random() * i.length)]; return a[n] = !1, a[o] = !0, a; }, canRotateToMatch: function (t, e) { for (var a = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : 3, r = [0, 90, 180, 270], n = 0, i = r; n < i.length; n++) {
        var o = i[n], s = this.rotateGrid(t, o, a);
        if (this.areGridsIdentical(s, e))
            return !0;
    } return !1; }, rotateGrid: function (t, e) { for (var a = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : 3, r = new Array(a * a).fill(!1), n = (e % 360 + 360) % 360, i = n / 90, o = 0; o < t.length; o++)
        if (t[o]) {
            for (var s = Math.floor(o / a), c = o % a, l = void 0, h = 0; h < i; h++)
                l = a - 1 - s, s = c, c = l;
            r[s * a + c] = !0;
        } return r; }, areGridsIdentical: function (t, e) { return t.every((function (t, a) { return t === e[a]; })); }, toggleOption: function (e) { if (!this.data.isChecking) {
        var a = e.currentTarget.dataset.index, r = t(this.data.selectedOptions);
        r[a] = !r[a], this.setData({
            selectedOptions: r
        });
    } }, checkMultipleAnswer: function () { var t = this; if (!this.data.isChecking) {
        this.setData({
            isChecking: !0
        });
        for (var e = this.data.currentQuestion.correctAnswers, a = this.data.selectedOptions, r = !0, n = 0; n < e.length; n++)
            if (e[n] !== a[n]) {
                r = !1;
                break;
            }
        var i = e.map((function (t, e) { return a[e] === t ? a[e] ? "correct" : "" : a[e] ? "wrong" : t ? "correct" : ""; }));
        this.setData({
            optionStates: i
        });
        var o = this.data.score + (r ? 1 : 0), s = this.data.totalQuestions + 1;
        this.setData({
            score: o, totalQuestions: s
        }), wx.showToast({
            title: r ? "正确！" : "错误！", icon: r ? "success" : "error", duration: 300
        }), r ? setTimeout((function () { t.generateQuestion(), t.setData({
            isChecking: !1
        }); }), 300) : setTimeout((function () { t.generateQuestion(), t.setData({
            isChecking: !1
        }); }), 2e3), s >= 10 && this.showFinalResult();
    } }, generateLevel2Question: function () { var e, a = this; this.setData({
        selectedOptions: new Array(8).fill(!1), optionStates: new Array(8).fill("")
    }), this.standardCtx.clearRect(0, 0, 300, 300), this.optionCanvases.forEach((function (t) { t.ctx.clearRect(0, 0, 300, 300); })); var r = 0; do {
        if (e = this.generateRandomGrid(), ++r > 50) {
            console.warn("无法生成合适的标准图形，使用当前图形");
            break;
        }
    } while (this.isSymmetrical(e)); for (var n = this.isSymmetrical(e), i = [90, 180, 270], o = Math.floor(3 * Math.random()) + 1, s = i.length - 1; s > 0; s--) {
        var c = Math.floor(Math.random() * (s + 1)), l = [i[c], i[s]];
        i[s] = l[0], i[c] = l[1];
    } for (var h = [], d = new Array(8).fill(!1), u = 0; u < o; u++)
        h.push({
            grid: t(e), rotation: i[u]
        }), d[u] = !0; var f = 8 - o, v = ["translate", "change", "random"]; n || v.push("mirror"); for (var g = function (t, e) { return h.some((function (r) { return !!a.areGridsEqual(t, r.grid) && (e % 360 + 360) % 360 === (r.rotation % 360 + 360) % 360; })); }, m = 0; m < f; m++) {
        var C = v[Math.floor(Math.random() * v.length)], x = void 0, w = void 0, p = !1, y = 0;
        do {
            switch (C) {
                case "translate":
                    x = this.generateTranslatedGrid(e);
                    break;
                case "mirror":
                    x = this.generateMirroredGrid(e);
                    break;
                case "change":
                    x = this.generateSingleCellChange(e);
                    break;
                case "random":
                default: x = this.generateRandomGrid();
            }
            if (w = 90 * Math.floor(4 * Math.random()), p = !this.canRotateToMatch(x, e) && !g(x, w), ++y >= 10) {
                x = this.generateTranslatedGrid(e);
                do {
                    w = 90 * Math.floor(4 * Math.random());
                } while (g(x, w));
                p = !0;
            }
        } while (!p);
        h.push({
            grid: x, rotation: w
        });
    } for (var S = h.length - 1; S > 0; S--) {
        var M = Math.floor(Math.random() * (S + 1)), k = [h[M], h[S]];
        h[S] = k[0], h[M] = k[1];
        var R = [d[M], d[S]];
        d[S] = R[0], d[M] = R[1];
    } this.drawGrid(this.standardCtx, e, 0), h.forEach((function (t, e) { a.drawGrid(a.optionCanvases[e].ctx, t.grid, t.rotation); })), this.setData({
        currentQuestion: {
            standardGrid: e, options: h, correctAnswers: d, isChecking: !1
        }
    }); }, drawLargeGrid: function (t, e, a) { wx.getSystemInfoSync().pixelRatio; t.save(), t.strokeStyle = "#ccc", t.lineWidth = 2, t.beginPath(), t.moveTo(300, 0), t.lineTo(300, 600), t.stroke(), t.beginPath(), t.moveTo(0, 300), t.lineTo(600, 300), t.stroke(), t.strokeRect(0, 0, 600, 600); for (var r = 0; r < 4; r++) {
        var n = 300 * (r % 2), i = 300 * Math.floor(r / 2);
        t.save(), t.translate(n + 150, i + 150), t.rotate(a[r] * Math.PI / 180), t.translate(-(n + 150), -(i + 150)), this.drawSubGrid(t, e[r], n, i, 300), t.restore();
    } t.restore(); }, drawSubGrid: function (t, e, a, r, n) { var i = n / 3; t.save(), t.strokeStyle = "#ccc", t.lineWidth = 1; for (var o = 1; o < 3; o++)
        t.beginPath(), t.moveTo(a + o * i, r), t.lineTo(a + o * i, r + n), t.stroke(); for (var s = 1; s < 3; s++)
        t.beginPath(), t.moveTo(a, r + s * i), t.lineTo(a + n, r + s * i), t.stroke(); t.strokeRect(a, r, n, n), t.fillStyle = "#4CAF50"; for (var c = 0; c < 3; c++)
        for (var l = 0; l < 3; l++)
            if (e[3 * c + l]) {
                var h = a + l * i + 2, d = r + c * i + 2;
                t.fillRect(h, d, i - 4, i - 4);
            } t.restore(); }, generateLevel3Question: function () { var t = this; this.setData({
        selectedOptions: new Array(4).fill(!1), optionStates: new Array(4).fill("")
    }), this.largeCtx.clearRect(0, 0, 600, 600), this.optionCanvases.forEach((function (t) { t.ctx.clearRect(0, 0, 240, 240); })); for (var e = [], a = function () { var a; do {
        a = t.generateRandomGrid();
    } while (e.some((function (e) { return t.canRotateToMatch(e, a); })) || t.isSymmetrical(a) && t.isCentralSymmetrical(a)); e.push(a); }, r = 0; r < 4; r++)
        a(); var n = e.map((function () { return 90 * Math.floor(4 * Math.random()); })); this.drawLargeGrid(this.largeCtx, e, n); for (var i = [], o = new Array(4).fill(!1), s = new Set; s.size < 3;)
        s.add(Math.floor(4 * Math.random())); var c, l = 0; s.forEach((function (t) { i.push({
        grid: e[t], rotation: 90 * Math.floor(4 * Math.random())
    }), o[l] = !0, l++; })); do {
        c = this.generateRandomGrid();
    } while (e.some((function (e) { return t.canRotateToMatch(e, c); }))); i.push({
        grid: c, rotation: 90 * Math.floor(4 * Math.random())
    }), o[3] = !1; for (var h = i.length - 1; h > 0; h--) {
        var d = Math.floor(Math.random() * (h + 1)), u = [i[d], i[h]];
        i[h] = u[0], i[d] = u[1];
        var f = [o[d], o[h]];
        o[h] = f[0], o[d] = f[1];
    } i.forEach((function (e, a) { t.drawGrid(t.optionCanvases[a].ctx, e.grid, e.rotation); })), this.setData({
        currentQuestion: {
            subGrids: e, options: i, correctAnswers: o, isChecking: !1
        }
    }); }, checkLevel3Answer: function () { var t = this; if (!this.data.isChecking)
        if (1 === this.data.selectedOptions.filter(Boolean).length) {
            this.setData({
                isChecking: !0
            });
            var e = this.data.selectedOptions.indexOf(!0), a = !this.data.currentQuestion.correctAnswers[e], r = this.data.score + (a ? 1 : 0), n = this.data.totalQuestions + 1;
            this.setData({
                score: r, totalQuestions: n
            });
            var i = this.data.currentQuestion.correctAnswers.map((function (t, a) { return a === e ? t ? "wrong" : "correct" : t ? "" : "correct"; }));
            this.setData({
                optionStates: i
            }), wx.showToast({
                title: a ? "正确！" : "错误！", icon: a ? "success" : "error", duration: 300
            }), a ? setTimeout((function () { t.generateQuestion(), t.setData({
                isChecking: !1
            }); }), 300) : setTimeout((function () { t.generateQuestion(), t.setData({
                isChecking: !1
            }); }), 2e3), n >= 10 && this.showFinalResult();
        }
        else
            wx.showToast({
                title: "请选择一个干扰图形", icon: "none"
            }); }, selectOption: function (t) { if (!this.data.isChecking) {
        var e = t.currentTarget.dataset.index, a = new Array(4).fill(!1);
        a[e] = !0, this.setData({
            selectedOptions: a
        });
    } }, generateLevel4Question: function () { var t = this, e = 1; this.data.matchedCount >= 16 ? e = 3 : this.data.matchedCount >= 8 && (e = 2), console.log("当前配对数:", this.data.matchedCount, "当前阶段:", e); var a = 3 === e ? 5 : 2 === e ? 4 : 3, r = 3 === e ? 5 : 2 === e ? 4 : 3; this.setData({
        selectedPair: [], matchedPairs: new Array(16).fill(!1), attempts: 0
    }); for (var n = 0; n < 16; n++) {
        var i = this.matchCanvases[n].canvas;
        i.getContext("2d").clearRect(0, 0, i.width, i.height);
    } for (var o = [], s = 0, c = function () { for (var e = Array(a * a).fill(!1), n = 0; n < r;) {
        var i = Math.floor(Math.random() * e.length);
        e[i] || (e[i] = !0, n++);
    } t.isSymmetrical(e, a) || o.some((function (r) { return t.canRotateToMatch(e, r, a); })) || o.push(e), s++; }; o.length < 8 && s < 200;)
        c(); if (o.length < 8)
        wx.showToast({
            title: "生成图形失败，请重试", icon: "none"
        });
    else {
        for (var l = [90, 180, 270], h = [], d = new Set, u = function (t) { var e = o[t], a = l.filter((function (e) { return !d.has("".concat(t, "-").concat(e)); })), r = a[Math.floor(Math.random() * a.length)]; d.add("".concat(t, "-").concat(r)), h.push({
            grid1: e, grid2: e, rotation1: 0, rotation2: r
        }); }, f = 0; f < 8; f++)
            u(f);
        for (var v = Array.from({
            length: 16
        }, (function (t, e) { return e; })), g = v.length - 1; g > 0; g--) {
            var m = Math.floor(Math.random() * (g + 1)), C = [v[m], v[g]];
            v[g] = C[0], v[m] = C[1];
        }
        this.pairInfo = new Array(16), h.forEach((function (e, r) { var n = v[2 * r], i = v[2 * r + 1]; t.pairInfo[n] = {
            grid: e.grid1, rotation: e.rotation1, pairIndex: r, position: n, gridSize: a
        }, t.pairInfo[i] = {
            grid: e.grid2, rotation: e.rotation2, pairIndex: r, position: i, gridSize: a
        }, t.drawGrid(t.matchCanvases[n].ctx, e.grid1, e.rotation1, a), t.drawGrid(t.matchCanvases[i].ctx, e.grid2, e.rotation2, a); }));
    } }, selectMatchItem: function (e) { var a = this; if (!this.data.isChecking) {
        var r = e.currentTarget.dataset.index;
        if (!this.data.matchedPairs[r]) {
            var n = t(this.data.selectedPair);
            if (0 === n.length)
                n.push(r), this.setData({
                    selectedPair: n, selectedIndex: r
                });
            else if (n[0] === r)
                this.setData({
                    selectedPair: [], selectedIndex: null
                });
            else {
                n.push(r), this.setData({
                    selectedPair: n, selectedIndex: null, isChecking: !0, attempts: this.data.attempts + 1
                });
                var i = this.pairInfo[n[0]], o = this.pairInfo[n[1]];
                if (i.pairIndex === o.pairIndex) {
                    var s = t(this.data.matchedPairs);
                    s[n[0]] = !0, s[n[1]] = !0;
                    var c = this.data.matchedCount + 1;
                    setTimeout((function () { a.setData({
                        matchedPairs: s, selectedPair: [], isChecking: !1, matchedCount: c
                    }), 24 === c ? a.showFinalResult() : (16 === c || 8 === c) && a.generateLevel4Question(); }), 200);
                }
                else
                    wx.showToast({
                        title: "配对错误", icon: "error", duration: 500
                    }), setTimeout((function () { a.setData({
                        selectedPair: [], selectedIndex: null, isChecking: !1
                    }); }), 500);
            }
        }
    } }, cancelSelection: function () { this.data.isChecking || this.data.selectedPair.length > 0 && this.setData({
        selectedPair: [], selectedIndex: null
    }); }, initLevel4Canvas: function () { var t = this; return r(a().mark((function e() { var r; return a().wrap((function (e) { for (;;)
        switch (e.prev = e.next) {
            case 0: return e.next = 2, Promise.all(Array(16).fill(0).map((function (e, a) { return t.getCanvas("matchCanvas".concat(a)); })));
            case 2: t.matchCanvases = e.sent, t.matchCanvases = t.matchCanvases.map((function (t) { return {
                canvas: t.node, ctx: t.node.getContext("2d")
            }; })), r = wx.getSystemInfoSync().pixelRatio, t.matchCanvases.forEach((function (t) { var e = t.canvas, a = t.ctx; e.width = 150 * r, e.height = 150 * r, a.scale(r, r); }));
            case 6:
            case "end": return e.stop();
        } }), e); })))(); }, generateLevel1Question: function () { this.standardCtx.clearRect(0, 0, 300, 300), this.rotatedCtx.clearRect(0, 0, 300, 300); var e, a, r = this.generateRandomGrid(), n = this.isSymmetrical(r), i = Math.random() < .5, o = 90 * Math.floor(4 * Math.random()); if (i)
        a = t(r), e = o + 90 * (Math.floor(3 * Math.random()) + 1);
    else {
        var s;
        switch (n ? (s = Math.floor(3 * Math.random())) >= 1 && (s += 2) : s = Math.floor(4 * Math.random()), s) {
            case 0:
                a = this.generateTranslatedGrid(r);
                break;
            case 1:
                a = this.generateMirroredGrid(r);
                break;
            case 2:
                a = this.generateSingleCellChange(r);
                break;
            case 3: do {
                a = this.generateRandomGrid();
            } while (this.areGridsEqual(r, a) || n && this.canRotateToMatch(r, a));
        }
        e = o;
    } this.drawGrid(this.standardCtx, r, o), this.drawGrid(this.rotatedCtx, a, e), this.setData({
        currentQuestion: {
            grid: r, rotatedGrid: a, standardRotation: o, rotatedRotation: e, canRotate: i, isChecking: !1
        }
    }); }
});
