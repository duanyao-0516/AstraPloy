"use strict";
var t, e = require("../../../../@babel/runtime/helpers/defineProperty"), a = (t = require("@rojer/katex-mini")) && t.__esModule ? t : {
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
        text: "", time: 0, correct: 0, nandu: "", timu: "", wenti: "", leixing: "", total: 10, tishow: 0, showList: [], canvasshow: 0, isLPencilSelect: !1, isMPencilSelect: !1, isSPencilSelect: !0, isColorSelect: !0, isEraser: !1, isMore: !0, obvious: "black", touch: {
            distance: 0, scale: 1, baseWidth: null, baseHeight: null, scaleWidth: null, scaleHeight: null
        }, pen: 3, color: "#000000", eraser: 20
    }, onLoad: function (t) { var e = this; wx.setNavigationBarTitle({
        title: "行测小助手"
    }); var a = wx.getStorageSync("home_style") || "default"; this.setData({
        currentStyle: a
    }), "night" === a ? wx.setNavigationBarColor({
        frontColor: "#ffffff", backgroundColor: "#2d2d2d"
    }) : "minimal" === a && wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#ffffff"
    }), this._latexCache = {}; var s = null; try {
        t && t.data && (s = JSON.parse(decodeURIComponent(t.data)));
    }
    catch (t) {
        console.warn("结果页解析 data 失败，尝试从缓存恢复:", t), s = null;
    } if (!Array.isArray(s) || 0 === s.length)
        try {
            var o = wx.getStorageSync("xuanze_result_payload");
            Array.isArray(o) && o.length > 0 && (s = o);
        }
        catch (t) { } if (!Array.isArray(s) || 0 === s.length)
        return wx.showToast({
            title: "结果数据获取失败，请返回重试", icon: "none", duration: 2500
        }), void this.setData({
            text: "未获取到结果数据", showList: [], time: 0, correct: 0, total: 0
        }); for (var r = s.length, n = 0, i = 0, c = [], h = 0; h < r; h++) {
        var l = s[h] || {}, u = Array.isArray(l.selectData) ? l.selectData : [], d = "number" == typeof l.answerIndex ? l.answerIndex : -1, f = d >= 0 && d < u.length ? u[d] : "", x = l.chooseAnswer, m = f === x, w = Number(l.time) || 0;
        i += w, m && n++;
        var g = l.tishow;
        c.push({
            correctAnswer: f, chooseAnswer: x, isCorrect: m, img: l.img, formulaLatex: l.formulaLatex || "", formulaNodes: null, time: w, name: l.name, timu: l.timu, wenti: l.wenti, nandu: l.nandu, tishow: g, selectData: u, answerIndex: d, chooseAnswerIndex: u.indexOf(x)
        });
    } var v = "共" + r + "题,答对" + n + "题,总用时" + i + "秒"; this.setData({
        text: v, showList: c, time: i, correct: n, nandu: c[0].nandu || "", leixing: c[0].name || "", total: r, tishow: c[0].tishow
    }, (function () { e.warmupFormulaNodes(0, 4); })); }, onShareAppMessage: function () { return {
        title: this.data.time + "秒答对" + this.data.correct + "题，快来试试吧！", path: "/pages/home/home"
    }; }, onShareTimeline: function () { return {
        title: this.data.time + "秒答对" + this.data.correct + "题，快来试试吧！", path: "/pages/home/home"
    }; }, reback: function () { var t = this.data.nandu, e = this.data.leixing, a = this.data.total; wx.showModal({
        title: "", content: "刷新数据并重新开始，是否确定？", success: function (s) { s.confirm && wx.redirectTo({
            url: "/pages/ziliao/xuanze/problem/index?gap=" + t + "&type=" + e + "&size=" + a
        }); }
    }); }, canvasswitch: function () { this.setData({
        canvasshow: 1
    }); }, delCanvas: function () { this.setData({
        canvasshow: 0
    }); }, colorMenu: function () { this.setData({
        isColorSelect: !1
    }); }, hidecolor: function (t) { this.setData({
        isColorSelect: !0, obvious: t.currentTarget.dataset.param, color: t.currentTarget.dataset.param
    }); }, startX: 0, startY: 0, isEraserSelect: !1, touchStart: function (t) { this.startX = t.changedTouches[0].x, this.startY = t.changedTouches[0].y, this.context = wx.createContext(), this.context.fillStyle = "#fff", this.isEraserSelect ? (this.context.setStrokeStyle("#FFFFFF"), this.context.setLineCap("round"), this.context.setLineJoin("round"), this.context.setLineWidth(this.data.eraser), this.context.save(), this.context.beginPath(), this.context.arc(this.startX, this.startY, 5, 0, 2 * Math.PI, !0), this.context.fill(), this.context.restore()) : (this.context.setStrokeStyle(this.data.color), this.context.setLineWidth(this.data.pen), this.context.setLineCap("round"), this.context.beginPath()); }, touchMove: function (t) { var e = t.changedTouches[0].x, a = t.changedTouches[0].y; this.isEraserSelect ? (this.context.save(), this.context.moveTo(this.startX, this.startY), this.context.lineTo(e, a), this.context.stroke(), this.context.restore(), this.startX = e, this.startY = a) : (this.context.moveTo(this.startX, this.startY), this.context.lineTo(e, a), this.context.stroke(), this.startX = e, this.startY = a), wx.drawCanvas({
        canvasId: "myCanvas", reserve: !0, actions: this.context.getActions()
    }); }, touchEnd: function () { }, clearAll: function () { this.setData({
        isMore: "true"
    }); var t = wx.createContext(); t.clearRect(100, 100, 50, 50), wx.drawCanvas({
        canvasId: "myCanvas", actions: t.getActions()
    }); }, ensureFormulaNodes: function (t) { var a = (this.data.showList || [])[t]; if (!a)
        return null; if (a.formulaNodes)
        return a.formulaNodes; var o = a.formulaLatex || ""; if (!o)
        return null; if (this._latexCache && this._latexCache[o]) {
        var r = this._latexCache[o];
        return this.setData(e({}, "showList[" + t + "].formulaNodes", r)), r;
    } var n = s(o); return this._latexCache && (this._latexCache[o] = n), this.setData(e({}, "showList[" + t + "].formulaNodes", n)), n; }, warmupFormulaNodes: function (t, e) { var a = this, s = this.data.showList || [], o = s.length; if (!(t >= o)) {
        var r = Math.min(t + e, o);
        !function t(n) { if (n >= r)
            r < o && setTimeout((function () { return a.warmupFormulaNodes(r, e); }), 0);
        else {
            var i = s[n];
            i && 1 == i.tishow && a.ensureFormulaNodes(n), setTimeout((function () { return t(n + 1); }), 0);
        } }(t);
    } }, adLoad: function () { console.log("Banner 广告加载成功"); }, adError: function (t) { console.error("Banner 广告加载失败", t); }, adClose: function () { console.log("Banner 广告关闭"); }
});
