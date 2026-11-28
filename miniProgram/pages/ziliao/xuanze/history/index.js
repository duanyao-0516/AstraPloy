"use strict";
var t = require("../../../../utils/wxcharts.js"), a = (getApp(), null);
Page({
    data: {
        showList: [], text: "快去答题吧！", allti: 0, dadui: 0, tixing: "测试", nandu: "", xuhao: 0, allList: [], tixingOptions: ["全部", "随机", "基期量", "基期差", "增长量", "增长率", "间隔增长率", "平均数增长率", "混合增长率", "差值增长率", "年均增长率", "本期比重", "基期比重", "两期比重差", "部分量", "平均值", "增长贡献率", "拉动增长"], selectedTixing: "全部"
    }, touchHandler: function (t) { console.log(a.getCurrentDataIndex(t)); }, onLoad: function (n) { wx.setNavigationBarTitle({
        title: "行测小助手"
    }); var e = wx.getStorageSync("home_style") || "default"; this.setData({
        currentStyle: e
    }), "night" === e ? wx.setNavigationBarColor({
        frontColor: "#ffffff", backgroundColor: "#2d2d2d"
    }) : "minimal" === e && wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#ffffff"
    }); var i = 320; try {
        i = wx.getSystemInfoSync().windowWidth;
    }
    catch (o) {
        console.error("getSystemInfoSync failed!");
    } var o = [], l = 0, r = 0, s = 0, c = "", d = wx.getStorageSync("listData"); if (d) {
        var g = function (t) { if (!Array.isArray(t) || 0 === t.length)
            return t; var a = t.length, n = 0; if (t.forEach((function (t) { n += t.allCount || 0; })), n <= 1500 && t.length <= 1500)
            return console.log("选择题历史记录无需优化，总题数:", n, "，记录数:", t.length), t; for (var e = 0, i = t.length, o = t.length - 1; o >= 0; o--)
            if ((e += t[o].allCount || 0) > 1500) {
                i = o + 1;
                break;
            } e <= 1500 && t.length > 1500 && (i = t.length - 1500); for (var l = 0, r = 0; r < i; r++)
            t[r].list && (t[r] = {
                allCount: t[r].allCount, correct: t[r].correct, time: t[r].time, date: t[r].date, tixing: t[r].tixing, nandu: t[r].nandu
            }, l++); return t.length > 1500 && (t = t.slice(-1500)), console.log("选择题历史记录已优化，总题数:", n, "→", Math.min(n, 1500), "，完整记录:", t.length - l, "，基本记录:", l, "，删除了", a - t.length, "条记录"), t; }(d);
        if (g.length !== d.length || JSON.stringify(g) !== JSON.stringify(d))
            try {
                wx.setStorageSync("listData", g), console.log("优化后的选择题历史记录已保存");
            }
            catch (t) {
                console.error("保存优化后的选择题历史记录失败:", t);
            }
        for (var u = (d = g).length - 1; u >= 0; u--)
            o.push(d[u]), l += d[u].allCount, r += d[u].correct, c = d[u].tixing, f = d[u].nandu, s += d[u].time;
        var h = "累计" + l + "题，答对" + r + "题，平均每题用时" + (s / l).toFixed(1) + "秒";
        this.setData({
            text: h, showList: o, allti: l, dadui: r, tixing: c, nandu: f, allList: o
        });
    } a = new t({
        animation: !0, canvasId: "pieCanvas", type: "pie", series: [{
                name: "答对", data: this.data.dadui
            }, {
                name: "答错", data: this.data.allti - this.data.dadui
            }], width: i, height: 150, dataLabel: !0
    }); }, clearHis: function () { wx.showModal({
        title: "提示", content: "确定要清除所有历史记录吗？", success: function (t) { t.confirm && wx.removeStorage({
            key: "listData", success: function (t) { wx.showToast({
                title: "清除成功", icon: "success", duration: 2e3
            }), wx.redirectTo({
                url: "/pages/ziliao/xuanze/history/index", delta: 0
            }); }
        }); }
    }); }, clickHis: function (t) { wx.navigateTo({
        url: "/pages/result/index?data=" + encodeURIComponent(JSON.stringify(t.currentTarget.dataset.id.list))
    }); }, showDetail: function (t) { var a = t.currentTarget.dataset.id, n = this.data.showList[a]; n.list && 0 !== n.list.length ? wx.navigateTo({
        url: "/pages/ziliao/xuanze/history/detail/index?data=" + encodeURIComponent(JSON.stringify(n))
    }) : wx.showModal({
        title: "提示", content: "该记录已完成存储优化，题目详情已清理。\n\n如需查看详情，请练习后及时查看近期记录。", showCancel: !1, confirmText: "我知道了"
    }); }, adLoad: function () { console.log("原生模板广告加载成功"); }, adError: function (t) { console.error("原生模板广告加载失败", t); }, adClose: function () { console.log("原生模板广告关闭"); }, onTixingChange: function (n) { var e = n.detail.value, i = this.data.tixingOptions[e]; this.setData({
        selectedTixing: i
    }); var o = this.data.allList; if ("全部" !== i && (o = this.data.allList.filter((function (t) { return t.tixing === i; }))), this.setData({
        showList: o
    }), o.length > 0) {
        var l = 0, r = 0;
        o.forEach((function (t) { l += t.allCount, r += t.correct; })), a = new t({
            animation: !0, canvasId: "pieCanvas", type: "pie", series: [{
                    name: "答对", data: r
                }, {
                    name: "答错", data: l - r
                }], width: 320, height: 150, dataLabel: !0
        });
    } }
});
