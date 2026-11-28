"use strict";
var t, a = require("../../../../@babel/runtime/helpers/defineProperty"), e = require("../../../../@babel/runtime/helpers/toConsumableArray");
Object.defineProperty(exports, "__esModule", {
    value: !0
}), exports.months = void 0;
var n = ["简单", "一般", "困难"], i = ["随机", "基期量", "基期差", "增长量", "增长率", "间隔增长率", "平均数增长率", "混合增长率", "差值增长率", "年均增长率", "本期比重", "基期比重", "两期比重差", "部分量", "平均值", "增长贡献率", "拉动增长"];
exports.months = i;
var o = [5, 10, 15, 20, 25], s = ["文字图表题目", "直接显示公式"];
Page((a(t = {
    data: {
        val: "1", years: n, year: n[1], months: i, month: i[0], days: o, day: o[1], value: [0, 0, 0], tis: s, ti: s[0], tixing: 0, nandu: 1, tiliang: 1, fangshi: 0, left: 0, right: 40, bottom: 40, bgColor: "#5677fc", btnList: [], list: [{
                bgColor: "#fff", imgUrl: "/images/coupon/meituan.png", imgHeight: 64, imgWidth: 64, text: "美食团购", fontSize: 34, color: "#fff"
            }], showDrawer: !1, typeDescriptions: ["随机抽取题型", "计算基期量", "计算基期差", "计算增长量", "计算增长率", "计算间隔增长率", "计算平均数增长率", "计算混合增长率", "计算差值增长率", "计算年均增长率", "计算本期比重", "计算基期比重", "计算两期比重差", "计算部分量", "计算平均值", "计算增长贡献率", "计算拉动增长"], showCustomInput: !1, customAmount: "", inputError: !1, showAd: !1
    }, onClick: function (t) { switch (t.detail.index) {
        case -1:
            util.toast("您点击了悬浮按钮");
            break;
        case 0: wx.navigateToMiniProgram({
            appId: "wxde8ac0a21135c07d", path: "/index/pages/h5/h5?weburl=https%3A%2F%2Fclick.meituan.com%2Ft%3Ft%3D1%26c%3D2%26p%3DWz6Pe79zB2d2"
        });
    } }, bindChange: function (t) { var a = t.detail.value; this.setData({
        year: this.data.years[a[0]], month: this.data.months[a[1]], day: this.data.days[a[2]]
    }); }, bindPickerChange: function (t) { var a = t.currentTarget.dataset.index; this.setData({
        tixing: a
    }); }, bindNanduChange: function (t) { var a = t.currentTarget.dataset.index; this.setData({
        nandu: a, year: this.data.years[a]
    }); }, bindTiliangChange: function (t) { var a = t.currentTarget.dataset.index; this.setData({
        tiliang: a, day: this.data.days[a]
    }); }, bindFangshiChange: function (t) { console.log("picker发送选择改变，携带值为", t.detail.value); var a = t.detail.value; this.setData({
        fangshi: a, ti: this.data.tis[a]
    }); }, change: function (t) { var a = t.currentTarget.dataset.value; this.setData({
        val: a, ti: this.data.tis[a - 1]
    }); }, onLoad: function () { var t = this; wx.setNavigationBarTitle({
        title: "行测小助手"
    }); var a = wx.getStorageSync("home_style") || "default"; this.setData({
        currentStyle: a, btnList: e(this.data.list), year: this.data.years[1], month: this.data.months[0], nandu: 1, tixing: 0
    }), "night" === a ? wx.setNavigationBarColor({
        frontColor: "#ffffff", backgroundColor: "#2d2d2d"
    }) : "minimal" === a && wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#ffffff"
    }), setTimeout((function () { t.setData({
        showAd: !0
    }); }), 300); }
}, "onClick", (function (t) { switch (t.detail.index) {
    case -1: break;
    case 0:
        wx.navigateToMiniProgram({
            appId: "wxde8ac0a21135c07d", path: "/index/pages/h5/h5?lch=cps:waimai:5:65c5f4b9271221c79eae104d969a48a3:20769jutuike123456:4:85459&weburl=https%3A%2F%2Fdpurl.cn%2FlHSe3UEz&f_userId=1&f_token=1"
        });
        break;
    case 1: wx.navigateToMiniProgram({
        appId: "wxece3a9a4c82f58c9", path: "pages/sharePid/web/index?scene=https://s.click.ele.me/8kSVKau"
    });
} })), a(t, "click", (function () { wx.navigateTo({
    url: "/pages/ziliao/xuanze/problem/index?gap=" + this.data.years[this.data.nandu] + "&type=" + this.data.months[this.data.tixing] + "&size=" + this.data.day + "&mode=" + this.data.ti
}); })), a(t, "clickHistory", (function () { wx.navigateTo({
    url: "/pages/ziliao/xuanze/history/index"
}); })), a(t, "onShareAppMessage", (function () { return {
    title: "快来使用行测小助手助你一臂之力"
}; })), a(t, "onShareTimeline", (function () { return {
    title: "快来使用行测小助手助你一臂之力"
}; })), a(t, "openElemeCoupon4", (function () { wx.navigateToMiniProgram({
    appId: "wxece3a9a4c82f58c9", path: "commercialize/pages/taoke-guide/index?scene=42a6efc9087d439a85e50a833f530a33"
}); })), a(t, "adLoad", (function () { console.log("Banner 广告加载成功"); })), a(t, "adError", (function (t) { console.error("Banner 广告加载失败", t); })), a(t, "adClose", (function () { console.log("Banner 广告关闭"); })), a(t, "adLoad", (function () { console.log("Banner 广告加载成功"); })), a(t, "adError", (function (t) { console.error("Banner 广告加载失败", t); })), a(t, "adClose", (function () { console.log("Banner 广告关闭"); })), a(t, "showTypeDrawer", (function () { this.setData({
    showDrawer: !0
}); })), a(t, "hideTypeDrawer", (function () { this.setData({
    showDrawer: !1
}); })), a(t, "selectType", (function (t) { var a = t.currentTarget.dataset.index; this.setData({
    tixing: a, month: this.data.months[a], showDrawer: !1
}); })), a(t, "showCustomInput", (function () { this.setData({
    showCustomInput: !0, inputError: !1
}); })), a(t, "hideCustomInput", (function () { this.setData({
    showCustomInput: !1, customAmount: "", inputError: !1
}); })), a(t, "preventBubble", (function () { })), a(t, "onCustomAmountInput", (function (t) { this.setData({
    customAmount: t.detail.value, inputError: !1
}); })), a(t, "confirmCustomAmount", (function () { var t = parseInt(this.data.customAmount); isNaN(t) || t < 3 || t > 100 ? this.setData({
    inputError: !0
}) : this.setData({
    tiliang: -1, day: t, showCustomInput: !1
}); })), t));
