"use strict";
getApp();
Page({
    data: {
        showModal: !1, showModalWB: !1
    }, onLoad: function (e) { }, onReady: function () { }, onShow: function () { "function" == typeof this.getTabBar && this.getTabBar() && this.getTabBar().setData({
        selected: 1
    }); }, submit: function () { this.setData({
        showModal: !0, showModalWB: !1
    }); }, submitWB: function () { this.setData({
        showModalWB: !0, showModal: !1
    }); }, preventTouchMove: function () { }, go: function () { this.setData({
        showModal: !1, showModalWB: !1
    }); }, openElemeCoupon1: function () { wx.navigateToMiniProgram({
        appId: "wxece3a9a4c82f58c9", path: "ele-recommend-price/pages/guest-fire/index?inviterId=c92e788&actId=1"
    }); }, openElemeCoupon2: function () { wx.navigateToMiniProgram({
        appId: "wxece3a9a4c82f58c9", path: "pages/sharePid/web/index?scene=https://s.click.ele.me/ImmVKau"
    }); }, openElemeCoupon3: function () { wx.navigateToMiniProgram({
        appId: "wxece3a9a4c82f58c9", path: "pages/sharePid/web/index?scene=https://s.click.ele.me/8kSVKau"
    }); }, openElemeCoupon4: function () { wx.navigateToMiniProgram({
        appId: "wxece3a9a4c82f58c9", path: "commercialize/pages/taoke-guide/index?scene=42a6efc9087d439a85e50a833f530a33"
    }); }, openMeituanCoupon1: function () { wx.navigateToMiniProgram({
        appId: "wxde8ac0a21135c07d", path: "/index/pages/h5/h5?lch=cps:waimai:5:65c5f4b9271221c79eae104d969a48a3:20769jutuike123456:33:85459&weburl=https%3A%2F%2Fdpurl.cn%2FrvW9nC2z&f_userId=1&f_token=1"
    }); }, openMeituanCoupon2: function () { wx.navigateToMiniProgram({
        appId: "wxde8ac0a21135c07d", path: "/index/pages/h5/h5?lch=cps:waimai:5:65c5f4b9271221c79eae104d969a48a3:20769jutuike123456:31:85459&weburl=https%3A%2F%2Fdpurl.cn%2FQVK52Ipz&f_userId=1&f_token=1"
    }); }, openMeituanCoupon3: function () { wx.navigateToMiniProgram({
        appId: "wxde8ac0a21135c07d", path: "/index/pages/h5/h5?lch=cps:waimai:5:65c5f4b9271221c79eae104d969a48a3:20769jutuike123456:4:85459&weburl=https%3A%2F%2Fdpurl.cn%2FlHSe3UEz&f_userId=1&f_token=1"
    }); }, openMeituanCoupon4: function () { wx.navigateToMiniProgram({
        appId: "wxde8ac0a21135c07d", path: "/index/pages/h5/h5?lch=mhqIykekFEV63u81zLSTaQViQ&noshare=1&f_userId=0&f_openId=0&f_token=0&weburl=https%3A%2F%2Fdpurl.cn%2F6rUz2NBz"
    }); }, opendidi: function () { wx.navigateToMiniProgram({
        appId: "wxaf35009675aa0b2a", path: "/pages/index/index?scene=mDg79Kq&source_id=20769jutuike123456"
    }); }, opengaode: function () { wx.navigateToMiniProgram({
        appId: "wxbc0cf9b963bd3550", path: "shareActivity/basic_activity/page/BasicActivityPop/BasicActivityPop?page_id=4k1Khw5X8wy&gd_from=outside_coupon_&pid=mm_1368340106_1991850209_111340650126&relationId=2813920363"
    }); }, openTongcheng: function () { wx.navigateToMiniProgram({
        appId: "wx0d619ddf7b26e48d", path: "/pages/webView/webView?src=https%3A%2F%2Fwx.17u.cn%2Fycoperation%2FslCoupons%3Fmark%3Dt617373001"
    }); }, openhuaxiaozhu: function () { wx.navigateToMiniProgram({
        appId: "wxd98a20e429ce834b", path: "/pages/chitu/index?scene=nRGDkak&source_id=20769jutuike123456"
    }); }, openMtts: function () { wx.navigateToMiniProgram({
        appId: "wxde8ac0a21135c07d", path: "/index/pages/h5/h5?lch=mhqIykekFEV63u81zLSTaQViQ&noshare=1&f_userId=0&f_openId=0&f_token=0&weburl=https%3A%2F%2Fdpurl.cn%2FLg4Nkv3z"
    }); }, openKdy: function () { wx.navigateToMiniProgram({
        appId: "wx89752980e795bfde", path: "/pages/movie/cinemas?pub_id=20769&sid=123456&source=jutuike"
    }); }, openKbts: function () { wx.navigateToMiniProgram({
        appId: "wx7d26a9e29d2a69c7", path: "ad-bdlm/pages/guide/index?scene=81dc4c102c4140e2a1040b9ca655f939"
    }); }, onButtonTap: function (e) { switch (e.currentTarget.id) {
        case "btnHelp":
            this.setData({
                showTips: !1
            });
            break;
        case "lianxi":
            wx.switchTab({
                url: "/pages/home/home"
            });
            break;
        case "bili":
            wx.navigateToMiniProgram({
                appId: "wx7564fd5313d24844", path: "/pages/video/video?__preload_=16461586395821&__key_=16461586395822&avid=594218404"
            });
            break;
        case "weibo": wx.navigateToMiniProgram({
            appId: "wx9074de28009e1111", path: "/pages/profile/profile?nickname=网友红领巾&objectUid=1187051904"
        });
    } }, onHide: function () { }, onUnload: function () { }, onPullDownRefresh: function () { }, onReachBottom: function () { }, onShareAppMessage: function () { }
});
