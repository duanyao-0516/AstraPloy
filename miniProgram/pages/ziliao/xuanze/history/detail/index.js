"use strict";
var t, e = require("../../../../../@babel/runtime/helpers/objectSpread2"), a = (t = require("@rojer/katex-mini")) && t.__esModule ? t : {
    default: t
};
function s(t) { try {
    var e = t;
    return "night" === wx.getStorageSync("home_style") && (e = "\\color{white}{".concat(t, "}")), (0, a.default)(e, {
        throwError: !0, displayMode: !0
    });
}
catch (t) {
    return console.error("KaTeX 解析错误:", t), null;
} }
Page({
    data: {
        detail: null, showList: [], total: 0, correct: 0, time: 0, nandu: "", leixing: "", date: "", tishow: 0, canvasshow: 0, isLPencilSelect: !1, isMPencilSelect: !1, isSPencilSelect: !0, isColorSelect: !0, isEraser: !1, isMore: !0, obvious: "black", touch: {
            distance: 0, scale: 1, baseWidth: null, baseHeight: null, scaleWidth: null, scaleHeight: null
        }, pen: 3, color: "#000000", eraser: 20, currentStyle: wx.getStorageSync("home_style") || "default"
    }, onLoad: function (t) { var a = this.data.currentStyle; "night" === a ? wx.setNavigationBarColor({
        frontColor: "#ffffff", backgroundColor: "#2d2d2d"
    }) : "minimal" === a && wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#ffffff"
    }), wx.setNavigationBarTitle({
        title: "答题详情"
    }); var o = JSON.parse(decodeURIComponent(t.data)), i = o.list && o.list.length > 0 ? o.list[0].tishow : 0, n = (o.list || []).map((function (t) { var a = t.answerIndex; void 0 === a && (a = t.answer), void 0 === a && (a = t.right); var o = t.chooseAnswer, n = -1; void 0 !== o && t.selectData && Array.isArray(t.selectData) && (n = t.selectData.indexOf(o)); var r = t.isCorrect; void 0 === r && (r = n === a); var c = null; if (1 == i) {
        var l = t.formulaLatex || t.timu || "";
        l && (c = s(l));
    } return e(e({}, t), {}, {
        answerIndex: a, chooseAnswerIndex: n, isCorrect: r, formulaNodes: c
    }); })); this.setData({
        detail: o, showList: n, total: o.allCount, correct: o.correct, time: o.time, nandu: o.nandu, leixing: o.tixing, date: o.date, tishow: i
    }), console.log("Detail data:", {
        tishow: i, firstQuestion: n[0]
    }); }, canvasswitch: function () { this.setData({
        canvasshow: 1
    }); }, delCanvas: function () { this.setData({
        canvasshow: 0
    }); }, colorMenu: function () { this.setData({
        isColorSelect: !this.data.isColorSelect
    }); }, hidecolor: function (t) { this.setData({
        isColorSelect: !0, obvious: t.currentTarget.dataset.param, color: t.currentTarget.dataset.param
    }); }, startX: 0, startY: 0, isEraserSelect: !1, touchStart: function (t) { this.startX = t.changedTouches[0].x, this.startY = t.changedTouches[0].y, this.context = wx.createContext(), this.context.fillStyle = "#fff", this.isEraserSelect ? (this.context.setStrokeStyle("#FFFFFF"), this.context.setLineCap("round"), this.context.setLineJoin("round"), this.context.setLineWidth(this.data.eraser), this.context.save(), this.context.beginPath(), this.context.arc(this.startX, this.startY, 5, 0, 2 * Math.PI, !0), this.context.fill(), this.context.restore()) : (this.context.setStrokeStyle(this.data.color), this.context.setLineWidth(this.data.pen), this.context.setLineCap("round"), this.context.beginPath()); }, touchMove: function (t) { var e = t.changedTouches[0].x, a = t.changedTouches[0].y; this.isEraserSelect ? (this.context.save(), this.context.moveTo(this.startX, this.startY), this.context.lineTo(e, a), this.context.stroke(), this.context.restore()) : (this.context.moveTo(this.startX, this.startY), this.context.lineTo(e, a), this.context.stroke()), this.startX = e, this.startY = a, wx.drawCanvas({
        canvasId: "myCanvas", reserve: !0, actions: this.context.getActions()
    }); }, touchEnd: function () { }, clearAll: function () { var t = wx.createContext(); t.clearRect(0, 0, 2e3, 2e3), wx.drawCanvas({
        canvasId: "myCanvas", actions: t.getActions()
    }); }, goBack: function () { wx.navigateBack(); }
});
