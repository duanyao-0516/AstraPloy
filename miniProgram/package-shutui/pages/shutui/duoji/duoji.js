"use strict";
var t;
Page({
    data: {
        sui0: 1, sui1: 1, sui2: 2, sui3: 3, sui4: 0, sui5: 0, shuliechang: 7, inputValue: "", sequence: [], nextNumber: 0, userInput: "", formula: "", formulaContent: "", showFormulaFlag: !1, btnLeft: 0, btnTop: 0, startX: 0, startY: 0, isLPencilSelect: !1, isMPencilSelect: !1, isSPencilSelect: !0, isColorSelect: !0, isEraser: !1, isMore: !0, obvious: "black", touch: {
            distance: 0, scale: 1, baseWidth: null, baseHeight: null, scaleWidth: null, scaleHeight: null
        }, pen: 3, color: "#000000", eraser: 20, buttonTop: 0, buttonLeft: 0, windowHeight: "", windowWidth: "", corner_data: "拖", isReversedKeyboard: !1, isPenMode: !1
    }, onLoad: function () { this.suijicanshu(), this.generateSequenceAndNextNumber(); var t = wx.getStorageSync("isReversedKeyboard") || !1, e = wx.getStorageSync("isPenMode") || !1; this.setData({
        isReversedKeyboard: t, isPenMode: e, corner_data: "拖"
    }); var s = this; wx.getSystemInfo({
        success: function (t) { console.log(t), console.log("height=" + t.windowHeight), console.log("width=" + t.windowWidth), s.setData({
            windowHeight: t.windowHeight, windowWidth: t.windowWidth, buttonTop: .3 * t.windowHeight, buttonLeft: .7 * t.windowWidth
        }); }
    }); }, onShow: function () { var t = wx.getStorageSync("isReversedKeyboard") || !1, e = wx.getStorageSync("isPenMode") || !1; this.setData({
        isReversedKeyboard: t, isPenMode: e
    }); }, suijicanshu: function () { var t = this.GetRandomNum(1, 3), e = this.GetRandomNum(2, 3), s = this.GetRandomNum(2, 7), n = this.GetRandomNum(1, 2), i = this.GetRandomNum(-2, 2), a = this.GetRandomNum(-3, 3); this.setData({
        sui0: n, sui1: t, sui2: e, sui3: s, sui4: i, sui5: a
    }); }, generateSequenceAndNextNumber: function () { var t = this.data.shuliechang, e = t, s = this.generateSequenceAndNextNumberHelper(e), n = s.sequence.slice(0, t - 1), i = s.sequence[t - 1], a = s.formula; this.setData({
        sequence: n, nextNumber: i, formula: a
    }); }, generateSequenceAndNextNumberHelper: function (t) { var e = [], s = !1; do {
        var n, i;
        s = !1, e = [];
        do {
            n = this.GetRandomNum(-8, 20);
        } while (0 == n);
        do {
            i = this.GetRandomNum(-8, 20);
        } while (0 == i);
        for (var a = this.GetRandomNum(2, 4), o = this.GetRandomNum(1, 3), u = this.GetRandomNum(2, 3), h = [], r = 0; r < 6; r++) {
            var c = o;
            o *= u, h.push(c);
        }
        var d = this.GetRandomNum(-7, 4), l = .5 * this.GetRandomNum(2, 9), m = [];
        for (r = 0; r < 6; r++) {
            var f = d;
            d += l, m.push(f);
        }
        1 === this.GetRandomNum(0, 1) && (h.reverse(), m.reverse());
        for (var w, g = [{
                sequence: [2, 3, 5, 7, 11, 13], description: "质数列"
            }, {
                sequence: [4, 6, 8, 9, 10, 12], description: "合数列"
            }, {
                sequence: h, description: "等比数列"
            }, {
                sequence: m, description: "等差数列"
            }, {
                sequence: [2, 3, 5, 8, 13, 21], description: "斐波那契数列"
            }], p = g[Math.floor(Math.random() * g.length)], x = null, v = "", b = "", S = [], N = !0, q = 0; q < p.sequence.length; q++)
            if (0 === p.sequence[q]) {
                N = !1;
                break;
            }
        do {
            w = this.GetRandomNum(0, 3);
        } while (3 === w && !N);
        if (0 === w || 1 === w && "等比数列" !== p.description) {
            S.push(n);
            for (r = 0; r < p.sequence.length; r++) {
                c = n + p.sequence[r];
                S.push(c), n = c;
            }
            v = "做差";
        }
        else if (2 === w && "等比数列" !== p.description) {
            S.push(n);
            for (r = 0; r < p.sequence.length; r++) {
                c = p.sequence[r] - n;
                S.push(c), n = c;
            }
            v = "做和";
        }
        else {
            S.push(a);
            for (r = 0; r < p.sequence.length; r++) {
                if ((c = p.sequence[r] * a) > 4e3 || 0 == c) {
                    s = !0;
                    break;
                }
                S.push(c), a = c;
            }
            v = "做商";
        }
        var R, D = !0;
        for (q = 0; q < S.length; q++)
            if (0 === S[q]) {
                D = !1;
                break;
            }
        do {
            R = this.GetRandomNum(0, 3);
        } while (3 === R && "做商" === v && !D);
        if ("做商" === v && (R = this.GetRandomNum(0, 2)), 0 === R || 1 === R) {
            e.push(i);
            for (var G = 0; G < S.length; G++) {
                if ((c = i + S[G]) > 4e3 || c < -4e3) {
                    s = !0;
                    break;
                }
                e.push(c), i = c;
            }
            b = "做差";
        }
        else if (2 === R) {
            e.push(i);
            for (G = 0; G < S.length; G++) {
                if ((c = S[G] - i) > 4e3 || c < -4e3) {
                    s = !0;
                    break;
                }
                e.push(c), i = c;
            }
            b = "做和";
        }
        else {
            e.push(a);
            for (G = 0; G < S.length; G++) {
                if ((c = S[G] * a) > 4e3 || c < -4e3 || 0 == c) {
                    s = !0;
                    break;
                }
                e.push(c), a = c;
            }
            b = "做商";
        }
    } while (s); var T = e.pop(); return this.setData({
        formulaContent: b + "并" + v + (x ? x.description : "")
    }), {
        sequence: e, answer: T
    }; }, checkUserInput: function (t, e) { return t == e; }, submitButton: function () { var t = parseFloat(this.data.inputValue), e = this.data.nextNumber; this.checkUserInput(t, e) ? wx.showToast({
        title: "回答正确！", icon: "success", duration: 2e3
    }) : wx.showToast({
        title: "回答错误，请再试一次。", icon: "none", duration: 2e3
    }); }, userInputHandler: function (t) { this.setData({
        inputValue: t.detail.value
    }); }, showFormula: function () { this.setData({
        showFormulaFlag: !this.data.showFormulaFlag
    }); }, nextQuestion: function () { this.suijicanshu(); var t = this.data.shuliechang, e = this.generateSequenceAndNextNumberHelper(t), s = e.sequence.slice(0, t - 1), n = e.sequence[t - 1]; this.setData({
        sequence: s, nextNumber: n, inputValue: "", showFormulaFlag: !1
    }); }, GetRandomNum: function (t, e) { var s = e - t, n = Math.random(); return t + Math.round(n * s); }, canvasswitch: function () { this.setData({
        canvasshow: 1
    }); }, delCanvas: function () { this.setData({
        canvasshow: 0
    }); }, colorMenu: function () { this.setData({
        isColorSelect: !1
    }); }, hidecolor: function (t) { this.setData({
        isColorSelect: !0, obvious: t.currentTarget.dataset.param, color: t.currentTarget.dataset.param
    }); }, startX: 0, startY: 0, isEraserSelect: !1, touchStart: function (t) { this.startX = t.changedTouches[0].x, this.startY = t.changedTouches[0].y, this.context = wx.createContext(), this.context.fillStyle = "#fff", this.isEraserSelect ? (this.context.setStrokeStyle("#FFFFFF"), this.context.setLineCap("round"), this.context.setLineJoin("round"), this.context.setLineWidth(this.data.eraser), this.context.save(), this.context.beginPath(), this.context.arc(this.startX, this.startY, 5, 0, 2 * Math.PI, !0), this.context.fill(), this.context.restore()) : (this.context.setStrokeStyle(this.data.color), this.context.setLineWidth(this.data.pen), this.context.setLineCap("round"), this.context.beginPath()); }, touchMove: function (t) { var e = t.changedTouches[0].x, s = t.changedTouches[0].y; this.isEraserSelect ? (this.context.save(), this.context.moveTo(this.startX, this.startY), this.context.lineTo(e, s), this.context.stroke(), this.context.restore(), this.startX = e, this.startY = s) : (this.context.moveTo(this.startX, this.startY), this.context.lineTo(e, s), this.context.stroke(), this.startX = e, this.startY = s), wx.drawCanvas({
        canvasId: "myCanvas", reserve: !0, actions: this.context.getActions()
    }); }, touchEnd: function () { }, clearAll: function () { this.setData({
        isMore: "true"
    }); var t = wx.createContext(); t.clearRect(100, 100, 50, 50), wx.drawCanvas({
        canvasId: "myCanvas", actions: t.getActions()
    }); }, click: function (t) { var e = t.target.id, s = this.data.inputValue; "reback" === e ? this.nextQuestion() : "clear" === e ? this.setData({
        inputValue: ""
    }) : "delete" === e ? this.setData({
        inputValue: s.slice(0, -1)
    }) : "enter" === e ? -1 === s.indexOf("-") ? this.setData({
        inputValue: "-" + s
    }) : this.setData({
        inputValue: s.slice(1)
    }) : "." === e ? this.setData({
        inputValue: s + "."
    }) : this.setData({
        inputValue: s + e
    }); }, btn_Suspension_click: function () { wx.showToast({
        title: "点击成功", icon: "success", duration: 1e3
    }); }, buttonStart: function (e) { this.setData({
        corner_data: 0
    }), t = e.touches[0]; }, buttonMove: function (e) { var s = e.touches[e.touches.length - 1], n = s.clientX - t.clientX, i = s.clientY - t.clientY; t = s; var a = this.data.buttonTop + i, o = this.data.buttonLeft + n; o + 50 >= this.data.windowWidth && (o = this.data.windowWidth - 50), o <= 0 && (o = 0), a <= 0 && (a = 0), a + 50 >= this.data.windowHeight && (a = this.data.windowHeight - 50), this.setData({
        buttonTop: a, buttonLeft: o
    }); }, buttonEnd: function (t) { }
});
