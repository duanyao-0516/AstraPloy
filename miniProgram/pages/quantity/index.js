"use strict";
Page({
    data: {}, onLoad: function (a) { }, navigateToTopic: function (a) { switch (a.currentTarget.dataset.type) {
        case "permutation":
            wx.navigateTo({
                url: "/pages/quantity/permutation/index"
            });
            break;
        case "journey":
            wx.navigateTo({
                url: "/pages/quantity/journey/index"
            });
            break;
        case "work":
            wx.navigateTo({
                url: "/pages/quantity/work/index"
            });
            break;
        case "inclusion":
            wx.navigateTo({
                url: "/pages/quantity/inclusion/index"
            });
            break;
        case "ratio":
            wx.navigateTo({
                url: "/pages/quantity/ratio/index"
            });
            break;
        default: wx.showToast({
            title: "功能开发中", icon: "none"
        });
    } }
});
