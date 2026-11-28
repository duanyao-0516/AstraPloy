"use strict";
var t;
Page({
    data: {
        sui0: 1, sui1: 1, sui2: 2, sui3: 3, sui4: 0, shuliechang: 6, inputValue: "", sequence: [], nextNumber: 0, userInput: "", formula: "", formulaContent: "", showFormulaFlag: !1, btnLeft: 0, btnTop: 0, startX: 0, startY: 0, isLPencilSelect: !1, isMPencilSelect: !1, isSPencilSelect: !0, isColorSelect: !0, isEraser: !1, isMore: !0, obvious: "black", touch: {
            distance: 0, scale: 1, baseWidth: null, baseHeight: null, scaleWidth: null, scaleHeight: null
        }, pen: 3, color: "#000000", eraser: 20, buttonTop: 0, buttonLeft: 0, windowHeight: "", windowWidth: "", corner_data: "拖", isReversedKeyboard: !1, isPenMode: !1
    }, onLoad: function () { this.suijicanshu(), this.generateSequenceAndNextNumber(); var t = wx.getStorageSync("isReversedKeyboard") || !1, a = wx.getStorageSync("isPenMode") || !1; this.setData({
        isReversedKeyboard: t, isPenMode: a, corner_data: "拖"
    }); var e = this; wx.getSystemInfo({
        success: function (t) { console.log(t), console.log("height=" + t.windowHeight), console.log("width=" + t.windowWidth), e.setData({
            windowHeight: t.windowHeight, windowWidth: t.windowWidth, buttonTop: .3 * t.windowHeight, buttonLeft: .7 * t.windowWidth
        }); }
    }); }, onShow: function () { var t = wx.getStorageSync("isReversedKeyboard") || !1, a = wx.getStorageSync("isPenMode") || !1; this.setData({
        isReversedKeyboard: t, isPenMode: a
    }); }, suijicanshu: function () { var t = this.GetRandomNum(1, 3), a = this.GetRandomNum(2, 3), e = this.GetRandomNum(2, 7), s = this.GetRandomNum(1, 2), i = this.GetRandomNum(-2, 2); this.setData({
        sui0: s, sui1: t, sui2: a, sui3: e, sui4: i
    }); }, generateSequenceAndNextNumber: function () { var t = this.data.shuliechang, a = t, e = this.generateSequenceAndNextNumberHelper(a), s = e.sequence.slice(0, t - 1), i = e.sequence[t - 1], n = e.formula; this.setData({
        sequence: s, nextNumber: i, formula: n
    }); }, generateSequenceAndNextNumberHelper: function (t) { var a, e, s, i, n = [], o = ["average", "averagecheng", "square", "multiply", "pingfangcheng", "add_half", "jian_half", "jian_double", "half_add", "double_sub", "sub_double", "add_b_times_3", "add_ab_plus_1", "multiply_add_times_2", "half_a_minus_b", "subtract_half_b_minus_a", "subtract_a_minus_b_minus_2", "double_a_plus_b", "a_plus_double_b", "add_a_squared", "multiply_a_b_minus_1", "multiply_a_minus_1_b", "triple_a_minus_b", "chengjia", "chengjian", "chaiwei"], u = o[Math.floor(Math.random() * o.length)]; do {
        switch (u) {
            case "average":
                var h = Math.floor(2 * Math.random());
                a = 2 * Math.floor(10 * Math.random()) + h, e = 2 * Math.floor(10 * Math.random()) + h;
                break;
            case "averagecheng":
                a = this.GetRandomNum(2, 9), e = 2 * this.GetRandomNum(1, 4);
                break;
            case "square":
                a = this.GetRandomNum(1, 4), e = 3;
                break;
            case "multiply":
                a = Math.floor(20 * Math.random()) + 1, e = Math.floor(20 * Math.random()) + 1;
                break;
            case "pingfangcheng":
                a = this.GetRandomNum(1, 3), e = this.GetRandomNum(1, 3);
                break;
            case "add_half":
                a = Math.floor(10 * Math.random()) + 1, e = 2 * this.GetRandomNum(1, 9);
                break;
            case "jian_half":
                a = 2 * this.GetRandomNum(20, 50), e = 4 * this.GetRandomNum(7, 20);
                break;
            case "jian_double":
                a = this.GetRandomNum(80, 130), e = this.GetRandomNum(60, 120) / 2;
                break;
            case "half_add":
                a = 2 * this.GetRandomNum(1, 6), e = Math.floor(10 * Math.random()) + 1;
                break;
            case "double_sub":
            case "sub_double":
                a = Math.floor(10 * Math.random()) + 1, e = Math.floor(10 * Math.random()) + 1;
                break;
            case "add_b_times_3":
                a = this.GetRandomNum(3, 10), e = this.GetRandomNum(-5, 5);
                break;
            case "add_ab_plus_1":
                do {
                    a = this.GetRandomNum(1, 3), e = this.GetRandomNum(1, 3);
                } while (a === e || 0 === a || 0 === e);
                break;
            case "multiply_add_times_2":
                a = Math.floor(10 * Math.random()) + 1, e = Math.floor(10 * Math.random()) + 1;
                break;
            case "half_a_minus_b":
                h = Math.floor(2 * Math.random());
                a = 2 * Math.floor(10 * Math.random()) + h, e = 2 * Math.floor(10 * Math.random()) + h;
                break;
            case "subtract_half_b_minus_a":
            case "subtract_a_minus_b_minus_2":
                a = 2 * Math.floor(5 * Math.random()) + 1, e = Math.floor(10 * Math.random()) + 1;
                break;
            case "double_a_plus_b":
                a = this.GetRandomNum(-1, 5), e = Math.floor(5 * Math.random()) + 1;
                break;
            case "a_plus_double_b":
                a = Math.floor(5 * Math.random()) + 1, e = Math.floor(5 * Math.random()) + 1;
                break;
            case "add_a_squared":
                do {
                    a = this.GetRandomNum(1, 7), e = this.GetRandomNum(1, 7);
                } while (a === e || 0 === a || 0 === e);
                break;
            case "multiply_a_b_minus_1":
                do {
                    a = this.GetRandomNum(1, 8), e = this.GetRandomNum(4, 7);
                } while (a === e || 0 === a || 0 === e);
                break;
            case "multiply_a_minus_1_b":
                do {
                    a = this.GetRandomNum(3, 7), e = this.GetRandomNum(3, 7);
                } while (a === e || 0 === a || 0 === e);
                break;
            case "triple_a_minus_b":
                a = Math.floor(5 * Math.random()) + 1, e = Math.floor(5 * Math.random()) + 1;
                break;
            case "chengjia":
                a = this.GetRandomNum(-1, 5), e = this.data.sui2 * a + this.data.sui3;
                break;
            case "chengjian":
                i = this.data.sui2, r = this.data.sui3, e = i * (a = this.GetRandomNum(1, 5)) - r;
                break;
            case "chaiwei":
                e = (a = this.GetRandomNum(20, 89)) + parseInt(a % 10) + parseInt(a % 100 / 10) + parseInt(a % 1e3 / 100);
                break;
            default: a = 0, e = 0;
        }
    } while (a === e || 0 === a || 0 === e); n.push(a, e); for (var r = 2; r < t; r++)
        s = this.generateNextNumber(n, u), n.push(s), a = e, e = s; return {
        sequence: n, nextNumber: s, formula: u
    }; }, generateNextNumber: function (t, a) { var e, s, i, n, o = t[t.length - 2], u = t[t.length - 1]; switch (a) {
        case "average":
            s = (o + u) / 2 + (n = this.data.sui4), e = "(a + b) / 2 + " + n;
            break;
        case "averagecheng":
            s = o * u / 2, e = "(a * b) / 2";
            break;
        case "square":
            s = Math.pow(o, 2) - u, e = "a² - b";
            break;
        case "multiply":
            s = (u - o) * (i = this.data.sui2), e = "(b - a) * " + i;
            break;
        case "pingfangcheng":
            s = o * (o + u), e = "a * (a + b)";
            break;
        case "add_half":
            s = o + u / 2, e = "a + (b / 2)";
            break;
        case "jian_half":
            s = o - u / 2, e = "a - (b / 2)";
            break;
        case "jian_double":
            s = o - 2 * u, e = "a - (b * 2)";
            break;
        case "half_add":
            s = o / 2 + u, e = "(a / 2) + b";
            break;
        case "double_sub":
            s = o * (i = this.data.sui2) - u, e = " (a * " + i + ") - b";
            break;
        case "sub_double":
            s = o - u * (i = this.data.sui2), e = "a - (b * " + i + ")";
            break;
        case "add_b_times_3":
            s = o + u * (i = this.data.sui2), e = "a + (b * " + i + " )";
            break;
        case "add_ab_plus_1":
            s = o * u + (i = this.data.sui3), e = "(a * b) + " + i;
            break;
        case "multiply_add_times_2":
            s = (o + u) * (i = this.data.sui2) + (n = this.data.sui4), e = "(a + b) * " + i + " + " + n;
            break;
        case "half_a_minus_b":
            s = (o - u) / 2, e = "(a - b) / 2";
            break;
        case "subtract_half_b_minus_a":
            s = u - o / 2, e = "b - (a / 2)";
            break;
        case "subtract_a_minus_b_minus_2":
            s = o - (u - (i = this.data.sui1)), e = "a - (b - " + i + ")";
            break;
        case "double_a_plus_b":
            s = (i = this.data.sui2) * o + u + (n = this.data.sui4), e = "(" + i + " * a) + b + " + n + " ";
            break;
        case "a_plus_double_b":
            s = o + (i = this.data.sui2) * u, e = "a + (" + i + " * b)";
            break;
        case "add_a_squared":
            s = o * o + u, e = "(a * a) + b";
            break;
        case "multiply_a_b_minus_1":
            s = o * (u - (i = this.data.sui1)), e = "a * (b - " + i + " )";
            break;
        case "multiply_a_minus_1_b":
            s = (o - (i = this.data.sui0)) * u, e = "(a - " + i + " ) * b";
            break;
        case "triple_a_minus_b":
            i = 3, s = 3 * o - u, e = "(3 * a) - b";
            break;
        case "chengjia":
            s = (i = this.data.sui2) * u + (n = this.data.sui3), e = "(" + i + " * a) + " + n;
            break;
        case "chengjian":
            s = (i = this.data.sui2) * u - (n = this.data.sui3), e = "(" + i + " * a) - " + n;
            break;
        case "chaiwei":
            s = u + parseInt(u % 10) + parseInt(u % 100 / 10) + parseInt(u % 1e3 / 100), e = "a + 各位数字之和";
            break;
        default: s = 0, e = "无";
    } return this.setData({
        formulaContent: e
    }), s; }, checkUserInput: function (t, a) { return t == a; }, submitButton: function () { var t = parseFloat(this.data.inputValue), a = this.data.nextNumber; this.checkUserInput(t, a) ? wx.showToast({
        title: "回答正确！", icon: "success", duration: 2e3
    }) : wx.showToast({
        title: "回答错误，请再试一次。", icon: "none", duration: 2e3
    }); }, userInputHandler: function (t) { this.setData({
        inputValue: t.detail.value
    }); }, showFormula: function () { this.setData({
        showFormulaFlag: !this.data.showFormulaFlag
    }); }, nextQuestion: function () { this.suijicanshu(); var t = this.data.shuliechang, a = this.generateSequenceAndNextNumberHelper(t), e = a.sequence.slice(0, t - 1), s = a.sequence[t - 1], i = a.formula; this.setData({
        sequence: e, nextNumber: s, formula: i, inputValue: "", showFormulaFlag: !1
    }); }, GetRandomNum: function (t, a) { var e = a - t, s = Math.random(); return t + Math.round(s * e); }, canvasswitch: function () { this.setData({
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
    }); }, click: function (t) { var a = t.target.id, e = this.data.inputValue; "reback" === a ? this.nextQuestion() : "clear" === a ? this.setData({
        inputValue: ""
    }) : "delete" === a ? this.setData({
        inputValue: e.slice(0, -1)
    }) : "enter" === a ? -1 === e.indexOf("-") ? this.setData({
        inputValue: "-" + e
    }) : this.setData({
        inputValue: e.slice(1)
    }) : "." === a ? this.setData({
        inputValue: e + "."
    }) : this.setData({
        inputValue: e + a
    }); }, btn_Suspension_click: function () { wx.showToast({
        title: "点击成功", icon: "success", duration: 1e3
    }); }, buttonStart: function (a) { this.setData({
        corner_data: 0
    }), t = a.touches[0]; }, buttonMove: function (a) { var e = a.touches[a.touches.length - 1], s = e.clientX - t.clientX, i = e.clientY - t.clientY; t = e; var n = this.data.buttonTop + i, o = this.data.buttonLeft + s; o + 50 >= this.data.windowWidth && (o = this.data.windowWidth - 50), o <= 0 && (o = 0), n <= 0 && (n = 0), n + 50 >= this.data.windowHeight && (n = this.data.windowHeight - 50), this.setData({
        buttonTop: n, buttonLeft: o
    }); }, buttonEnd: function (t) { }
});
