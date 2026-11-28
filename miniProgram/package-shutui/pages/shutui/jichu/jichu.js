"use strict";
var t;
Page({
    data: {
        sui0: 1, sui1: 1, sui2: 2, sui3: 3, sui4: 0, sui5: 0, shuliechang: 6, inputValue: "", sequence: [], nextNumber: 0, userInput: "", formula: "", formulaContent: "", showFormulaFlag: !1, btnLeft: 0, btnTop: 0, startX: 0, startY: 0, isLPencilSelect: !1, isMPencilSelect: !1, isSPencilSelect: !0, isColorSelect: !0, isEraser: !1, isMore: !0, obvious: "black", touch: {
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
    }); }, suijicanshu: function () { var t = this.GetRandomNum(1, 3), e = this.GetRandomNum(2, 3), s = this.GetRandomNum(2, 7), n = this.GetRandomNum(1, 2), i = this.GetRandomNum(-2, 2), a = this.GetRandomNum(-3, 3); this.setData({
        sui0: n, sui1: t, sui2: e, sui3: s, sui4: i, sui5: a
    }); }, generateSequenceAndNextNumber: function () { var t = this.data.shuliechang, e = t, s = this.generateSequenceAndNextNumberHelper(e), n = s.sequence.slice(0, t - 1), i = s.sequence[t - 1], a = s.formula; this.setData({
        sequence: n, nextNumber: i, formula: a
    }); }, generateSequenceAndNextNumberHelper: function (t) { var e, s = [], n = this.GetRandomNum(1, 20); e = n % 8 == 0 ? this.GetRandomNum(1, 2) % 2 == 0 ? 2.5 : 1.5 : this.GetRandomNum(2, 3); for (var i = [], a = 0; a < 6; a++) {
        var o = n;
        n *= e, i.push(o);
    } var u = this.GetRandomNum(-7, -3), r = .5 * this.GetRandomNum(4, 9), c = []; for (a = 0; a < 6; a++) {
        var h = u;
        u += r, c.push(h);
    } 1 === this.GetRandomNum(0, 1) && (i.reverse(), c.reverse()); var l = [{
            sequence: [2, 3, 5, 7, 11, 13], description: "质数列"
        }, {
            sequence: [4, 6, 8, 9, 10, 12], description: "合数列"
        }, {
            sequence: i, description: "等比数列"
        }, {
            sequence: c, description: "等差数列"
        }], d = l[Math.floor(Math.random() * l.length)], m = null; if ("等差数列" !== d.description && "等比数列" !== d.description) {
        var f = this.data.sui5, w = this.data.sui1, x = [{
                formula: function (t) { return 2 * t + f; }, description: "×2" + (f >= 0 ? "+ " : "") + f
            }, {
                formula: function (t) { return 3 * t + f; }, description: "×3" + (f >= 0 ? "+" : "") + f
            }, {
                formula: function (t) { return t + w; }, description: (w >= 0 ? "+" : "") + w
            }];
        m = x[Math.floor(Math.random() * x.length)];
    } for (a = 0; a < d.sequence.length; a++) {
        if (m)
            for (a = 0; a < d.sequence.length; a++) {
                o = m.formula(d.sequence[a]);
                s.push(o);
            }
        else
            s = d.sequence.slice();
        s.push(o);
    } var p = s.pop(); return this.setData({
        formulaContent: d.description + (m ? m.description : "")
    }), {
        sequence: s, answer: p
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
