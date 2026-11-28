"use strict";
var e = require("../../../@babel/runtime/helpers/objectSpread2"), t = require("../../../@babel/runtime/helpers/toConsumableArray");
Page({
    data: {
        left: 0, right: 20, bottom: 40, bgColor: "#5677fc", btnList: [], list: [{
                bgColor: "#fff", imgUrl: "/images/coupon/ele.png", imgHeight: 64, imgWidth: 64, text: "饿了么", fontSize: 34, color: "#fff"
            }], isReversedKeyboard: !1, isPenMode: !1, isiPhoneX: !1, showPenModeDialog: !1, typeList: [{
                id: "jichu", name: "基础数列", desc: "等差、等比、质数、合数", selected: !0, icon: "🔢"
            }, {
                id: "duoji", name: "多级数列", desc: "做差、做和、做商、三级数列", selected: !0, icon: "📊"
            }, {
                id: "mi", name: "幂次数列", desc: "平方、立方、递增次方", selected: !0, icon: "⚡"
            }, {
                id: "ditui", name: "递推数列", desc: "两项或三项递推", selected: !0, icon: "🔄"
            }, {
                id: "yinshu", name: "因数分解", desc: "两数列对应项相加或相乘", selected: !0, icon: "🔀"
            }, {
                id: "fenshu", name: "分数数列", desc: "分子分母分别形成规律", selected: !0, icon: "📐"
            }, {
                id: "jixie", name: "机械划分", desc: "数位和、余数、重组、平方和", selected: !0, icon: "⚙️"
            }, {
                id: "duochong", name: "多重数列", desc: "交叉数列、分组数列", selected: !0, icon: "🔁"
            }, {
                id: "tuxing", name: "图形数列", desc: "圆形、方形、三角形规律", selected: !0, icon: "🔷"
            }, {
                id: "zhouqi", name: "周期数列", desc: "数字按周期重复出现", selected: !0, icon: "🔁"
            }], selectedCount: 10
    }, onLoad: function (e) { var i = this; this.setData({
        btnList: t(this.data.list)
    }), wx.getSystemInfo({
        success: function (e) { i.setData({
            isiPhoneX: -1 != e.model.search("iPhone X")
        }); }
    }); try {
        var n = wx.getStorageSync("isReversedKeyboard"), o = wx.getStorageSync("isPenMode");
        "" !== n && this.setData({
            isReversedKeyboard: n
        }), "" !== o && this.setData({
            isPenMode: o
        });
    }
    catch (e) {
        console.error("读取设置失败:", e);
    } }, switchKeyboardLayout: function (e) { var t = e.detail.value; this.setData({
        isReversedKeyboard: t
    }); try {
        wx.setStorageSync("isReversedKeyboard", t);
    }
    catch (e) {
        console.error("保存键盘布局设置失败:", e);
    } }, togglePenMode: function (e) { var t = e.detail.value; this.setData({
        isPenMode: t
    }); try {
        wx.setStorageSync("isPenMode", t);
    }
    catch (e) {
        console.error("保存触控笔模式设置失败:", e);
    } }, toggleType: function (t) { var i = t.currentTarget.dataset.id, n = this.data.typeList.map((function (t) { return t.id === i ? e(e({}, t), {}, {
        selected: !t.selected
    }) : t; })), o = n.filter((function (e) { return e.selected; })).length; this.setData({
        typeList: n, selectedCount: o
    }); }, selectAllTypes: function () { var t = this.data.typeList.map((function (t) { return e(e({}, t), {}, {
        selected: !0
    }); })); this.setData({
        typeList: t, selectedCount: t.length
    }); }, deselectAllTypes: function () { var t = this.data.typeList.map((function (t) { return e(e({}, t), {}, {
        selected: !1
    }); })); this.setData({
        typeList: t, selectedCount: 0
    }); }, startAllTypes: function () { var e = this.data.typeList.filter((function (e) { return e.selected; })).map((function (e) { return e.id; })); 0 !== e.length ? wx.navigateTo({
        url: "/package-shutui/pages/shutui/unified/unified?types=" + e.join(",")
    }) : wx.showToast({
        title: "请至少选择一种题型", icon: "none"
    }); }, onClick: function (e) { switch (e.detail.index) {
        case -1: break;
        case 0: wx.navigateToMiniProgram({
            appId: "wxece3a9a4c82f58c9", path: "pages/sharePid/web/index?o2i_sharefrom=wxminiapp&scene=u.ele.me%2FTSBnH3ku"
        });
    } }, adLoad: function () { console.log("Banner 广告加载成功"); }, adError: function (e) { console.error("Banner 广告加载失败", e); }, adClose: function () { console.log("Banner 广告关闭"); }, onReady: function () { }, onShow: function () { }, onHide: function () { }, onUnload: function () { }, onPullDownRefresh: function () { }, onReachBottom: function () { }, onShareAppMessage: function () { }, opendidi: function () { wx.navigateToMiniProgram({
        appId: "wxaf35009675aa0b2a", path: "/pages/index/index?scene=mDg79Kq&source_id=20769jutuike123456"
    }); }, opengaode: function () { wx.navigateToMiniProgram({
        appId: "wxbc0cf9b963bd3550", path: "shareActivity/basic_activity/page/BasicActivityPop/BasicActivityPop?page_id=4k1Khw5X8wy&gd_from=outside_coupon_&pid=mm_1368340106_1991850209_111340650126&relationId=2813920363"
    }); }, showPenModeInfo: function () { this.setData({
        showPenModeDialog: !0
    }); }, hidePenModeInfo: function () { this.setData({
        showPenModeDialog: !1
    }); }
});
