"use strict";
var t;
Page({
    data: {
        sui0: 1, sui1: 1, sui2: 2, sui3: 3, sui4: 0, sui5: 0, shuliechang: 5, inputValue: "", sequence: [], nextNumber: 0, userInput: "", formula: "", formulaContent: "", showFormulaFlag: !1, btnLeft: 0, btnTop: 0, startX: 0, startY: 0, isLPencilSelect: !1, isMPencilSelect: !1, isSPencilSelect: !0, isColorSelect: !0, isEraser: !1, isMore: !0, obvious: "black", touch: {
            distance: 0, scale: 1, baseWidth: null, baseHeight: null, scaleWidth: null, scaleHeight: null
        }, pen: 3, color: "#000000", eraser: 20, buttonTop: 0, buttonLeft: 0, windowHeight: "", windowWidth: "", corner_data: "拖", isReversedKeyboard: !1, isPenMode: !1
    }, onLoad: function () { this.suijicanshu(), this.generateSequenceAndNextNumber(), this.setData({
        corner_data: "拖"
    }); var t = this; wx.getSystemInfo({
        success: function (e) { console.log(e), console.log("height=" + e.windowHeight), console.log("width=" + e.windowWidth), t.setData({
            windowHeight: e.windowHeight, windowWidth: e.windowWidth, buttonTop: .3 * e.windowHeight, buttonLeft: .7 * e.windowWidth
        }); }
    }); }, onShow: function () { var t = wx.getStorageSync("isReversedKeyboard") || !1, e = wx.getStorageSync("isPenMode") || !1; this.setData({
        isReversedKeyboard: t, isPenMode: e
    }); }, suijicanshu: function () { var t = this.GetRandomNum(1, 3), e = this.GetRandomNum(2, 3), n = this.GetRandomNum(1, 7), s = this.GetRandomNum(1, 2), i = this.GetRandomNum(-2, 2), a = this.GetRandomNum(-7, 7); this.setData({
        sui0: s, sui1: t, sui2: e, sui3: n, sui4: i, sui5: a
    }); }, generateSequenceAndNextNumber: function () { var t = this.data.shuliechang, e = t, n = this.generateSequenceAndNextNumberHelper(e), s = n.sequence.slice(0, t - 1), i = n.sequence[t - 1], a = n.formula; this.setData({
        sequence: s, nextNumber: i, formula: a
    }); }, generateSequenceAndNextNumberHelper: function (t) { for (var e = [], n = this.GetRandomNum(1, 2), s = 2, i = [], a = 0; a < 5; a++) {
        var o = n;
        n *= s, i.push(o);
    } var u = this.GetRandomNum(-2, 4), r = this.GetRandomNum(1, 3), c = []; for (a = 0; a < 5; a++) {
        var h = u;
        u += r, c.push(h);
    } 1 === this.GetRandomNum(0, 1) && (i.reverse(), c.reverse()); var l = [{
            sequence: [2, 3, 5, 7, 11], description: "质数列"
        }, {
            sequence: [4, 6, 8, 9, 10], description: "合数列"
        }, {
            sequence: [2, 3, 5, 8, 13], description: "递推数列"
        }, {
            sequence: i, description: "等比数列"
        }, {
            sequence: c, description: "等差数列"
        }], d = l[Math.floor(Math.random() * l.length)], f = null, m = this.data.sui5, w = this.data.sui3, p = this.data.sui4, v = (s = this.GetRandomNum(0, 1), 1), x = 0, g = 4, b = [{
            formula: function (t) { var e = Math.pow(t, s + x) + p; return x++, e; }, description: "の递增次方 " + (m >= 0 ? "+" : "") + p
        }, {
            formula: function (t) { var e = Math.pow(t, 3) + v * w; return v *= -1, e; }, description: "³±" + w
        }, {
            formula: function (t) { return Math.pow(t, 3) + m; }, description: "³" + (m >= 0 ? "+" : "") + m
        }, {
            formula: function (t) { var e = Math.pow(t, 2) + v * w; return v *= -1, e; }, description: "²±" + w
        }, {
            formula: function (t) { var e = Math.pow(t, s + g); return g--, e; }, description: "の递减次方"
        }, {
            formula: function (t) { var e = Math.pow(t, 2) + v * (w + x); return v *= -1, x++, e; }, description: "²±递增修正值"
        }, {
            formula: function (t) { return Math.pow(t, 2) + m; }, description: "²" + (m >= 0 ? "+" : "") + m
        }, {
            formula: function (t) { var e = Math.pow(t, 2) + m + x; return x++, e; }, description: "²" + (m >= 0 ? "+" : "-") + "递增修正值"
        }]; f = b[d.description.includes("等比数列") ? 3 + Math.floor(Math.random() * (b.length - 3)) : Math.floor(Math.random() * b.length)]; for (a = 0; a < d.sequence.length; a++) {
        if (f)
            for (a = 0; a < d.sequence.length; a++) {
                o = f.formula(d.sequence[a]);
                e.push(o);
            }
        else
            e = d.sequence.slice();
        e.push(o);
    } var S = e.pop(); return this.setData({
        formulaContent: d.sequence + (f ? f.description : "")
    }), {
        sequence: e, answer: S
    }; }, checkUserInput: function (t, e) { return t == e; }, submitButton: function () { var t = parseFloat(this.data.inputValue), e = this.data.nextNumber; this.checkUserInput(t, e) ? wx.showToast({
        title: "回答正确！", icon: "success", duration: 2e3
    }) : wx.showToast({
        title: "回答错误，请再试一次。", icon: "none", duration: 2e3
    }); }, userInputHandler: function (t) { this.setData({
        inputValue: t.detail.value
    }); }, showFormula: function () { this.setData({
        showFormulaFlag: !this.data.showFormulaFlag
    }); }, nextQuestion: function () { this.suijicanshu(); var t = this.data.shuliechang, e = this.generateSequenceAndNextNumberHelper(t), n = e.sequence.slice(0, t - 1), s = e.sequence[t - 1]; this.setData({
        sequence: n, nextNumber: s, inputValue: "", showFormulaFlag: !1
    }); }, GetRandomNum: function (t, e) { var n = e - t, s = Math.random(); return t + Math.round(s * n); }, canvasswitch: function () { this.setData({
        canvasshow: 1
    }); }, delCanvas: function () { this.setData({
        canvasshow: 0
    }); }, colorMenu: function () { this.setData({
        isColorSelect: !1
    }); }, hidecolor: function (t) { this.setData({
        isColorSelect: !0, obvious: t.currentTarget.dataset.param, color: t.currentTarget.dataset.param
    }); }, startX: 0, startY: 0, isEraserSelect: !1, touchStart: function (t) { this.startX = t.changedTouches[0].x, this.startY = t.changedTouches[0].y, this.context = wx.createContext(), this.context.fillStyle = "#fff", this.isEraserSelect ? (this.context.setStrokeStyle("#FFFFFF"), this.context.setLineCap("round"), this.context.setLineJoin("round"), this.context.setLineWidth(this.data.eraser), this.context.save(), this.context.beginPath(), this.context.arc(this.startX, this.startY, 5, 0, 2 * Math.PI, !0), this.context.fill(), this.context.restore()) : (this.context.setStrokeStyle(this.data.color), this.context.setLineWidth(this.data.pen), this.context.setLineCap("round"), this.context.beginPath()); }, touchMove: function (t) { var e = t.changedTouches[0].x, n = t.changedTouches[0].y; this.isEraserSelect ? (this.context.save(), this.context.moveTo(this.startX, this.startY), this.context.lineTo(e, n), this.context.stroke(), this.context.restore(), this.startX = e, this.startY = n) : (this.context.moveTo(this.startX, this.startY), this.context.lineTo(e, n), this.context.stroke(), this.startX = e, this.startY = n), wx.drawCanvas({
        canvasId: "myCanvas", reserve: !0, actions: this.context.getActions()
    }); }, touchEnd: function () { }, clearAll: function () { this.setData({
        isMore: "true"
    }); var t = wx.createContext(); t.clearRect(100, 100, 50, 50), wx.drawCanvas({
        canvasId: "myCanvas", actions: t.getActions()
    }); }, click: function (t) { var e = t.target.id, n = this.data.inputValue; "reback" === e ? this.nextQuestion() : "clear" === e ? this.setData({
        inputValue: ""
    }) : "delete" === e ? this.setData({
        inputValue: n.slice(0, -1)
    }) : "enter" === e ? -1 === n.indexOf("-") ? this.setData({
        inputValue: "-" + n
    }) : this.setData({
        inputValue: n.slice(1)
    }) : "." === e ? this.setData({
        inputValue: n + "."
    }) : this.setData({
        inputValue: n + e
    }); }, btn_Suspension_click: function () { wx.showToast({
        title: "点击成功", icon: "success", duration: 1e3
    }); }, buttonStart: function (e) { this.setData({
        corner_data: 0
    }), t = e.touches[0]; }, buttonMove: function (e) { var n = e.touches[e.touches.length - 1], s = n.clientX - t.clientX, i = n.clientY - t.clientY; t = n; var a = this.data.buttonTop + i, o = this.data.buttonLeft + s; o + 50 >= this.data.windowWidth && (o = this.data.windowWidth - 50), o <= 0 && (o = 0), a <= 0 && (a = 0), a + 50 >= this.data.windowHeight && (a = this.data.windowHeight - 50), this.setData({
        buttonTop: a, buttonLeft: o
    }); }, buttonEnd: function (t) { }
});
