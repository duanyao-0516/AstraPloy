"use strict";
var t, e = require("../../../../@babel/runtime/helpers/defineProperty"), a = (t = require("@rojer/katex-mini")) && t.__esModule ? t : {
    default: t
};
var i = "http://towxml.17gk.cn/?tex=", n = 0, o = !1;
function s(t) { try {
    var e = t;
    return "night" === wx.getStorageSync("home_style") && (e = "\\color{white}{".concat(t, "}")), (0, a.default)(e, {
        throwError: !0, displayMode: !0
    });
}
catch (t) {
    return console.error("KaTeX 解析错误:", t), null;
} }
Page(e({
    data: {
        swiperIsFinish: !0, header: [{
                title: "年份", key: "name"
            }, {
                title: "产值(万元)", key: "date"
            }, {
                title: "增长率(%)", key: "address"
            }], tableData: [], istoukan: 1, tishow: 0, ti: "", list: [], tishu: [], setTime: null, swipeIndex: 0, time1: "0:0:0", timer: "", total: 10, leixing: "", nandu: "", isLPencilSelect: !1, isMPencilSelect: !1, isSPencilSelect: !0, isColorSelect: !0, isEraser: !1, isMore: !0, obvious: "black", touch: {
            distance: 0, scale: 1, baseWidth: null, baseHeight: null, scaleWidth: null, scaleHeight: null
        }, pen: 3, color: "#000000", eraser: 20, daanshow: 0, showModalStatus: !1, animationData: "", showContainer: !0, isPageHidden: !1, formulaNodes: [], showFormulaNodes: !1, currentFormulaNodes: null
    }, showModal: function () { var t = this.data.list[this.data.swipeIndex], e = wx.createAnimation({
        duration: 50, timingFunction: "linear", delay: 0
    }); e.translateY(300).step(), this.setData({
        animationData: e.export(), showModalStatus: !0, showFormulaNodes: !0, currentFormulaNodes: t.formulaNodes
    }), setTimeout(function () { e.translateY(0).step(), this.setData({
        animationData: e.export()
    }); }.bind(this), 50); }, hideModal: function () { this.setData({
        showModalStatus: !1, showFormulaNodes: !1, currentFormulaNodes: null
    }); }, onLoad: function (t) { var e = this, a = wx.getStorageSync("home_style") || "default"; this.setData({
        currentStyle: a
    }), "night" === a ? wx.setNavigationBarColor({
        frontColor: "#ffffff", backgroundColor: "#2d2d2d"
    }) : "minimal" === a && wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#ffffff"
    }), wx.onWindowResize && wx.onWindowResize((function (t) { var a = t.size; e._lastSize && a.windowWidth > e._lastSize.windowWidth && e.beforeleave(), e._lastSize = a; })), this.onShow = function () { this.data.swiperIsFinish || (console.log("onShow: 检测到swiperIsFinish为false，强制恢复"), this.setData({
        swiperIsFinish: !0
    })); }, wx.onAppHide && wx.onAppHide((function () { e._isConfirmed || e.beforeleave(); })); var i = this.Timer(), n = "一般", o = "基期量", s = 10, h = "文字图表题目"; t && (n = t.gap, o = t.type, s = Number(t.size), h = t.mode); for (var r = [], d = 1; d <= s; d++)
        r.push(d); this.setData({
        tishu: r
    }), "文字图表题目" == h ? this.setData({
        tishow: 0
    }) : this.setData({
        tishow: 1
    }); var m = []; for (i = ["基期量", "基期差", "增长量", "增长率", "间隔增长率", "平均数增长率", "混合增长率", "差值增长率", "年均增长率", "本期比重", "基期比重", "两期比重差", "部分量", "平均值", "增长贡献率", "拉动增长"], d = 0; d < s; d++) {
        var l = {};
        if ("随机" === o) {
            var g = this.getRandom(0, i.length - 1);
            l = this.getDataByType(i[g], n);
        }
        else
            l = this.getDataByType(o, n);
        l.time = 0, m.push(l);
    } this.setData({
        list: m, tableData: l.table, total: s, leixing: o, nandu: n, daanshow: 0, ti: h
    }), console.log(t), wx.setNavigationBarTitle({
        title: o + "练习"
    }), this.startCount(); }, aDivisionb: function (t, e) { return "\\frac{" + t + "}{" + e + "}"; }, startCount: function () { var t = this; this.data.setTime = setInterval((function () { t.countTime(); }), 1e3); }, countTime: function () { this.data.list[this.data.swipeIndex].time++, this.setData({
        list: this.data.list
    }); }, swiperSwitch: function (t) { this.data.swipeIndex = t.detail.current, this.setData({
        daanshow: 0
    }); }, chooseAnswer: function (t) { var e = this; this.data.list[this.data.swipeIndex].chooseAnswer = t.detail.value, this.data.swipeIndex === this.data.list.length - 1 ? this.jiaojuan() : (this.setData({
        swipeIndex: this.data.swipeIndex + 1, daanshow: 0
    }), setTimeout((function () { e.data.swiperIsFinish || (console.log("强制恢复swiperIsFinish状态"), e.setData({
        swiperIsFinish: !0
    })); }), 1e3)); }, jiaojuan: function () { for (var t = this.data.list, e = this, a = 0, i = 0; i < t.length; i++)
        void 0 === t[i].chooseAnswer && a++; var n = "点击确定提交答案"; 0 !== a && (n = "是否直接交卷？"), wx.showModal({
        title: "", content: n, success: function (a) { a.confirm && (e.saveData(t), wx.redirectTo({
            url: "/pages/ziliao/xuanze/result/index?data=" + encodeURIComponent(JSON.stringify(t))
        })); }
    }); }, saveData: function (t) { for (var e = t.length, a = 0, i = 0, s = 0; s < e; s++) {
        var h = t[s].selectData[t[s].answerIndex] === t[s].chooseAnswer;
        i += t[s].time, h && a++;
    } var r = wx.getStorageSync("listData"), d = {
        allCount: e, correct: a, time: i, list: t, date: this.formatDateTime(Date()), tixing: this.data.leixing, nandu: this.data.nandu
    }; r || (r = []), (r = function (t) { if (!Array.isArray(t) || 0 === t.length)
        return t; var e = 0; if (t.forEach((function (t) { e += t.allCount || 0; })), e <= 1500 && t.length <= 1500)
        return n = 0, o = !1, t; if (!o) {
        console.log("首次达到阈值，清理3条最旧记录");
        for (var a = 0, i = 0; i < t.length && a < 3; i++)
            t[i].list && (t[i] = {
                allCount: t[i].allCount, correct: t[i].correct, time: t[i].time, date: t[i].date, tixing: t[i].tixing, nandu: t[i].nandu
            }, a++);
        return console.log("首次清理完成，清理了", a, "条记录"), o = !0, n = 0, t;
    } if (++n % 10 != 0)
        return console.log("跳过清理（计数器：", n, "）"), t; console.log("执行定期清理（计数器：", n, "）"); for (var s = 0, h = t.length, r = t.length - 1; r >= 0; r--)
        if ((s += t[r].allCount || 0) > 1500) {
            h = r + 1;
            break;
        } for (var d = 0, m = 0; m < h; m++)
        t[m].list && (t[m] = {
            allCount: t[m].allCount, correct: t[m].correct, time: t[m].time, date: t[m].date, tixing: t[m].tixing, nandu: t[m].nandu
        }, d++); return t.length > 1500 && (t = t.slice(-1500)), console.log("定期清理完成，清理了", d, "条记录"), t; }(r)).push(d), wx.setStorage({
        key: "listData", data: r
    }); }, onUnload: function () { clearInterval(this.data.setTime); }, formatDateTime: function (t) { if ("" == t || !t)
        return ""; var e = (t = new Date(t)).getFullYear(), a = t.getMonth() + 1; a = a < 10 ? "0" + a : a; var i = t.getDate(); i = i < 10 ? "0" + i : i; var n = t.getHours(); n = n < 10 ? "0" + n : n; var o = t.getMinutes(); o = o < 10 ? "0" + o : o; var s = t.getSeconds(); return e + "-" + a + "-" + i + " " + n + ":" + o + ":" + (s < 10 ? "0" + s : s); }, getDataByType: function (t, e) { return "基期量" === t ? this.jiqiliang(e) : "部分量" === t ? this.bufenliang(e) : "增长率" === t ? this.zengzhanglv(e) : "平均数增长率" === t ? this.junzhizengzhanglv(e) : "增长量" === t ? this.zengzhangliang(e) : "增长贡献率" === t ? this.gongxianlv(e) : "拉动增长" === t ? this.ladongzengzhang(e) : "基期差" === t ? this.jiqicha(e) : "平均值" === t ? this.avg(e) : "年均增长率" === t ? this.avgZengzhanglv(e) : "间隔增长率" === t ? this.jiangezengzhanglv(e) : "混合增长率" === t ? this.hunhezengzhanglv(e) : "差值增长率" === t ? this.chazhizengzhanglv(e) : "本期比重" === t ? this.bizhong(e) : "基期比重" === t ? this.jiqibizhong(e) : "两期比重差" === t ? this.liangqibizhong(e) : "分数大小比较" === t ? this.fenshudaxiao(e) : void 0; }, jiqiliang: function (t) { var a = "1.当增长率接近某个分数时，可以使用百化分来计算；\n 2.当增长率很小时，可以用现期代替基期直接乘增长率，然后再做差； \n 3.如果需要比较准确的值，建议使用直除，毕竟只要一步就能得出答案。", n = this.getRandom(1, 5); if (1 == n) {
        var o, h, r, d = this.getRandom(100, 99999), m = this.getRandom(-300, 500), l = d / (1 + (m /= 10) / 100), g = this.getRandom(0, 3), c = this.getSelect(l, t), u = this.randomSelect(l, c, g), f = m + "\\%", R = 1;
        m >= 0 ? R = R + "+" + f : R += f;
        var w = this.aDivisionb(d, R), v = [["，我国共投入R&D经费", "万元"], ["，我国制造业实现利润", "万元"], ["，社会消费品零售总额为", "亿元"], ["，我国进口总额为", "亿元"], ["，A市共生产煤炭", "万吨"], ["，S省工厂发电量共计", "千瓦时"], ["，我国出口贸易总量为", "万吨"], ["，G县小麦种植面积为", "千公顷"]], x = ["下半年", (h = this.getRandom(2, 12)) + "月", "第" + (r = this.getRandom(2, 4)) + "季度"], S = ["上半年", h - 1 + "月", "第" + (r - 1) + "季度"], D = Math.floor(Math.random() * v.length + 1) - 1, M = Math.floor(Math.random() * x.length + 1) - 1, p = "，环比减少";
        m >= 0 ? p = "，环比增长" : m = -m;
        var I = (N = this.getRandom(2010, 2022)) + "年" + x[M] + v[D][0] + d + v[D][1] + "，同比增长" + this.getRandom(20, 400) / 10 + "%" + p + m + "%。", b = N + "年" + S[M] + v[D][0] + "多少" + v[D][1] + "?";
        return o = {
            img: i + encodeURIComponent(w), formulaLatex: w, formulaNodes: s(w)
        }, e(o, "formulaLatex", w), e(o, "formulaNodes", s(w)), e(o, "timu", I), e(o, "wenti", b), e(o, "selectData", u), e(o, "name", "基期量"), e(o, "answerIndex", g), e(o, "tishow", this.data.tishow), e(o, "tishi", a), o;
    } if (2 == n) {
        var C;
        d = this.getRandom(100, 99999), m = this.getRandom(-300, 500), l = d / (1 + (m /= 10) / 100), g = this.getRandom(0, 3), c = this.getSelect(l, t), u = this.randomSelect(l, c, g), f = m + "\\%", R = 1;
        m >= 0 ? R = R + "+" + f : R += f;
        w = this.aDivisionb(d, R), v = [["，我国共投入R&D经费", "万元"], ["，我国制造业实现利润", "万元"], ["，社会消费品零售总额为", "亿元"], ["，我国进口总额为", "亿元"], ["，A市共生产煤炭", "万吨"], ["，S省全年工厂发电量共计", "千瓦时"], ["，我国出口贸易总量为", "万吨"], ["，G县小麦种植面积为", "千公顷"]], x = ["上半年", "1月", "第1季度"], S = ["下半年", "12月", "第4季度"], D = Math.floor(Math.random() * v.length + 1) - 1, M = Math.floor(Math.random() * x.length + 1) - 1, p = "，环比减少";
        m >= 0 ? p = "，环比增长" : m = -m;
        I = (N = this.getRandom(2010, 2022)) + "年" + x[M] + v[D][0] + d + v[D][1] + "，同比增长" + this.getRandom(20, 400) / 10 + "%" + p + m + "%。", b = N - 1 + "年" + S[M] + v[D][0] + "多少" + v[D][1] + "?";
        return C = {
            img: i + encodeURIComponent(w), formulaLatex: w, formulaNodes: s(w)
        }, e(C, "formulaLatex", w), e(C, "formulaNodes", s(w)), e(C, "timu", I), e(C, "wenti", b), e(C, "selectData", u), e(C, "name", "基期量"), e(C, "answerIndex", g), e(C, "tishow", this.data.tishow), e(C, "tishi", a), C;
    } var z; d = this.getRandom(100, 99999), m = this.getRandom(-300, 500), l = d / (1 + (m /= 10) / 100), g = this.getRandom(0, 3), c = this.getSelect(l, t), u = this.randomSelect(l, c, g), f = m + "\\%", R = 1; m >= 0 ? R = R + "+" + f : R += f; var N; w = this.aDivisionb(d, R), v = [["，我国共投入R&D经费", "万元"], ["，我国制造业实现利润", "万元"], ["，社会消费品零售总额为", "亿元"], ["，我国进口总额为", "亿元"], ["，A市共生产煤炭", "万吨"], ["，S省全年工厂发电量共计", "千瓦时"], ["，我国出口贸易总量为", "万吨"], ["，G县小麦种植面积为", "千公顷"]], x = ["上半年", "下半年", "", "1-" + this.getRandom(3, 10) + "月", this.getRandom(1, 12) + "月", "第" + this.getRandom(1, 4) + "季度"], D = Math.floor(Math.random() * v.length + 1) - 1, M = Math.floor(Math.random() * x.length + 1) - 1, p = "，同比减少"; m >= 0 ? p = "，同比增长" : m = -m; I = (N = this.getRandom(2010, 2022)) + "年" + x[M] + v[D][0] + d + v[D][1] + p + m + "%。", b = N - 1 + "年" + x[M] + v[D][0] + "多少" + v[D][1] + "?"; return z = {
        img: i + encodeURIComponent(w), formulaLatex: w, formulaNodes: s(w)
    }, e(z, "formulaLatex", w), e(z, "formulaNodes", s(w)), e(z, "timu", I), e(z, "wenti", b), e(z, "selectData", u), e(z, "name", "基期量"), e(z, "answerIndex", g), e(z, "tishow", this.data.tishow), e(z, "tishi", a), z; }, jiqicha: function (t) { var e = this.getRandom(1e4, 99999), a = this.getRandom(-200, 400), n = this.getRandom(1e3, .7 * e), o = this.getRandom(-200, 400), h = 0; e < n && (h = e, e = n, n = h); var r = e / (1 + (a /= 10) / 100) - n / (1 + (o /= 10) / 100), d = this.getRandom(0, 3), m = this.getxiaoSelect(r, t), l = this.randomSelect(r, m, d), g = a + "\\%", c = 1, u = o + "\\%", f = 1; a >= 0 ? c = c + "+" + g : c += g, o >= 0 ? f = f + "+" + u : f += u; var R = this.aDivisionb(e, c) + "-" + this.aDivisionb(n, f), w = [["，我国农产品进出口总额为", "亿美元", "其中，进口总额为", "农产品出口总额为"], ["，S省机电产品进口总额为", "亿元", "出口总额为", "S省机电产品贸易逆差为"], ["，某市蔬菜产量为", "吨", "水果产量为", "该市蔬菜产量比水果产量高"], ["1-4月，华东地区限额以上单位消费品零售额为", "万元", "其中，4月份为", "1-3月华东地区限额以上单位消费品零售额为"], ["我国全年完成邮电业务收入总量" + (e + n) + "亿元。其中，电信业务收入为", "亿元", "邮政业务收入为", "我国电信业务收入比邮政业务收入多"], ["，某省全年生产总值为", "万元", "其中，上半年生产总值为", "下半年，该省生产总值为"]], v = [""], x = Math.floor(Math.random() * w.length + 1) - 1, S = Math.floor(Math.random() * v.length + 1) - 1, D = this.getRandom(2010, 2022), M = "，同比减少", p = "，同比减少"; a >= 0 ? M = "，同比增长" : a = -a, o >= 0 ? p = "，同比增长" : o = -o; var I = D + "年" + v[S] + w[x][0] + e + w[x][1] + M + a + "%。" + w[x][2] + n + w[x][1] + p + o + "%。", b = D - 1 + "年" + v[S] + w[x][3] + "多少" + w[x][1] + "?"; return {
        img: i + encodeURIComponent(R), formulaLatex: R, formulaNodes: s(R), timu: I, wenti: b, selectData: l, name: "基期差", answerIndex: d, tishow: this.data.tishow, tishi: ""
    }; }, bufenliang: function (t) { var e = this.getRandom(100, 99999), a = this.getRandom(-980, -1), n = e * (1 + a / 10 / 100), o = this.getRandom(0, 3), h = this.getSelect(n, t), r = this.randomSelect(n, h, o), d = (1e3 + a) / 10 + "\\%", m = 1, l = [["某市一次调查显示，在受访的", "人", "中，选择“满意”的占", "这次调查的受访市民中，选择“满意”的有"], ["我国新闻出版业营收总额约为", "万元", "。其中，印刷复制营收占", "我国印刷复制产业营收约为"], ["全国居民人均消费支出", "元", "。其中，交通通信支出占", "全国居民交通通信支出约为"], ["我国全社会发电总量为", "亿千瓦时", "。其中，可再生能源发电量占", "我国可再生能源发电量约为"], ["S省农村实物商品零售额为", "万元", "。其中，日用品零售额占", "S省农村日用品零售额约为"], ["中部地区外出农民工共", "万人", "。其中，跨省流动农民工的占", "中部地区跨省流动农民工约为"], ["我国规模以上制造业企业数量为", "万家", "，行业中企业亏损面达", "我国规模以上制造业亏损企业有"]], g = [""], c = Math.floor(Math.random() * l.length + 1) - 1, u = Math.floor(Math.random() * g.length + 1) - 1, f = this.getRandom(2010, 2022), R = f + "年" + g[u] + l[c][0] + e + l[c][1] + l[c][2] + ((1e3 + a) / 10).toFixed(1) + "%。", w = f + "年" + g[u] + l[c][3] + "多少" + l[c][1] + "?"; return m = a > 0 ? m + "+" + d : d, {
        img: i + encodeURIComponent(e + "\\times" + m), formulaLatex: e + "\\times" + m, formulaNodes: s(e + "\\times" + m), timu: R, wenti: w, selectData: r, name: "部分量", answerIndex: o, tishow: this.data.tishow, tishi: ""
    }; }, zengzhanglv: function (t) { for (var e = this.getRandom(300, 999), a = e + this.getRandom(-100, 300), n = 100 * (a - e) / e, o = this.getRandom(0, 3), h = this.getSelect(n, t), r = this.randomSelect(n, h, o, 2), d = this.aDivisionb(a + "-" + e, e), m = this.getRandom(300, 999), l = this.getRandom(2008, 2017), g = [], c = this.getRandom(300, 999), u = 0; u < 5; u++)
        g[u] = {
            id: u + 1, name: l, date: c, address: (c / m * 100 - 100).toFixed(1)
        }, l++, m = c, c = this.getRandom(300, 999); var f = this.getRandom(1, 4); g[f] = {
        id: f, name: l - 5 + f, date: e, address: (100 * e / g[f - 1].date - 100).toFixed(1)
    }, g[f + 1] = {
        id: f + 1, name: l - 4 + f, date: a, address: "?"
    }; var R = l - 4 + f + "年B市机械零件产值为" + a + "万元，" + (l - 5 + f) + "年产值为" + e + "万元。", w = l - 4 + f + "年B市机械零件产值同比增速是多少？"; return {
        img: i + encodeURIComponent(d), formulaLatex: d, formulaNodes: s(d), timu: R, table: g, wenti: w, selectData: r, name: "增长率", answerIndex: o, tishow: this.data.tishow, tishi: ""
    }; }, zengzhangliang: function (t) { var e = this.getRandom(1, 5); if (1 == e) {
        var a = this.getRandom(100, 9999), n = this.getRandom(-300, 500), o = a * ((n /= 10) / 100 / (1 + n / 100)), h = this.getRandom(0, 3), r = this.getSelect(o, t), d = this.randomSelect(o, r, h, 1), m = 1, l = n + "\\%";
        n >= 0 ? m = m + "+" + l : m += l;
        var g = a + "\\times" + this.aDivisionb(l, m), c = [["，我国共投入R&D经费", "万元", "，我国R&D经费投入比"], ["，我国制造业实现利润", "万元", "我国制造业实现利润比"], ["，社会消费品零售总额为", "亿元", "社会消费品零售总额比"], ["，我国进口总额为", "亿元", "我国进口总额比"], ["，A市共生产煤炭", "万吨", "A市煤炭产量比"], ["，S省工厂发电量共计", "千瓦时", "S省工厂发电量比"], ["，我国出口贸易总量为", "万吨", "我国出口贸易总量比"], ["，G县小麦种植面积为", "千公顷", "G县小麦种植面积比"]], u = ["下半年", (D = this.getRandom(2, 12)) + "月", "第" + (M = this.getRandom(2, 4)) + "季度"], f = ["上半年", D - 1 + "月", "第" + (M - 1) + "季度"], R = Math.floor(Math.random() * c.length + 1) - 1, w = Math.floor(Math.random() * u.length + 1) - 1, v = "，环比减少";
        n >= 0 ? v = "，环比增长" : n = -n;
        var x = (p = this.getRandom(2010, 2022)) + "年" + u[w] + c[R][0] + a + c[R][1] + "，同比增长" + this.getRandom(20, 400) / 10 + "%" + v + n + "%。", S = p + "年" + u[w] + c[R][2] + f[w] + "多多少" + c[R][1] + "?";
        return {
            img: i + encodeURIComponent(g), formulaLatex: g, formulaNodes: s(g), timu: x, wenti: S, selectData: d, name: "增长量", answerIndex: h, tishow: this.data.tishow, tishi: ""
        };
    } if (2 == e) {
        a = this.getRandom(100, 9999), n = this.getRandom(-300, 500), o = a * ((n /= 10) / 100 / (1 + n / 100)), h = this.getRandom(0, 3), r = this.getSelect(o, t), d = this.randomSelect(o, r, h, 1), m = 1, l = n + "\\%";
        n >= 0 ? m = m + "+" + l : m += l;
        g = a + "\\times" + this.aDivisionb(l, m), c = [["，我国共投入R&D经费", "万元", "，我国R&D经费投入比"], ["，我国制造业实现利润", "万元", "我国制造业实现利润比"], ["，社会消费品零售总额为", "亿元", "社会消费品零售总额比"], ["，我国进口总额为", "亿元", "我国进口总额比"], ["，A市共生产煤炭", "万吨", "A市煤炭产量比"], ["，S省工厂发电量共计", "千瓦时", "S省工厂发电量比"], ["，我国出口贸易总量为", "万吨", "我国出口贸易总量比"], ["，G县小麦种植面积为", "千公顷", "G县小麦种植面积比"]], u = ["上半年", "1月", "第1季度"], f = ["下半年", "12月", "第4季度"], R = Math.floor(Math.random() * c.length + 1) - 1, w = Math.floor(Math.random() * u.length + 1) - 1, v = "，环比减少";
        n >= 0 ? v = "，环比增长" : n = -n;
        x = (p = this.getRandom(2010, 2022)) + "年" + u[w] + c[R][0] + a + c[R][1] + "，同比增长" + this.getRandom(20, 400) / 10 + "%" + v + n + "%。", S = p + "年" + u[w] + c[R][2] + (p - 1) + "年" + f[w] + "多多少" + c[R][1] + "?";
        return {
            img: i + encodeURIComponent(g), formulaLatex: g, formulaNodes: s(g), timu: x, wenti: S, selectData: d, name: "增长量", answerIndex: h, tishow: this.data.tishow, tishi: ""
        };
    } var D, M; a = this.getRandom(100, 9999), n = this.getRandom(-300, 500), o = a * ((n /= 10) / 100 / (1 + n / 100)), h = this.getRandom(0, 3), r = this.getSelect(o, t), d = this.randomSelect(o, r, h, 1), m = 1, l = n + "\\%"; n >= 0 ? m = m + "+" + l : m += l; var p; g = a + "\\times" + this.aDivisionb(l, m), c = [["，我国共投入R&D经费", "万元", "，我国R&D经费投入比"], ["，我国制造业实现利润", "万元", "我国制造业实现利润比"], ["，社会消费品零售总额为", "亿元", "社会消费品零售总额比"], ["，我国进口总额为", "亿元", "我国进口总额比"], ["，A市共生产煤炭", "万吨", "A市煤炭产量比"], ["，S省工厂发电量共计", "千瓦时", "S省工厂发电量比"], ["，我国出口贸易总量为", "万吨", "我国出口贸易总量比"], ["，G县小麦种植面积为", "千公顷", "G县小麦种植面积比"]], u = ["上半年", "下半年", "", "1-" + this.getRandom(3, 10) + "月", this.getRandom(1, 12) + "月", "第" + this.getRandom(1, 4) + "季度"], R = Math.floor(Math.random() * c.length + 1) - 1, w = Math.floor(Math.random() * u.length + 1) - 1, v = "，同比减少"; n >= 0 ? v = "，同比增长" : n = -n; x = (p = this.getRandom(2010, 2022)) + "年" + u[w] + c[R][0] + a + c[R][1] + v + n + "%。", S = p + "年" + u[w] + c[R][2] + (p - 1) + "年同期多多少" + c[R][1] + "?"; return {
        img: i + encodeURIComponent(g), formulaLatex: g, formulaNodes: s(g), timu: x, wenti: S, selectData: d, name: "增长量", answerIndex: h, tishow: this.data.tishow, tishi: ""
    }; }, gongxianlv: function (t) { var e = this.getRandom(200, 1500), a = this.getRandom(50, 600), n = this.getRandom(3e3, 9999), o = this.getRandom(40, 500), h = e * ((a /= 10) / 100 / (1 + a / 100)) * 100 / (n * ((o /= 10) / 100 / (1 + o / 100))), r = this.getRandom(0, 3), d = this.getminiSelect(h, t), m = this.randomSelect(h, d, r, 2), l = 1, g = 1, c = a + "\\%", u = o + "\\%"; a > 0 ? l = l + "+" + c : l += c, o > 0 ? g = g + "+" + u : g += u; var f = this.aDivisionb(e + "\\times" + this.aDivisionb(c, l), n + "\\times" + this.aDivisionb(u, g)), R = [["，我国农产品进出口总额为", "亿美元", "其中，进口总额为", "农产品进口总额对农产品进出口总额增长的贡献率约是"], ["1-3月，S省规模以上工业增加值", "亿元", "其中，3月份规模以上工业增加值", "S省3月份规模以上工业增加值对一季度规模以上工业增加值增长的贡献率约是"], ["，某省常住居民共有", "万人", "其中，男性居民有", "该省男性居民人数对常住居民人数增长的贡献率约是"], ["我国第三产业投资额达", "亿元", "其中，高技术服务业投资额为", "我国高技术服务业投资额对第三产业投资增长的贡献率约是"], ["全国农村居民人均纯收入", "元", "其中，人均工资性收入", "全国农村居民人均工资性收入对全国农村居民人均纯收入增加的贡献率约是"], ["，某省全年生产总值为", "万元", "其中，上半年生产总值为", "上半年该省生产总值拉对全年生产总值增长的贡献率约是"]], w = [""], v = Math.floor(Math.random() * R.length + 1) - 1, x = Math.floor(Math.random() * w.length + 1) - 1, S = this.getRandom(2010, 2022), D = "，同比减少", M = "，同比减少"; a >= 0 ? M = "，同比增长" : a = -a, e >= 0 ? D = "，同比增长" : e = -e; var p = S + "年" + w[x] + R[v][0] + n + R[v][1] + D + o + "%。" + R[v][2] + e + R[v][1] + M + a + "%。", I = S + "年" + w[x] + R[v][3] + "?"; return {
        img: i + encodeURIComponent(f), formulaLatex: f, formulaNodes: s(f), timu: p, wenti: I, selectData: m, name: "增长贡献率", answerIndex: r, tishow: this.data.tishow, tishi: ""
    }; }, ladongzengzhang: function (t) { var e = this.getRandom(500, 1800), a = this.getRandom(50, 999) / 10, n = this.getRandom(50, 999), o = this.getRandom(2e3, 5e3), h = e * ((n /= 10) / 100 / (1 + n / 100)) * 100 / (o / (1 + a / 100)), r = this.getRandom(0, 3), d = this.getminiSelect(h, t), m = this.randomSelect(h, d, r, 2), l = 1, g = n + "\\%", c = 1, u = a + "\\%"; n > 0 ? l = l + "+" + g : l += g, a > 0 ? c = c + "+" + u : c += u; var f = this.aDivisionb(e + "\\times" + this.aDivisionb(g, l), this.aDivisionb(o, c)), R = [["，我国农产品进出口总额为", "亿美元", "其中，进口总额为", "农产品进口总额拉动农产品进出口总额增长了"], ["1-4月，S省规模以上工业增加值", "亿元", "其中，4月份规模以上工业增加值", "S省4月份规模以上工业增加值拉动1-4月规模以上工业增加值增长了"], ["，某省常住居民共有", "万人", "其中，男性居民有", "该省男性居民人数拉动常住居民人数增长了"], ["我国第三产业投资额达", "亿元", "其中，高技术服务业投资额为", "我国高技术服务业投资额拉动第三产业投资增长了"], ["某地区高校共有研究生", "人", "其中，博士研究生", "该地区高校博士研究生人数拉动研究生总人数增长了"], ["，某省全年生产总值为", "万元", "其中，上半年生产总值为", "上半年该省生产总值拉动全年生产总值增长了"]], w = [""], v = Math.floor(Math.random() * R.length + 1) - 1, x = Math.floor(Math.random() * w.length + 1) - 1, S = this.getRandom(2010, 2022), D = "，同比减少", M = "，同比减少"; n >= 0 ? M = "，同比增长" : n = -n, e >= 0 ? D = "，同比增长" : e = -e; var p = S + "年" + w[x] + R[v][0] + o + R[v][1] + D + a + "%。" + R[v][2] + e + R[v][1] + M + n + "%。", I = S + "年" + w[x] + R[v][3] + "多少个百分点?"; return {
        img: i + encodeURIComponent(f), formulaLatex: f, formulaNodes: s(f), timu: p, wenti: I, selectData: m, name: "拉动增长", answerIndex: r, tishow: this.data.tishow, tishi: ""
    }; }, randAdd: function (t) { var e = this.getRandom(100, 9999), a = this.getRandom(100, 9999), n = this.getRandom(100, 9999), o = this.getRandom(100, 9999), h = this.getRandom(100, 9999), r = this.getRandom(0, 2), d = e + a + n + o + h; 1 === r ? d -= 2 * h : 2 === r && (d = d - 2 * h - 2 * o); var m = this.getRandom(0, 3), l = this.getSelect(d, t), g = this.randomSelect(d, l, m), c = e + "+" + a + "+" + n; return c = 1 === r ? c + "+" + o + "-" + h : 2 === r ? c + "-" + o + "-" + h : c + "+" + o + "+" + h, {
        img: i + encodeURIComponent(c), formulaLatex: c, formulaNodes: s(c), selectData: g, name: "多个数字相加减", answerIndex: m, tishow: this.data.tishow, tishi: ""
    }; }, avg: function (t) { for (var e = [], a = 0, n = 1; n <= 5; n++) {
        var o = this.getRandom(2e3, 6999);
        a += o, e.push(o);
    } for (var h = a / 5, r = this.getRandom(0, 3), d = this.getSelect(h, t), m = this.randomSelect(h, d, r), l = e[0], g = 1; g < 5; g++)
        l = l + "+" + e[g]; for (var c = this.aDivisionb(l, 5), u = this.getRandom(2e3, 6999), f = this.getRandom(2008, 2018), R = [], w = 0; w < 5; w++) {
        var v = e[w];
        R[w] = {
            id: 1, name: f, date: v, address: (v / u * 100 - 100).toFixed(1)
        }, f++, u = v, v = e[w];
    } var x = "B市从" + (f - 5) + "年到" + f + "年的机械零件产值分别为" + e[0] + "、" + e[1] + "、" + e[2] + "、" + e[3] + "、" + +e[4] + "万元。", S = f - 5 + "年到" + (f - 1) + "年，B市平均每年机械零件产值为多少万元？"; return {
        img: i + encodeURIComponent(c), formulaLatex: c, formulaNodes: s(c), timu: x, table: R, wenti: S, selectData: m, name: "平均值", answerIndex: r, tishow: this.data.tishow, tishi: ""
    }; }, avgZengzhanglv: function (t) { for (var e = this.getRandom(3, 5), a = this.getRandom(100, 9999), n = a, o = this.getRandom(1.5 * a, 3 * a), h = this.getRandom(.8 * a, a), r = 100 * (Math.pow(o / a, 1 / e) - 1), d = this.getRandom(0, 3), m = this.getSelect(r, t), l = this.randomSelect(r, m, d, 2), g = "\\sqrt[" + e + "]{" + this.aDivisionb(o, a) + "}-1", c = this.getRandom(2008, 2017), u = [], f = 0; f < e; f++)
        u[f] = {
            id: 1, name: c, date: n, address: (n / h * 100 - 100).toFixed(1)
        }, c++, h = n, n = this.getRandom(a, o); u[e] = {
        id: e, name: c, date: o, address: (o / h * 100 - 100).toFixed(1)
    }; var R = c + "年B市机械零件产值为" + o + "万元，" + (c - e) + "年为" + a + "万元。", w = c - e + "年到" + c + "年，B市机械零件产值的年均增长率为多少？"; return {
        img: i + encodeURIComponent(g), formulaLatex: g, formulaNodes: s(g), timu: R, table: u, wenti: w, selectData: l, name: "年均增长率", answerIndex: d, tishow: this.data.tishow, tishi: ""
    }; }, jiangezengzhanglv: function (t) { var e = this.getRandom(1, 4); if (1 == e) {
        var a = this.getRandom(400, 9999), n = this.getRandom(-150, 400), o = this.getRandom(-150, 400);
        M = (M = 100 * ((n /= 10) / 100 + (o /= 10) / 100 + n * o / 1e4)).toFixed(1);
        var h = this.getRandom(0, 3), r = this.getminiSelect(o, t), d = this.randomSelect(o, r, h, 1), m = n, l = M;
        n > 0 ? n += "\\%" : n = "\\left(" + n + "\\%\\right)", M > 0 ? M += "\\%" : M = "\\left(" + M + "\\%\\right)";
        var g = n + "+?+" + n + "\\times?=" + M, c = [["，我国全社会用电量", "亿千瓦时"], ["，我国全行业手表完成产值约", "亿元"], ["，J省规模以上光伏产业利润总额", "亿元"], ["，新登记注册市场主体", "万户"], ["，西部地区出口", "亿美元"], ["，全国医疗卫生机构床位数", "万张"], ["，B市建材工业增加值", "万元"]], u = ["上半年", "下半年", "", "1-" + this.getRandom(3, 10) + "月", this.getRandom(1, 12) + "月", "第" + this.getRandom(1, 4) + "季度"], f = Math.floor(Math.random() * c.length + 1) - 1, R = Math.floor(Math.random() * u.length + 1) - 1, w = "，同比减少", v = "减少";
        m >= 0 ? w = "，同比增长" : m = -m, l >= 0 ? v = "增长" : l = -l;
        var x = (I = this.getRandom(2010, 2022)) + "年" + u[R] + c[f][0] + a + c[f][1] + w + m + "%，较" + (I - 2) + "年同期" + v + l + "%。", S = I - 1 + "年" + u[R] + c[f][0] + "同比约增长了多少?";
        return {
            img: i + encodeURIComponent(g), formulaLatex: g, formulaNodes: s(g), timu: x, wenti: S, selectData: d, name: "间隔增长率", answerIndex: h, tishow: this.data.tishow, tishi: ""
        };
    } if (2 == e) {
        a = this.getRandom(400, 9999);
        var D = this.getRandom(1300, 6888), M = (n = this.getRandom(-150, 400), o = this.getRandom(-150, 400), 100 * ((n /= 10) / 100 + (o /= 10) / 100 + n * o / 1e4)), p = (h = this.getRandom(0, 3), r = this.getSelect(M, t), d = this.randomSelect(M, r, h, 2), m = n, o);
        n > 0 ? n += "\\%" : n = "\\left(" + n + "\\%\\right)", o > 0 ? o += "\\%" : o = "\\left(" + o + "\\%\\right)";
        g = n + "+" + o + "+" + n + "\\times" + o, c = [["，A省完成客运总量", "万人次", "平均每人次客运旅客运输距离", "A省完成旅客周转总量同比增长", "公里"], ["，钢材销售量为", "万吨", "每吨钢材的价格为", "钢材销售总额比上年约增长", "元"], ["，我国粮食进口量为", "万吨", "粮食进口单价为", "我国粮食进口总额同比增长", "元/吨"], ["K县商品房销售面积", "万平方米", "商品房销售均价为", "K县商品房销售总额同比增长", "元/平方米"], ["B区规模以上文化创意产业从业人员", "人", "人均完成收入", "B区规模以上文化创意产业完成收入约比上年同期增长", "元"], ["，全国茶园面积", "万公顷", "单位面积茶叶产量", "全国茶园茶叶总产量同比增长", "吨/公顷"]], u = [""], f = Math.floor(Math.random() * c.length + 1) - 1, R = Math.floor(Math.random() * u.length + 1) - 1, w = "，同比减少", v = "，同比减少";
        m >= 0 ? w = "，同比增长" : m = -m, p >= 0 ? v = "，同比增长" : p = -p;
        x = (I = this.getRandom(2010, 2022)) + "年" + u[R] + c[f][0] + a + c[f][1] + w + m + "%；" + c[f][2] + D + c[f][4] + v + p + "%。", S = I + "年" + u[R] + c[f][3] + "多少?";
        return {
            img: i + encodeURIComponent(g), formulaLatex: g, formulaNodes: s(g), timu: x, wenti: S, selectData: d, name: "间隔增长率", answerIndex: h, tishow: this.data.tishow, tishi: ""
        };
    } a = this.getRandom(400, 9999), n = this.getRandom(-150, 400), o = this.getRandom(-150, 400), M = 100 * ((n /= 10) / 100 + (o /= 10) / 100 + n * o / 1e4), h = this.getRandom(0, 3), r = this.getSelect(M, t), d = this.randomSelect(M, r, h, 2), m = n, p = o; n > 0 ? n += "\\%" : n = "\\left(" + n + "\\%\\right)", o > 0 ? o += "\\%" : o = "\\left(" + o + "\\%\\right)"; g = n + "+" + o + "+" + n + "\\times" + o, c = [["，我国全社会用电量", "亿千瓦时"], ["，我国全行业手表完成产值约", "亿元"], ["，J省规模以上光伏产业利润总额", "亿元"], ["，新登记注册市场主体", "万户"], ["，西部地区出口", "亿美元"], ["，全国医疗卫生机构床位数", "万张"], ["，B市建材工业增加值", "万元"]], u = ["上半年", "下半年", "", "1-" + this.getRandom(3, 10) + "月", this.getRandom(1, 12) + "月", "第" + this.getRandom(1, 4) + "季度"], f = Math.floor(Math.random() * c.length + 1) - 1, R = Math.floor(Math.random() * u.length + 1) - 1; var I, b = "，同比减少", C = p - m, z = C < 0 ? "提高" : "降低"; m >= 0 ? b = "，同比增长" : m = -m, C < 0 && (C = -C); x = (I = this.getRandom(2010, 2022)) + "年" + u[R] + c[f][0] + a + c[f][1] + b + m + "%，增幅同比" + z + C.toFixed(1) + "个百分点。", S = I + "年" + u[R] + c[f][0] + "与" + (I - 2) + "年同期相比约增长了多少?"; return {
        img: i + encodeURIComponent(g), formulaLatex: g, formulaNodes: s(g), timu: x, wenti: S, selectData: d, name: "间隔增长率", answerIndex: h, tishow: this.data.tishow, tishi: ""
    }; }, junzhizengzhanglv: function (t) { var e = this.getRandom(600, 9999), a = this.getRandom(600, 9999), n = this.getRandom(-150, 400), o = this.getRandom(-200, 300), h = 100 * ((n /= 10) / 100 - (o /= 10) / 100) / (1 + o / 100), r = this.getRandom(0, 3), d = this.getSelect(h, t), m = this.randomSelect(h, d, r, 2), l = n, g = o; n >= 0 ? n += "\\%" : n = "\\left(" + n + "\\%\\right)", o >= 0 ? o += "\\%" : o = "\\left(" + o + "\\%\\right)"; var c = [["，A省完成客运总量", "万人次", "完成旅客周转总量", "A省平均每人次客运旅客运输距离同比增长", "亿人公里"], ["，全社会餐饮业经营单位为", "万个", "从业人数为", "全社会餐饮业平均每个经营单位的从业人员比上年约增长", "万人"], ["，新登记注册外商投资企业", "万户", "投资总额" + this.getRandom(600, 9999) + "亿美元，同比增长" + this.getRandom(30, 600) / 10 + "/%,注册资本", "新登记注册外商投资企业户均注册资本约比上年同期增长", "亿美元"], ["全国商品房销售面积", "万平方米", "商品房销售额", "全国商品房销售均价同比增长", "亿元"], ["B区规模以上文化创意产业从业人员", "人", "累计完成收入", "B区规模以上文化创意产业从业人员人均完成收入约比上年同期增长", "万元"], ["，全国茶园面积", "万公顷", "茶叶产量", "全国茶园单位面积茶叶产量同比增长", "万吨"]], u = [""], f = Math.floor(Math.random() * c.length + 1) - 1, R = Math.floor(Math.random() * u.length + 1) - 1, w = this.getRandom(2010, 2022), v = "，同比减少", x = "，同比减少"; l >= 0 ? x = "，同比增长" : l = -l, g >= 0 ? v = "，同比增长" : g = -g; var S = w + "年" + u[R] + c[f][0] + a + c[f][1] + v + g + "%；" + c[f][2] + e + c[f][4] + x + l + "%。", D = w + "年" + u[R] + c[f][3] + "多少?"; return {
        img: i + encodeURIComponent(this.aDivisionb(n + "-" + o, "1+" + o)), formulaLatex: this.aDivisionb(n + "-" + o, "1+" + o), formulaNodes: s(this.aDivisionb(n + "-" + o, "1+" + o)), timu: S, wenti: D, selectData: m, name: "平均数增长率", answerIndex: r, tishow: this.data.tishow, tishi: ""
    }; }, hunhezengzhanglv: function (t) { var e = this.getRandom(-50, 300), a = this.getRandom(-50, 300), n = this.getRandom(100, 9999), o = this.getRandom(100, 9999), h = 100 * ((n + o) / (n / (1 + e / 1e3) + o / (1 + a / 1e3)) - 1), r = (e = e / 10, a = a / 10, this.getRandom(0, 3)), d = this.getminiSelect(h, t), m = this.randomSelect(h, d, r, 2), l = e + "\\%", g = 1, c = a + "\\%", u = 1; e >= 0 ? g = g + "+" + l : g += l, a >= 0 ? u = u + "+" + c : u += c; u = this.aDivisionb(n + "+" + o, this.aDivisionb(n, g) + "+" + this.aDivisionb(o, u)) + "-1"; var f = [["，我国农产品进出口总额为" + (n + o) + "亿美元。其中，进口总额为", "亿美元", "出口总额为", "我国农产品进出口总额同比增速是"], ["，S省机电产品进口总额为" + (n + o) + "亿元，出口总额为", "亿元", "贸易逆差为", "S省机电产品进口总额的同比增速是"], ["，某省常住居民共有" + (n + o) + "万人。其中，男性居民有", "万人", "女性居民有", "该省常住居民的同比增速是"], ["1-4月，华东地区限额以上单位消费品零售额为" + (n + o) + "万元。其中，4月份为", "万元", "1-3月份为", "1-4月华东地区限额以上单位消费品零售额同比增速是"], ["某地区高校共有研究生" + (n + o) + "人。其中，博士研究生", "人", "硕士研究生", "该地区高校研究生的同比增速是"], ["，某省全年生产总值为" + (n + o) + "万元。其中，上半年生产总值为", "万元", "下半年生产总值为", "该省全年生产总值同比增速是"]], R = [""], w = Math.floor(Math.random() * f.length + 1) - 1, v = Math.floor(Math.random() * R.length + 1) - 1, x = this.getRandom(2010, 2022), S = "，同比减少", D = "，同比减少"; a >= 0 ? D = "，同比增长" : a = -a, e >= 0 ? S = "，同比增长" : e = -e; var M = x + "年" + R[v] + f[w][0] + n + f[w][1] + S + e + "%；" + f[w][2] + o + f[w][1] + D + a + "%。", p = x + "年" + R[v] + f[w][3] + "多少?"; return {
        img: i + encodeURIComponent(u), formulaLatex: u, formulaNodes: s(u), timu: M, wenti: p, selectData: m, name: "混合增长率", answerIndex: r, tishow: this.data.tishow, tishi: "求混合增长率一般使用线段法（十字交叉），要注意以下几点：\n 1.线段法的正确公式应该是用基期来计算的，平时用现期只是省事，存在误差；\n 2.当r1和r2比较接近或A和B相差非常大时，一般可以用现期代替基期来计算，误差不大；\n 3.如果选项很接近，最好还是估算或硬算出基期再来求解。"
    }; }, chazhizengzhanglv: function (t) { var e = this.getRandom(-60, 200), a = this.getRandom(-60, 200), n = this.getRandom(6e3, 9999), o = this.getRandom(2e3, 4e3), h = 100 * ((n - o) / (n / (1 + e / 1e3) - o / (1 + a / 1e3)) - 1), r = (e = e / 10, a = a / 10, this.getRandom(0, 3)), d = this.getminiSelect(h, t), m = this.randomSelect(h, d, r, 2), l = e + "\\%", g = 1, c = a + "\\%", u = 1; e >= 0 ? g = g + "+" + l : g += l, a >= 0 ? u = u + "+" + c : u += c; u = this.aDivisionb(n + "-" + o, this.aDivisionb(n, g) + "-" + this.aDivisionb(o, u)) + "-1"; var f = [["，我国农产品进出口总额为", "亿美元", "其中，进口总额为", "农产品出口总额同比增速是"], ["，S省机电产品进口总额为", "亿元", "出口总额为", "S省机电产品贸易逆差的同比增速是"], ["，某省常住居民共有", "万人", "其中，男性居民有", "该省女性居民的同比增速是"], ["1-4月，华东地区限额以上单位消费品零售额为", "万元", "其中，4月份为", "1-3月华东地区限额以上单位消费品零售额同比增速是"], ["某地区高校共有研究生", "人", "其中，博士研究生", "该地区高校硕士研究生的同比增速是"], ["，某省全年生产总值为", "万元", "其中，上半年生产总值为", "下半年，该省生产总值同比增速是"]], R = [""], w = Math.floor(Math.random() * f.length + 1) - 1, v = Math.floor(Math.random() * R.length + 1) - 1, x = this.getRandom(2010, 2022), S = "，同比减少", D = "，同比减少"; a >= 0 ? D = "，同比增长" : a = -a, e >= 0 ? S = "，同比增长" : e = -e; var M = x + "年" + R[v] + f[w][0] + n + f[w][1] + S + e + "%。" + f[w][2] + o + f[w][1] + D + a + "%。", p = x + "年" + R[v] + f[w][3] + "多少?"; return {
        img: i + encodeURIComponent(u), formulaLatex: u, formulaNodes: s(u), timu: M, wenti: p, selectData: m, name: "差值增长率", answerIndex: r, tishow: this.data.tishow, tishi: "求差值增长率一般使用线段法（十字交叉），要注意以下几点：\n 1.线段法的正确公式应该是用基期来计算的，平时用现期只是省事，存在误差；\n 2.当r1和r2比较接近或A和B相差非常大时，一般可以用现期代替基期来计算，误差不大；\n 3.如果r1一正一负，用现期代替计算的误差会更大；\n 4.如果选项很接近，最好还是估算或硬算出基期再来求解。"
    }; }, bizhong: function (t) { if (1 == this.getRandom(1, 3)) {
        var e = this.getRandom(50, 300), a = this.getRandom(50, 300), n = 100 * this.getRandom(50, 950) / 1e3, o = n + "\\%", h = (S = this.getRandom(100, 5e3)) * n / (D = this.getRandom(1.1 * S, 9999)), r = this.getRandom(0, 3), d = this.getSelect(h, t), m = this.randomSelect(h, d, r, 2), l = this.aDivisionb(S, D) + "\\times" + o, g = [["，G市拥有各类民用汽车", "万辆", "占G市汽车总量的", "其中，私人汽车", "G市拥有的私人汽车数约占汽车总量的"], ["，A省新能源汽车累计销量", "万辆", "占A省汽车销量总量的", "其中，中国品牌新能源汽车累计销售", "A省中国品牌新能源汽车销量占汽车销售总量的比重是"], ["Z省全年铁路、公路和水运完成货物周转量", "亿吨公里", "占Z省货物周转总量的", "其中，公路完成货物周转量", "Z省公路完成货物周转量占货物周转总量的比重为"], ["全国工业用水总量", "亿立方米", "占全国用水总量的", "其中，生产用水", "全国生产用水占用水总量的比重为"], ["，我国建筑业企业总数为", "个", "占全行业企业总数的", "其中，国有建筑企业数为", "我国国有建筑企业数占全行业企业总数的比重为"], ["，S省民营经济增加值达", "亿元", "占S省GDP的比重达", "其中，私营个体经济实现增加值", "S省私营个体经济增加值占S省GDP的比重为"], ["，华东地区规模以上亏损企业数量共", "家", "亏损面为", "其中，纺织行业规模以上亏损企业共", "华东地区纺织行业规模以上亏损企业占企业总数的比重为"]], c = [""], u = Math.floor(Math.random() * g.length + 1) - 1, f = Math.floor(Math.random() * c.length + 1) - 1, R = "，同比减少", w = "，同比减少";
        a >= 0 ? w = "，同比增长" : a = -a, e >= 0 ? R = "，同比增长" : e = -e;
        var v = (M = this.getRandom(2010, 2022)) + "年" + c[f] + g[u][0] + D + g[u][1] + R + a / 10 + "%，" + g[u][2] + n + "%；" + g[u][3] + S + g[u][1] + w + e / 10 + "%。", x = M + "年" + c[f] + g[u][4] + "多少?";
        return {
            img: i + encodeURIComponent(l), formulaLatex: l, formulaNodes: s(l), timu: v, wenti: x, selectData: m, name: "本期比重", answerIndex: r, tishow: this.data.tishow, tishi: ""
        };
    } var S, D, M; e = this.getRandom(50, 300), a = this.getRandom(50, 300), h = 100 * (S = this.getRandom(100, 5e3)) / (D = this.getRandom(1.1 * S, 9999)), r = this.getRandom(0, 3), d = this.getSelect(h, t), m = this.randomSelect(h, d, r, 2), l = this.aDivisionb(S, D), g = [["，G市拥有各类民用汽车", "万辆", "其中，私人汽车", "G市拥有的私人汽车数约占各类民用汽车数的"], ["全国艺术表演团体共演出", "万场", "其中，赴农村演出", "全国艺术表演团体演出场次中，赴农村演出占比约为"], ["，乘用车累计销量", "万辆", "其中，中国品牌乘用车累计销售", "中国品牌乘用车销量占乘用车销量的比重是"], ["Z省全年铁路、公路和水运完成货物周转量", "亿吨公里", "其中，公路完成货物周转量", "Z省公路完成货物周转量占铁路、公路和水运完成货物周转量的比重为"], ["全国用水总量", "亿立方米", "其中，生活用水", "全国生活用水占用水总量的比重为"], ["，我国建筑业企业总数为", "个", "其中，国有建筑企业数为", "国有建筑企业数占建筑企业总数的比重为"]], c = [""], u = Math.floor(Math.random() * g.length + 1) - 1, f = Math.floor(Math.random() * c.length + 1) - 1, R = "，同比减少", w = "，同比减少"; a >= 0 ? w = "，同比增长" : a = -a, e >= 0 ? R = "，同比增长" : e = -e; v = (M = this.getRandom(2010, 2022)) + "年" + c[f] + g[u][0] + D + g[u][1] + R + a / 10 + "%；" + g[u][2] + S + g[u][1] + w + e / 10 + "%。", x = M + "年" + c[f] + g[u][3] + "多少?"; return {
        img: i + encodeURIComponent(l), formulaLatex: l, formulaNodes: s(l), timu: v, wenti: x, selectData: m, name: "本期比重", answerIndex: r, tishow: this.data.tishow, tishi: ""
    }; }, jiqibizhong: function (t) { var e = this.getRandom(50, 300), a = this.getRandom(50, 300), n = this.getRandom(100, 5e3), o = this.getRandom(1.2 * n, 9999), h = n / o * 100 * (1 + a / 1e3) / (1 + e / 1e3), r = this.getRandom(0, 3), d = this.getSelect(h, t), m = this.randomSelect(h, d, r, 2), l = this.aDivisionb(n, o) + "\\times" + this.aDivisionb("1+" + a / 10 + "\\%", "1+" + e / 10 + "\\%"), g = [["，G市拥有各类民用汽车", "万辆", "其中，私人汽车", "G市拥有的私人汽车数约占各类民用汽车数的"], ["全国艺术表演团体共演出", "万场", "其中，赴农村演出", "全国艺术表演团体演出场次中，赴农村演出占比约为"], ["，乘用车累计销量", "万辆", "其中，中国品牌乘用车累计销售", "中国品牌乘用车销量占乘用车销量的比重是"], ["Z省全年铁路、公路和水运完成货物周转量", "亿吨公里", "其中，公路完成货物周转量", "Z省公路完成货物周转量占铁路、公路和水运完成货物周转量的比重为"], ["全国用水总量", "亿立方米", "其中，生活用水", "全国生活用水占用水总量的比重为"], ["，我国建筑业企业总数为", "个", "其中，国有建筑企业数为", "国有建筑企业数占建筑企业总数的比重为"]], c = [""], u = Math.floor(Math.random() * g.length + 1) - 1, f = Math.floor(Math.random() * c.length + 1) - 1, R = this.getRandom(2010, 2022), w = "，同比减少", v = "，同比减少"; a >= 0 ? v = "，同比增长" : a = -a, e >= 0 ? w = "，同比增长" : e = -e; var x = R + "年" + c[f] + g[u][0] + o + g[u][1] + w + a / 10 + "%；" + g[u][2] + n + g[u][1] + v + e / 10 + "%。", S = R - 1 + "年" + c[f] + g[u][3] + "多少?"; return {
        img: i + encodeURIComponent(l), formulaLatex: l, formulaNodes: s(l), timu: x, wenti: S, selectData: m, name: "基期比重", answerIndex: r, tishow: this.data.tishow, tishi: ""
    }; }, liangqibizhong: function (t) { if (1 == this.getRandom(1, 5)) {
        var e = this.getRandom(40, 400), a = this.getRandom(40, 400), n = (M = (M = (x = this.getRandom(800, 5e3)) / (S = this.getRandom(1.1 * x, 6e3)) * (e / 10 - a / 10) / (1 + e / 1e3)).toFixed(1)) >= 0 ? "提高" : "降低", o = M >= 0 ? M : -M, h = this.getRandom(0, 3), r = this.getminiSelect(e / 10, t), d = this.randomSelect(e / 10, r, h, 1), m = this.aDivisionb(x, S) + "\\times" + this.aDivisionb("?\\%-" + a / 10 + "\\%", "1+?\\%") + "=" + M + "\\%", l = [["，G市拥有各类民用汽车", "万辆", "其中，私人汽车", "，占各类民用汽车数的比重为", "，占比同比", "G市拥有的私人汽车数同比"], ["全国艺术表演团体共演出", "万场", "其中，赴农村演出", "，占全国艺术表演团体演出场次的比重为", "，占比同比", "全国艺术表演团体赴农村演出场次同比"], ["，乘用车累计销量", "万辆", "其中，中国品牌乘用车累计销售", "，占乘用车销量的比重为", "，占比同比", "中国品牌乘用车销量同比"], ["Z省全年铁路、公路和水运完成货物周转量", "亿吨公里", "其中，公路完成货物周转量", "，占铁路、公路和水运完成货物周转量的比重为", "，占比同比", "Z省公路完成货物周转量同比"], ["全国用水总量", "亿立方米", "其中，生活用水", "，占用水总量的比重为", "，占比同比", "全国生活用水同比"], ["，我国建筑业企业总数为", "个", "其中，国有建筑企业数为", "，占建筑企业总数的比重为", "，占比同比", "国有建筑企业数同比"]], g = ["上半年", "下半年", "", "1-" + this.getRandom(3, 10) + "月", this.getRandom(1, 12) + "月", "第" + this.getRandom(1, 4) + "季度"], c = Math.floor(Math.random() * l.length + 1) - 1, u = Math.floor(Math.random() * g.length + 1) - 1, f = "，同比减少", R = "，同比减少";
        a >= 0 ? R = "，同比增长" : a = -a, e >= 0 ? f = "，同比增长" : e = -e;
        var w = (D = this.getRandom(2010, 2022)) + "年" + g[u] + l[c][0] + S + l[c][1] + f + a / 10 + "%；" + l[c][2] + x + l[c][1] + l[c][3] + (100 * x / S).toFixed(1) + "%" + l[c][4] + n + o + "个百分点。", v = D + "年" + g[u] + l[c][5] + "增速是多少?";
        return {
            img: i + encodeURIComponent(m), formulaLatex: m, formulaNodes: s(m), timu: w, wenti: v, selectData: d, name: "两期比重差逆向", answerIndex: h, tishow: this.data.tishow, tishi: ""
        };
    } e = this.getRandom(40, 400), a = this.getRandom(40, 400); var x, S, D, M = (x = this.getRandom(800, 5e3)) / (S = this.getRandom(1.1 * x, 6e3)) * (e / 10 - a / 10) / (1 + e / 1e3); n = "提高", h = this.getRandom(0, 3), r = this.getminiSelect(M, t), d = this.randomSelect(M, r, h, 2), m = this.aDivisionb(x, S) + "\\times" + this.aDivisionb(e / 10 + "\\%-" + a / 10 + "\\%", "1+" + e / 10 + "\\%"), l = [["，G市拥有各类民用汽车", "万辆", "其中，私人汽车", "G市拥有的私人汽车数占各类民用汽车数的比重与"], ["全国艺术表演团体共演出", "万场", "其中，赴农村演出", "全国艺术表演团体演出场次中赴农村演出的比重与"], ["，乘用车累计销量", "万辆", "其中，中国品牌乘用车累计销售", "中国品牌乘用车销量占乘用车销量的比重与"], ["Z省全年铁路、公路和水运完成货物周转量", "亿吨公里", "其中，公路完成货物周转量", "Z省公路完成货物周转量占铁路、公路和水运完成货物周转量的比重与"], ["全国用水总量", "亿立方米", "其中，生活用水", "全国生活用水占用水总量的比重与"], ["，我国建筑业企业总数为", "个", "其中，国有建筑企业数为", "国有建筑企业数占建筑企业总数的比重与"]], g = ["上半年", "下半年", "", "1-" + this.getRandom(3, 10) + "月", this.getRandom(1, 12) + "月", "第" + this.getRandom(1, 4) + "季度"], c = Math.floor(Math.random() * l.length + 1) - 1, u = Math.floor(Math.random() * g.length + 1) - 1, f = "，同比减少", R = "，同比减少"; a >= 0 ? R = "，同比增长" : a = -a, e >= 0 ? f = "，同比增长" : e = -e; w = (D = this.getRandom(2010, 2022)) + "年" + g[u] + l[c][0] + S + l[c][1] + f + a / 10 + "%；" + l[c][2] + x + l[c][1] + R + e / 10 + "%。", v = D + "年" + g[u] + l[c][3] + (D - 1) + "年" + g[u] + "相比约" + n + "多少个百分点?"; return {
        img: i + encodeURIComponent(m), formulaLatex: m, formulaNodes: s(m), timu: w, wenti: v, selectData: d, name: "两期比重差", answerIndex: h, tishow: this.data.tishow, tishi: ""
    }; }, fenshudaxiao: function (t) { var e = this.getRandom(50, 300), a = this.getRandom(50, 300), n = this.getRandom(100, 9999), o = this.getRandom(100, 9999), h = (n * (e /= 10) + o * (a /= 10)) / (n + o) / 100, r = this.getRandom(0, 3), d = this.getSelect(h, t), m = this.randomSelect(h, d, r, 2), l = this.aDivisionb(n + "\\times" + e + "\\%+" + o + "\\times" + a + "\\%", n + "+" + o); return {
        img: i + encodeURIComponent(l), formulaLatex: l, formulaNodes: s(l), selectData: m, name: "混合增长率", answerIndex: r, tishow: this.data.tishow, tishi: ""
    }; }, randomSelect: function (t, e, a, i) { i || (i = 0); for (var n = [], o = 0, s = "A", h = 0; h <= 3; h++)
        h === a ? n.push(s + " " + t.toFixed(i)) : (n.push(s + " " + e[o].toFixed(i)), o++), s = String.fromCharCode(s.charCodeAt(0) + 1); return n; }, getRandom: function (t, e) { return Math.round(Math.random() * (e - t) + t); }, getSelect: function (t, e) { for (var a = [], i = 1; i <= 3; i++) {
        var n = i * this.getRandom(90, 125);
        n /= "困难" === e ? 6e3 : "简单" === e ? 600 : 2e3, a.push(t * (1 + n));
    } for (var o = 1; o <= 3; o++) {
        var s = -o * this.getRandom(90, 125);
        s /= "困难" === e ? 6e3 : "简单" === e ? 600 : 2e3, a.push(t * (1 + s));
    } return a.sort((function () { return Math.random() - .5; })).slice(0, 3); }, getbigSelect: function (t, e) { for (var a = [], i = 1; i <= 3; i++) {
        var n = i * this.getRandom(90, 125);
        n /= "困难" === e ? 15e3 : "简单" === e ? 2e3 : 6e3, a.push(t * (1 + n));
    } for (var o = 1; o <= 3; o++) {
        var s = -o * this.getRandom(90, 125);
        s /= "困难" === e ? 15e3 : "简单" === e ? 2e3 : 6e3, a.push(t * (1 + s));
    } return a.sort((function () { return Math.random() - .5; })).slice(0, 3); }, getminiSelect: function (t, e) { for (var a = [], i = 1; i <= 3; i++) {
        var n = i * this.getRandom(90, 125);
        n /= "困难" === e ? 1500 : "简单" === e ? 300 : 800, a.push(t * (1 + n));
    } for (var o = 1; o <= 3; o++) {
        var s = -o * this.getRandom(90, 125);
        s /= "困难" === e ? 2e3 : "简单" === e ? 400 : 1200, a.push(t * (1 + s));
    } return a.sort((function () { return Math.random() - .5; })).slice(0, 3); }, getxiaoSelect: function (t, e) { for (var a = [], i = 1; i <= 3; i++) {
        var n = i * this.getRandom(90, 125);
        n /= "困难" === e ? 2500 : "简单" === e ? 600 : 1500, a.push(t * (1 + n));
    } for (var o = 1; o <= 3; o++) {
        var s = -o * this.getRandom(90, 125);
        s /= "困难" === e ? 2500 : "简单" === e ? 600 : 1500, a.push(t * (1 + s));
    } return a.sort((function () { return Math.random() - .5; })).slice(0, 3); }, reback: function () { var t = this.data.nandu, e = this.data.leixing, a = this.data.total, i = this.data.ti; wx.showModal({
        title: "", content: "刷新数据并重新开始，是否确定？", success: function (n) { n.confirm && wx.redirectTo({
            url: "/pages/ziliao/xuanze/problem/index?gap=" + t + "&type=" + e + "&size=" + a + "&mode=" + i
        }); }
    }); }, daanswitch: function () { this.setData({
        daanshow: 1, istoukan: 0
    }); }, daanDel: function () { this.setData({
        daanshow: 0
    }); }, daanDel1: function () { this.setData({
        daanshow: 0, istoukan: 1
    }); }, Timer: function () { var t = 0, e = 0, a = 0, i = this; return setInterval((function () { ++t > 59 && (t = 0, e++), e > 59 && (t = 0, e = 0, a++); var n = a + ":" + e + ":" + t; i.setData({
        time1: n
    }); }), 1e3); }, canvasswitch: function () { this.setData({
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
    }); }, adLoad: function () { console.log("Banner 广告加载成功"); }, adError: function (t) { console.error("Banner 广告加载失败", t); }, adClose: function () { console.log("Banner 广告关闭"); }, swiperBindTransitionFinish: function () { this.setData({
        swiperIsFinish: !0
    }), console.log("swiperBindTransitionFinish: swiperIsFinish =", this.data.swiperIsFinish); }, swiperBindtransition: function () { 0 != this.data.swiperIsFinish ? (console.log("swiperBindtransition: 开始切换，设置swiperIsFinish为false"), this.setData({
        swiperIsFinish: !1
    })) : console.log("swiperBindtransition: 已经在切换中，跳过"); }, beforeleave: function () { var t = this; this.data.isPageHidden || this._isShowingModal || (this._isShowingModal = !0, wx.showModal({
        title: "提示", content: "确定要退出当前练习吗？", success: function (e) { (t._isShowingModal = !1, e.confirm) ? (t._isConfirmed = !0, getApp().globalData.goback = !0, wx.navigateBack({
            delta: 1
        })) : t.setData({
            showContainer: !0
        }); }
    })); }, onShow: function () { this.setData({
        isPageHidden: !1
    }); }, onHide: function () { this.setData({
        isPageHidden: !0
    }); }, onBeforeEnter: function () { console.log("页面进入前"); }, onEnter: function () { console.log("页面已进入"); }, onBeforeLeave: function () { return this.data.isPageHidden || this.beforeleave(), !0; }, onLeave: function () { console.log("页面已离开"); }, onClickOverlay: function () { console.log("点击遮罩层"); }, onBeforeBack: function () { return this.beforeleave(), !0; }
}, "onUnload", (function () { wx.offWindowResize && wx.offWindowResize(), wx.offAppHide && wx.offAppHide(); })));
