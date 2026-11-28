"use strict";
var t;
Page({
    data: {
        sui0: 1, sui1: 1, sui2: 2, sui3: 3, sui4: 0, sui5: 0, shuliechang: 6, inputValue: "", sequence: [], nextNumber: 0, userInput: "", formula: "", formulaContent: "", showFormulaFlag: !1, btnLeft: 0, btnTop: 0, startX: 0, startY: 0, isLPencilSelect: !1, isMPencilSelect: !1, isSPencilSelect: !0, isColorSelect: !0, isEraser: !1, isMore: !0, obvious: "black", touch: {
            distance: 0, scale: 1, baseWidth: null, baseHeight: null, scaleWidth: null, scaleHeight: null
        }, pen: 3, color: "#000000", eraser: 20, buttonTop: 0, buttonLeft: 0, windowHeight: "", windowWidth: "", corner_data: "拖"
    }, onLoad: function () { this.suijicanshu(), this.generateSequenceAndNextNumber(), this.setData({
        corner_data: "拖"
    }); var t = this; wx.getSystemInfo({
        success: function (e) { console.log(e), console.log("height=" + e.windowHeight), console.log("width=" + e.windowWidth), t.setData({
            windowHeight: e.windowHeight, windowWidth: e.windowWidth, buttonTop: .3 * e.windowHeight, buttonLeft: .7 * e.windowWidth
        }); }
    }); }, suijicanshu: function () { var t = this.GetRandomNum(1, 3), e = this.GetRandomNum(2, 3), n = this.GetRandomNum(2, 7), s = this.GetRandomNum(1, 2), i = this.GetRandomNum(-2, 2), a = this.GetRandomNum(-3, 3); this.setData({
        sui0: s, sui1: t, sui2: e, sui3: n, sui4: i, sui5: a
    }); }, generateSequenceAndNextNumber: function () { var t = this.data.shuliechang, e = t, n = this.generateSequenceAndNextNumberHelper(e), s = n.sequence.slice(0, t - 1), i = n.sequence[t - 1], a = n.formula; this.setData({
        sequence: s, nextNumber: i, formula: a
    }); }, generateSequenceAndNextNumberHelper: function (t) { var e, n = [], s = [], i = this.GetRandomNum(1, 4); i % 4 == 0 ? (i *= 2, e = 1.5) : e = 2; for (var a = 0; a < 6; a++) {
        var o = i;
        i *= e, s.push(o);
    } var u, r = this.GetRandomNum(-7, -3); u = Math.random() < .75 ? this.GetRandomNum(1, 4) : .5 * this.GetRandomNum(2, 7); var c = []; for (a = 0; a < 6; a++) {
        var h = r;
        r += u, c.push(h);
    } 1 === this.GetRandomNum(0, 1) && (s.reverse(), c.reverse()); var l, d = [{
            sequence: [2, 3, 5, 7, 11, 13], description: "质数列"
        }, {
            sequence: [4, 6, 8, 9, 10, 12], description: "合数列"
        }, {
            sequence: s, description: "等比数列"
        }, {
            sequence: c, description: "等差数列"
        }, {
            sequence: [2, 3, 5, 8, 13, 21], description: "斐波那契数列"
        }], m = d[Math.floor(Math.random() * d.length)], f = d.filter((function (t, e) { return t.description !== m.description || "等差数列" === t.description; })); "质数列" === m.description ? (f = f.filter((function (t) { return "合数列" !== t.description || Math.random() < .2; })), l = Math.floor(Math.random() * f.length)) : "合数列" === m.description ? (f = f.filter((function (t) { return "质数列" !== t.description || Math.random() < .2; })), l = Math.floor(Math.random() * f.length)) : l = Math.floor(Math.random() * f.length); var w = f[l], x = Math.random() < .5, p = x ? " * " : " + "; for (a = 0; a < m.sequence.length; a++) {
        o = x ? m.sequence[a] * w.sequence[a] : m.sequence[a] + w.sequence[a];
        n.push(o);
    } return this.setData({
        formulaContent: m.sequence + p + w.sequence
    }), {
        sequence: n, answer: 1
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
