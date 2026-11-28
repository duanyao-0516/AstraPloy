"use strict";
require("../../@babel/runtime/helpers/Arrayincludes");
var t, e, a, o = require("../../@babel/runtime/helpers/defineProperty"), i = require("../../@babel/runtime/helpers/toConsumableArray"), n = require("../../@babel/runtime/helpers/slicedToArray"), s = [1, 2, 3, 4, 5, 6, 7, 8], r = getApp();
Page((o(t = {
    data: {
        showDialog: !1, array: [{
                title: "两位数加减", tihao: 1
            }, {
                title: "凑整百练习", tihao: 12
            }, {
                title: "三位数加法", tihao: 2
            }, {
                title: "三位数减法", tihao: 3
            }, {
                title: "三位数加减", tihao: 9
            }, {
                title: "多数相加", tihao: 8
            }, {
                title: "混合加减", tihao: 17
            }, {
                title: "两位数乘一位数", tihao: 4
            }, {
                title: "三位数乘一位数", tihao: 7
            }, {
                title: "两位数乘11", tihao: 13
            }, {
                title: "两位数乘15", tihao: 14
            }, {
                title: "两位数乘两位数", tihao: 5
            }, {
                title: "三位数除一位数", tihao: 6
            }, {
                title: "三位数除两位数", tihao: 11
            }, {
                title: "乘法估算", tihao: 15
            }, {
                title: "五位数除三位数", tihao: 16
            }, {
                title: "三位数除四位数", tihao: 18
            }], id: 0, modeMaskStatus: "none", practiceMode: "fast", normalCheck: "checked", hardCheck: "", total: "10", left: 0, right: 40, bottom: 40, nbackMode: "off", nbackModeIndex: 0, nbackModes: ["N-back关闭", "1-back", "2-back"], bgColor: "#5677fc", btnList: [], list: [{
                bgColor: "#fff", imgUrl: "/images/coupon/meituan.png", imgHeight: 64, imgWidth: 64, text: "美团红包", fontSize: 34, color: "#fff"
            }], customCheck: "", customTotal: "30", inputError: !1, tempMode: "", isReversedKeyboard: !1, isPenMode: !1, isKeyboardRandom: !1, keyboardMode: "normal", keyboardModeText: "正序", isLoading: !1, exportCount: 0, lastExportDate: "", lastExportTime: 0, showExportConfirm: !1, showPenModeDialog: !1, isNightMode: !1, currentStyle: "default", showCustomTypeModal: !1, isCustomType: !1, customTypeConfig: null, customTab: "standard", customType: {
            firstDigits: 2, operators: ["+"], secondType: "digits", secondDigits: 2, secondFixed: "", secondRangeMin: "", secondRangeMax: ""
        }, fixedNumberError: !1, rangeError: !1, customTypeHistory: [], powerType: {
            baseDigits: 2, baseMin: "", baseMax: "", powerModes: ["square"], rangeType: "range"
        }, powerTypeHistory: [], powerRangeError: !1
    }, getStorageAsync: function (t) { return new Promise((function (e) { wx.getStorage({
        key: t, success: function (t) { return e(t.data); }, fail: function () { return e(null); }
    }); })); }, onLoad: function (t) { var o = this; a = t.t; Promise.all([this.getStorageAsync("tihao"), this.getStorageAsync("tps"), this.getStorageAsync("keyboardMode"), this.getStorageAsync("isPenMode"), this.getStorageAsync("home_style"), this.getStorageAsync("isNightMode")]).then((function (t) { var c = n(t, 6), d = c[0], u = c[1], l = c[2], h = c[3], g = c[4], p = c[5]; s.length < 1 && (s = [1, 2, 3, 4, 5, 6, 7, 8]); var f = "", m = ""; if (2 == a)
        f = "请不要动笔", e = null;
    else if (1 == a) {
        var y = o.getDateStr(0);
        !d || "23" == y[0] && 59 == y[1] && 59 == y[2] ? (u && (s = u), e = Math.floor(Math.random() * s.length), s = o.removeByVal(s, e)) : (e = d, s = u || s);
        var w = o.makeDesInfo(e);
        f = w[0], m = w[1], wx.setStorage({
            key: "tihao", data: e
        }), wx.setStorage({
            key: "tps", data: s
        });
    } var T = l || "normal", x = g || "default", v = "night" === x || (p || !1); o.setData({
        total: 10, practiceMode: "fast", t: a, title: f, tihao: e, des: m, btnList: i(o.data.list), keyboardMode: T, keyboardModeText: {
            normal: "正序", reversed: "倒序", random: "乱序"
        }[T], isReversedKeyboard: "reversed" === T, isKeyboardRandom: "random" === T, isPenMode: h || !1, isNightMode: v, currentStyle: x
    }), r.globalData.gtotal = 10, r.globalData.gpracticeMode = "fast", o.setNavigationBarStyle(x, v), setTimeout((function () { o.initAd(); }), 300); })); }, onClick: function (t) { switch (t.detail.index) {
        case -1:
            util.toast("您点击了悬浮按钮");
            break;
        case 0: wx.navigateToMiniProgram({
            appId: "wxde8ac0a21135c07d", path: "/index/pages/h5/h5?weburl=https%3A%2F%2Fclick.meituan.com%2Ft%3Ft%3D1%26c%3D2%26p%3DVc4ge79zS-cJ"
        });
    } }, changeStyle: function (t) { var e = t.currentTarget.dataset.id, a = t.currentTarget.dataset.tihao; this.setData({
        id: e, tihao: a, isCustomType: !1, customTypeConfig: null
    }); }, radiotap: function () { this.setData({
        modeMaskStatus: "none"
    }); }, radioChange: function (t) { var e = "fast"; "1" === t.detail.value ? e = "normal" : "2" === t.detail.value && (e = "custom", this.setData({
        customTotal: "30", inputError: !1
    })), this.setData({
        tempMode: e
    }); }, confirmMode: function () { if ("custom" === this.data.tempMode) {
        var t = parseInt(this.data.customTotal);
        if (!(t >= 5 && t <= 100))
            return void this.setData({
                inputError: !0
            });
        this.setData({
            total: t, inputError: !1, modeMaskStatus: "none", practiceMode: this.data.tempMode
        }), r.globalData.gtotal = t, r.globalData.gpracticeMode = "custom";
    }
    else
        this.setData({
            modeMaskStatus: "none", practiceMode: this.data.tempMode
        }), this.changeNum(); }, changeNum: function () { "fast" == this.data.practiceMode ? (this.setData({
        total: 10
    }), r.globalData.gtotal = 10, r.globalData.gpracticeMode = "fast") : (this.setData({
        total: 15
    }), r.globalData.gtotal = 15, r.globalData.gpracticeMode = "normal"); }, btnmode: function () { var t = "", e = "", a = ""; switch (this.data.practiceMode) {
        case "fast":
            t = "checked";
            break;
        case "normal":
            e = "checked";
            break;
        case "custom": a = "checked";
    } this.setData({
        modeMaskStatus: "block", normalCheck: t, hardCheck: e, customCheck: a, tempMode: this.data.practiceMode
    }); }, startBtn: function () { var t = "off" !== this.data.nbackMode ? this.data.nbackMode : "normal"; if (this.data.isCustomType && this.data.powerTypeConfig) {
        var e = this.data.powerTypeConfig, a = this.generatePowerTypeCalcLabel(e), o = 2 === e.powerModes.length ? "mixed" : "square" === e.powerModes[0] ? "square" : "cube", i = "/pages/calc/calc?powerType=true&" + "baseDigits=".concat(e.baseDigits, "&") + "baseMin=".concat(e.baseMin || "", "&") + "baseMax=".concat(e.baseMax || "", "&") + "powerModes=".concat(JSON.stringify(e.powerModes), "&") + "rangeType=".concat(e.rangeType || "digits", "&") + "displayFormat=".concat(o, "&") + "tixing=".concat(a, "&") + "mode=".concat(t);
        wx.navigateTo({
            url: i
        });
    }
    else if (this.data.isCustomType && this.data.customTypeConfig) {
        var n = this.data.customTypeConfig, s = this.generateCustomTypeLabel(n), r = "/pages/calc/calc?" + "firstDigits=".concat(n.firstDigits, "&") + "operators=".concat(JSON.stringify(n.operators), "&") + "secondType=".concat(n.secondType, "&") + "tixing=".concat(s, "&") + "mode=".concat(t);
        "digits" === n.secondType ? r += "&secondDigits=".concat(n.secondDigits) : "fixed" === n.secondType ? r += "&secondFixed=".concat(n.secondFixed || "") : "range" === n.secondType && (r += "&secondRangeMin=".concat(n.secondRangeMin || "", "&secondRangeMax=").concat(n.secondRangeMax || "")), wx.navigateTo({
            url: r
        });
    }
    else if (this.data.id >= 0 && this.data.array[this.data.id]) {
        var c = this.data.array[this.data.id].tihao, d = this.data.array[this.data.id].title, u = "/pages/calc/calc?tihao=".concat(c, "&tixing=").concat(d, "&mode=").concat(t);
        wx.navigateTo({
            url: u
        });
    }
    else
        wx.showToast({
            title: "请先选择题型", icon: "none"
        }); }, removeByVal: function (t, e) { for (var a = 0; a < t.length; a++)
        if (t[a] == e) {
            t.splice(a, 1);
            break;
        } return t; }, getDateStr: function () { var t = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : 0, e = new Date; return e.setDate(e.getDate() + t), [e.getHours(), e.getMinutes(), e.getSeconds()]; }, openElemeCoupon1: function () { wx.navigateToMiniProgram({
        appId: "wxece3a9a4c82f58c9", path: "ele-recommend-price/pages/guest-fire/index?inviterId=c92e788&actId=1"
    }); }, navigateToHistory: function () { wx.navigateTo({
        url: "../calchistory/history"
    }); }, switchChange: function (t) { this.setData({
        nbackMode: t.detail.value
    }); }, showDialog: function () { this.setData({
        showDialog: !0
    }); }, hideDialog: function () { this.setData({
        showDialog: !1
    }); }, cycleKeyboardMode: function () { var t = ["normal", "reversed", "random"], e = t.indexOf(this.data.keyboardMode), a = t[(e + 1) % t.length]; this.setData({
        keyboardMode: a, keyboardModeText: {
            normal: "正序", reversed: "倒序", random: "乱序"
        }[a], isReversedKeyboard: "reversed" === a, isKeyboardRandom: "random" === a
    }), wx.setStorageSync("keyboardMode", a); }, adLoad: function () { console.log("Banner 广告加载成功"); }, adError: function (t) { console.error("Banner 广告加载失败", t); }, adClose: function () { console.log("Banner 广告关闭"); }, onReady: function () { }, onShow: function () { }, onHide: function () { }, onUnload: function () { this.videoAd && (this.videoAd.offLoad && this.videoAd.offLoad(), this.videoAd.offError && this.videoAd.offError(), this.videoAd.offClose && this.videoAd.offClose()); }, onPullDownRefresh: function () { }, onReachBottom: function () { }, onShareAppMessage: function () { }, inputCustomTotal: function (t) { var e = t.detail.value; e >= 5 && e <= 100 ? this.setData({
        customTotal: e, inputError: !1
    }) : this.setData({
        inputError: !0
    }); }, toggleKeyboard: function (t) { var e = t.detail.value; this.setData({
        isReversedKeyboard: e
    }), wx.setStorageSync("isReversedKeyboard", e); }, togglePenMode: function (t) { var e = t.detail.value; this.setData({
        isPenMode: e
    }), wx.setStorageSync("isPenMode", e); }, switchKeyboardLayout: function (t) { var e = t.detail.value; this.setData({
        isReversedKeyboard: e
    }), wx.setStorageSync("isReversedKeyboard", e); }, printQuestions: function () { var t = this; if (this.data.isCustomType)
        wx.showToast({
            title: "暂不支持导出自定义题型", icon: "none", duration: 2e3
        });
    else {
        var e = this.data.array[this.data.id] ? this.data.array[this.data.id].title : "未选择题型", a = this.data.total, o = "题型：".concat(e, "\n题量：").concat(a, "题");
        a > 75 && (o += "\n\n提示：最多支持导出75题，多出的题量无效"), wx.showModal({
            title: "确认导出题目吗？", content: o, success: function (e) { if (e.confirm) {
                if (!t.checkExportLimit())
                    return;
                if (!t.checkExportInterval())
                    return;
                wx.showLoading({
                    title: "正在导出..."
                }), wx.getSetting({
                    success: function (e) { e.authSetting["scope.writePhotosAlbum"] ? t.generateAndSaveImage((function () { t.updateExportCount(), t.updateExportTime(), wx.hideLoading(); })) : wx.authorize({
                        scope: "scope.writePhotosAlbum", success: function () { t.generateAndSaveImage((function () { t.updateExportCount(), t.updateExportTime(), wx.hideLoading(); })); }, fail: function () { wx.hideLoading(), wx.showModal({
                            title: "提示", content: "需要您授权保存图片权限", success: function (e) { e.confirm && wx.openSetting({
                                success: function (e) { e.authSetting["scope.writePhotosAlbum"] && t.generateAndSaveImage((function () { t.updateExportCount(), t.updateExportTime(); })); }
                            }); }
                        }); }
                    }); }, fail: function () { wx.hideLoading(), wx.showToast({
                        title: "获取权限失败", icon: "none"
                    }); }
                });
            } }
        });
    } }, generateAndSaveImage: function (t) { var e = this, a = Math.min(this.data.total || 10, 75); try {
        var o = wx.createCanvasContext("questionCanvas", this);
        if (!o)
            return wx.hideLoading(), void wx.showToast({
                title: "创建画布失败", icon: "none"
            });
        var i = Math.max(22, 30 - (a > 20 ? .2 * (a - 20) : 0));
        o.setFillStyle("#ffffff"), o.fillRect(0, 0, 794, 1123), o.save(), o.setFillStyle("rgba(200, 200, 200, 0.2)"), o.setFontSize(120), o.translate(397, 160 + 1123 / 3), o.rotate(-30 * Math.PI / 180), o.setTextAlign("center"), o.setTextBaseline("middle"), o.fillText("行测小助手", 0, 0), o.restore(), o.setFillStyle("#000000");
        for (var n = [], s = [], r = 0; r < a; r++) {
            var c = this.generateQuestion();
            n.push(c.text), s.push(c.answer);
        }
        o.setFontSize(22), o.setTextAlign("left"), o.fillText("行测小助手", 40, 62), o.setFontSize(18);
        var d = this.data.array[this.data.id].title;
        o.fillText("口算练习题 - ".concat(d), 40, 97), o.beginPath(), o.moveTo(40, 112), o.lineTo(754, 112), o.setLineWidth(1), o.setStrokeStyle("#333333"), o.stroke();
        var u = this.data.array[this.data.id].tihao, l = "", h = "";
        [2, 3, 4, 6, 13, 14].includes(u) ? l = "建议用时：".concat(3.8 * a, "秒（合格）/ ").concat(3 * a, "秒（良好）/ ").concat(2.4 * a, "秒（优秀）") : [17].includes(u) ? l = "建议用时：".concat(4.2 * a, "秒（合格）/ ").concat(3.4 * a, "秒（良好）/ ").concat(2.8 * a, "秒（优秀）") : [18].includes(u) ? (l = "建议用时：".concat(9 * a, "秒（合格）/ ").concat(7.5 * a, "秒（良好）/ ").concat(6 * a, "秒（优秀）"), h = "建议误差范围：±1%", 6 === u && (h = "建议误差范围：±1%")) : [1, 10, 12].includes(u) ? l = "建议用时：".concat(2.8 * a, "秒（合格）/ ").concat(2.2 * a, "秒（良好）/ ").concat(1.8 * a, "秒（优秀）") : [9].includes(u) ? l = "建议用时：".concat(3.4 * a, "秒（合格）/ ").concat(3.2 * a, "秒（良好）/ ").concat(2.6 * a, "秒（优秀）") : [15].includes(u) ? (l = "建议用时：".concat(4.8 * a, "秒（合格）/ ").concat(4 * a, "秒（良好）/ ").concat(3.2 * a, "秒（优秀）"), h = "建议误差范围：±5%") : [7].includes(u) ? l = "建议用时：".concat(6 * a, "秒（合格）/ ").concat(5 * a, "秒（良好）/ ").concat(4 * a, "秒（优秀）") : [5, 8, 11, 16].includes(u) && (l = "建议用时：".concat(9 * a, "秒（合格）/ ").concat(7.5 * a, "秒（良好）/ ").concat(6 * a, "秒（优秀）"), 11 !== u && 16 !== u || (h = "建议误差范围：±3%")), o.setFontSize(14), o.fillText(l, 40, 132), h && o.fillText(h, 40, 157);
        o.drawImage("/images/qrcode.jpg", 654, 40, 100, 100), o.beginPath(), o.moveTo(40, 160), o.lineTo(754, 160), o.setLineWidth(1), o.stroke(), o.setFontSize(14), o.setTextAlign("left");
        var g = 185, p = 0, f = g;
        n.forEach((function (t, e) { var a = 40 + 238 * p, n = e + 1; o.setFontSize(14), o.setFillStyle("#666666"), o.fillText("(".concat(n, ")"), a, g), o.setFillStyle("#000000"), o.fillText("".concat(t, " = "), a + 35, g), 2 === p ? (p = 0, g += i, f = Math.max(f, g)) : p++; }));
        var m = Math.min(f + 2 * i, 943);
        o.beginPath(), o.moveTo(40, m), o.lineTo(754, m), o.stroke(), o.setFontSize(18), o.setTextAlign("left"), o.fillText("参考答案：", 40, m + 25), o.setFontSize(14), g = m + 50, p = 0;
        var y = Math.max(20, i - 5);
        s.forEach((function (t, e) { var a = 40 + 119 * p; o.setFillStyle("#666666"), o.fillText("(".concat(e + 1, ")"), a, g), o.setFillStyle("#000000"), o.fillText("".concat(t), a + 30, g), 5 === p ? (p = 0, g += y) : p++; })), o.draw(!1, (function () { setTimeout((function () { wx.canvasToTempFilePath({
            canvasId: "questionCanvas", success: function (e) { wx.saveImageToPhotosAlbum({
                filePath: e.tempFilePath, success: function () { wx.hideLoading(), wx.showToast({
                    title: "保存成功，请在相册中查看", icon: "success"
                }), t && t(); }, fail: function (t) { wx.hideLoading(), -1 === t.errMsg.indexOf("cancel") && wx.showToast({
                    title: "保存失败", icon: "none"
                }), console.error("保存图片失败:", t); }
            }); }, fail: function (t) { wx.hideLoading(), wx.showToast({
                title: "生成失败", icon: "none"
            }), console.error("生成图片失败:", t); }
        }, e); }), 300); }));
    }
    catch (t) {
        wx.hideLoading(), console.error("Canvas 操作错误:", t), wx.showToast({
            title: "生成图片失败", icon: "none"
        });
    } }, generateQuestion: function () { var t, e, a, o, i = 0, n = 0; switch (this.data.array ? this.data.array[this.data.id || 0].tihao : 1) {
        case 1:
            a = (t = this.GetRandomNum(11, 99)) > (e = this.GetRandomNum(11, 99)) ? "-" : "+";
            break;
        case 2:
            t = this.GetRandomNum(101, 999), e = this.GetRandomNum(101, 999), a = "+";
            break;
        case 3:
            if ((t = this.GetRandomNum(101, 999)) < (e = this.GetRandomNum(101, 999))) {
                var s = t;
                t = e, e = s;
            }
            a = "-";
            break;
        case 4:
            t = this.GetRandomNum(11, 99), e = this.GetRandomNum(2, 9), a = "×";
            break;
        case 5:
            t = this.GetRandomNum(11, 99), e = this.GetRandomNum(11, 99), a = "×";
            break;
        case 6:
            t = this.GetRandomNum(101, 999), e = this.GetRandomNum(2, 9), a = "÷";
            break;
        case 7:
            t = this.GetRandomNum(100, 999), e = this.GetRandomNum(2, 9), a = "×";
            break;
        case 8:
            t = this.GetRandomNum(10, 99), e = this.GetRandomNum(10, 99), i = this.GetRandomNum(10, 99), n = this.GetRandomNum(10, 99), a = "+";
            break;
        case 9:
            a = (t = this.GetRandomNum(101, 999)) > (e = this.GetRandomNum(101, 999)) ? "-" : "+";
            break;
        case 10:
            e = t = this.GetRandomNum(11, 30), a = "×";
            break;
        case 11:
            t = this.GetRandomNum(101, 999), e = this.GetRandomNum(11, 99), a = "÷";
            break;
        case 12:
            t = 100, e = this.GetRandomNum(30, 89), a = "-";
            var r = this.GetRandomNum(1, 4), c = this.GetRandomNum(1, 8);
            1 != r && (t += 100 * c, e += 100 * c);
            break;
        case 13:
            t = this.GetRandomNum(11, 99), e = 11, a = "×";
            break;
        case 14:
            t = this.GetRandomNum(11, 99), e = 15, a = "×";
            break;
        case 15:
            t = this.GetRandomNum(11, 99), e = this.GetRandomNum(11, 99), a = "×";
            break;
        case 16:
            t = this.GetRandomNum(10001, 99999), e = this.GetRandomNum(101, 999), a = "÷";
            break;
        case 17:
            var d = [[10, 99], [100, 999], [1e3, 9999]], u = d[Math.floor(3 * Math.random())], l = d[Math.floor(3 * Math.random())], h = this.GetRandomNum(u[0], u[1]), g = this.GetRandomNum(l[0], l[1]);
            a = Math.random() > .5 ? "+" : "-", t = h, e = g;
            break;
        case 18:
            t = this.GetRandomNum(101, 999), e = this.GetRandomNum(1e3, 9999), a = "÷";
            break;
        default: t = this.GetRandomNum(11, 99), e = this.GetRandomNum(11, 99), a = "+";
    } if ("+" === a)
        o = t + e, i > 0 && (o += i + n);
    else if ("-" === a)
        o = t - e;
    else if ("×" === a)
        o = t * e;
    else if ("÷" === a) {
        var p = 18 === this.data.array[this.data.id].tihao ? 3 : 2;
        o = Number((t / e).toFixed(p));
    } return {
        text: i > 0 ? "".concat(t, " ").concat(a, " ").concat(e, " + ").concat(i, " + ").concat(n) : "".concat(t, " ").concat(a, " ").concat(e), answer: o
    }; }, GetRandomNum: function (t, e) { var a = e - t, o = Math.random(); return t + Math.round(o * a); }, checkExportLimit: function () { var t = this, e = (new Date).toLocaleDateString(), a = wx.getStorageSync("lastExportDate") || "", o = wx.getStorageSync("exportCount") || 0; return a !== e ? (wx.setStorageSync("lastExportDate", e), wx.setStorageSync("exportCount", 0), this.setData({
        exportCount: 0, lastExportDate: e
    }), !0) : !(o >= 5) || (wx.showModal({
        title: "今日导出次数已达上限", content: "观看广告可增加5次机会，是否观看？", confirmText: "观看广告", cancelText: "取消", success: function (e) { e.confirm && t.showRewardedAd(); }
    }), !1); }, updateExportCount: function () { var t = (new Date).toLocaleDateString(), e = (wx.getStorageSync("exportCount") || 0) + 1; wx.setStorageSync("exportCount", e), wx.setStorageSync("lastExportDate", t), this.setData({
        exportCount: e, lastExportDate: t
    }); }, checkExportInterval: function () { var t = Date.now(), e = this.data.lastExportTime; if (e && t - e < 5e3) {
        var a = Math.ceil((5e3 - (t - e)) / 1e3);
        return wx.showToast({
            title: "请等待".concat(a, "秒后再试"), icon: "none", duration: 2e3
        }), !1;
    } return !0; }, updateExportTime: function () { this.setData({
        lastExportTime: Date.now()
    }); }, unlockMoreExports: function () { var t = (new Date).toLocaleDateString(), e = wx.getStorageSync("exportCount") || 0, a = Math.max(0, e - 5); wx.setStorageSync("exportCount", a), wx.setStorageSync("lastExportDate", t), this.setData({
        exportCount: a, lastExportDate: t
    }), wx.showToast({
        title: "已解锁5次导出机会", icon: "success"
    }); }, showRewardedAd: function () { var t = this; this.videoAd ? this.videoAd.show().catch((function () { t.videoAd.load().then((function () { return t.videoAd.show(); })).catch((function (e) { console.error("激励视频广告显示失败", e), t.unlockMoreExports(); })); })) : this.unlockMoreExports(); }, sliderChange: function (t) { var e = t.detail.value; this.setData({
        customTotal: e.toString(), inputError: !1
    }); }, onCustomTotalInput: function (t) { var e = t.detail.value; if (e) {
        var a = parseInt(e);
        a < 5 ? a = 5 : a > 100 && (a = 100), this.setData({
            customTotal: a.toString(), inputError: !1
        });
    } }, nbackModeChange: function (t) { var e = t.detail.value, a = this.data.nbackModes[e], o = "N-back关闭" === a ? "off" : a.toLowerCase(); this.setData({
        nbackModeIndex: e, nbackMode: o
    }), wx.setStorage({
        key: "nbackMode", data: o
    }); }, initAd: function () { var t = this; wx.createRewardedVideoAd && (this.videoAd = wx.createRewardedVideoAd({
        adUnitId: "adunit-92b4454ee6db9444"
    }), this.videoAd.offLoad && this.videoAd.offLoad(), this.videoAd.offError && this.videoAd.offError(), this.videoAd.offClose && this.videoAd.offClose(), this.videoAd.onLoad((function () { console.log("激励广告加载成功"); })), this.videoAd.onError((function (t) { console.error("激励视频广告加载失败", t); })), this.videoAd.onClose((function (e) { e && e.isEnded ? t.unlockMoreExports() : wx.showToast({
        title: "需要完整观看广告才能解锁", icon: "none"
    }); }))); }, showPenModeInfo: function () { this.setData({
        showPenModeDialog: !0
    }); }, hidePenModeInfo: function () { this.setData({
        showPenModeDialog: !1
    }); }, toggleNightMode: function (t) { var e = t.detail.value; this.setData({
        isNightMode: e
    }), wx.setStorageSync("isNightMode", e), this.setNavigationBarStyle(this.data.currentStyle, e); }, setNavigationBarStyle: function (t, e) { "night" === t || e ? (wx.setNavigationBarColor({
        frontColor: "#ffffff", backgroundColor: "#000", animation: {
            duration: 200, timingFunc: "easeIn"
        }
    }), wx.setNavigationBarTitle({
        title: "行测小助手"
    })) : "minimal" === t ? (wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#ffffff", animation: {
            duration: 200, timingFunc: "easeIn"
        }
    }), wx.setNavigationBarTitle({
        title: ""
    })) : (wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#c7edcc", animation: {
            duration: 200, timingFunc: "easeIn"
        }
    }), wx.setNavigationBarTitle({
        title: "行测小助手"
    })); }
}, "onShow", (function () { var t = wx.getStorageSync("home_style") || "default", e = "night" === t || (wx.getStorageSync("isNightMode") || !1); t === this.data.currentStyle && e === this.data.isNightMode || (this.setData({
    currentStyle: t, isNightMode: e
}), this.setNavigationBarStyle(t, e)); })), o(t, "openCustomTypeModal", (function () { this.loadCustomTypeHistory(), this.loadPowerTypeHistory(), this.setData({
    showCustomTypeModal: !0, customTab: "standard", customType: {
        firstDigits: 2, operators: ["+"], secondType: "digits", secondDigits: 2, secondFixed: ""
    }, powerType: {
        baseDigits: 2, baseMin: "", baseMax: "", powerModes: ["square"], rangeType: "range"
    }, fixedNumberError: !1, powerRangeError: !1
}), console.log("打开弹窗，初始 customType:", this.data.customType); })), o(t, "switchCustomTab", (function (t) { var e = t.currentTarget.dataset.tab; this.setData({
    customTab: e
}); })), o(t, "selectPowerRangeType", (function (t) { var e = t.currentTarget.dataset.type; this.setData({
    "powerType.rangeType": e, powerRangeError: !1
}); })), o(t, "selectBaseDigits", (function (t) { var e = parseInt(t.currentTarget.dataset.digits); this.setData({
    "powerType.baseDigits": e
}); })), o(t, "onBaseMinInput", (function (t) { var e = t.detail.value; this.validatePowerRange(e, this.data.powerType.baseMax), this.setData({
    "powerType.baseMin": e
}); })), o(t, "onBaseMaxInput", (function (t) { var e = t.detail.value; this.validatePowerRange(this.data.powerType.baseMin, e), this.setData({
    "powerType.baseMax": e
}); })), o(t, "validatePowerRange", (function (t, e) { var a = parseInt(t), o = parseInt(e); t && e && a > o ? this.setData({
    powerRangeError: !0
}) : this.setData({
    powerRangeError: !1
}); })), o(t, "togglePowerMode", (function (t) { var e = t.currentTarget.dataset.mode, a = this.data.powerType.powerModes || []; Array.isArray(a) || (a = ["square"]); var o = a.slice(), i = o.indexOf(e); i > -1 ? o.length > 1 && o.splice(i, 1) : o.push(e), this.setData({
    "powerType.powerModes": o
}); })), o(t, "isPowerModeSelected", (function (t) { return (this.data.powerType.powerModes || []).indexOf(t) > -1; })), o(t, "generatePowerTypeLabel", (function (t) { var e = ""; if ("range" === t.rangeType && (t.baseMin || t.baseMax)) {
    var a = t.baseMin || "?", o = t.baseMax || "?";
    e = "".concat(a, "~").concat(o);
}
else
    e = t.baseDigits + "位数"; return e + (2 === t.powerModes.length ? "混合幂次" : "square" === t.powerModes[0] ? "平方" : "立方"); })), o(t, "generatePowerTypeCalcLabel", (function (t) { return 2 === t.powerModes.length ? "混合幂次" : "square" === t.powerModes[0] ? "平方" : "立方"; })), o(t, "generatePowerDisplayFormat", (function (t, e) { return "square" === e ? t + "²" : "cube" === e ? t + "³" : t; })), o(t, "confirmPowerType", (function () { var t = this.data.powerType; if (t.baseMin && t.baseMax && parseInt(t.baseMin) > parseInt(t.baseMax))
    return void wx.showToast({
        title: "最小值不能大于最大值", icon: "none"
    }); var e = this.generatePowerTypeLabel(t), a = this.generatePowerTypeCalcLabel(t); this.saveToPowerTypeHistory({
    config: t, label: e
}), this.setData({
    powerTypeConfig: t, isCustomType: !0, showCustomTypeModal: !1, id: -1
}), r.globalData.powerTypeConfig = t, r.globalData.powerTypeLabel = a, wx.showToast({
    title: "已设置幂运算", icon: "success"
}); })), o(t, "selectFromPowerHistory", (function (t) { var e = t.currentTarget.dataset.index, a = this.data.powerTypeHistory[e]; this.setData({
    powerType: a.config
}); })), o(t, "loadPowerTypeHistory", (function () { var t = this; wx.getStorage({
    key: "powerTypeHistory", success: function (e) { var a = e.data || []; t.setData({
        powerTypeHistory: a.slice(0, 8)
    }); }, fail: function () { t.setData({
        powerTypeHistory: []
    }); }
}); })), o(t, "saveToPowerTypeHistory", (function (t) { var e = this; wx.getStorage({
    key: "powerTypeHistory", success: function (a) { var o = a.data || [], i = o.findIndex((function (e) { return JSON.stringify(e.config) === JSON.stringify(t.config); })); i > -1 && o.splice(i, 1), o.unshift(t), o = o.slice(0, 8), e.setData({
        powerTypeHistory: o
    }), wx.setStorage({
        key: "powerTypeHistory", data: o
    }); }, fail: function () { var a = [t]; e.setData({
        powerTypeHistory: a
    }), wx.setStorage({
        key: "powerTypeHistory", data: a
    }); }
}); })), o(t, "closeCustomTypeModal", (function () { this.setData({
    showCustomTypeModal: !1
}); })), o(t, "selectFirstDigits", (function (t) { var e = parseInt(t.currentTarget.dataset.digits); this.setData({
    "customType.firstDigits": e
}), console.log("选择第一个数位数:", e); })), o(t, "isOperatorSelected", (function (t) { return (this.data.customType.operators || []).indexOf(t) > -1; })), o(t, "toggleOperator", (function (t) { var e = t.currentTarget.dataset.operator, a = this.data.customType.operators || []; Array.isArray(a) || (a = ["+"]); var o = a.slice(), i = o.indexOf(e); i > -1 ? o.splice(i, 1) : o.push(e), this.setData({
    "customType.operators": o
}), console.log("切换运算符:", e, "结果:", o); })), o(t, "selectSecondType", (function (t) { var e = t.currentTarget.dataset.type; this.setData({
    "customType.secondType": e, fixedNumberError: !1
}); })), o(t, "selectSecondDigits", (function (t) { var e = parseInt(t.currentTarget.dataset.digits); this.setData({
    "customType.secondDigits": e
}); })), o(t, "onSecondFixedInput", (function (t) { var e = t.detail.value, a = parseInt(e); e && (a < 1 || a > 999) ? this.setData({
    fixedNumberError: !0, "customType.secondFixed": e
}) : this.setData({
    fixedNumberError: !1, "customType.secondFixed": e
}); })), o(t, "onSecondRangeMinInput", (function (t) { var e = t.detail.value; this.setData({
    "customType.secondRangeMin": e
}), this.validateSecondRange(e, this.data.customType.secondRangeMax); })), o(t, "onSecondRangeMaxInput", (function (t) { var e = t.detail.value; this.setData({
    "customType.secondRangeMax": e
}), this.validateSecondRange(this.data.customType.secondRangeMin, e); })), o(t, "validateSecondRange", (function (t, e) { var a = parseInt(t), o = parseInt(e); t && !(t && a >= 10 && a <= 9999) || e && !(e && o >= 10 && o <= 9999) || t && e && !(t && e && a <= o) ? this.setData({
    rangeError: !0
}) : this.setData({
    rangeError: !1
}); })), o(t, "selectFromHistory", (function (t) { var e = t.currentTarget.dataset.index, a = this.data.customTypeHistory[e]; this.setData({
    customType: a.config
}); })), o(t, "confirmCustomType", (function () { var t = this.data.customType; if (0 !== t.operators.length) {
    if ("fixed" === t.secondType) {
        var e = parseInt(t.secondFixed);
        if (!t.secondFixed || e < 1 || e > 999)
            return this.setData({
                fixedNumberError: !0
            }), void wx.showToast({
                title: "请输入1-999之间的数字", icon: "none"
            });
    }
    if ("range" === t.secondType) {
        var a = parseInt(t.secondRangeMin), o = parseInt(t.secondRangeMax);
        if (!t.secondRangeMin || !t.secondRangeMax || a < 10 || a > 9999 || o < 10 || o > 9999 || a > o)
            return this.setData({
                rangeError: !0
            }), void wx.showToast({
                title: "请输入有效的2-4位数范围", icon: "none"
            });
    }
    var i = this.generateCustomTypeLabel(t);
    this.saveToCustomTypeHistory({
        config: t, label: i
    }), this.setData({
        customTypeConfig: t, isCustomType: !0, showCustomTypeModal: !1, id: -1
    }), wx.showToast({
        title: "已自定义题型", icon: "success"
    });
}
else
    wx.showToast({
        title: "请至少选择一个运算符", icon: "none"
    }); })), o(t, "confirmCustomSettings", (function () { "power" === this.data.customTab ? this.confirmPowerType() : this.confirmCustomType(); })), o(t, "generateCustomTypeLabel", (function (t) { var e = t.firstDigits + "位数", a = t.operators.join(""), o = ""; return "digits" === t.secondType ? o = t.secondDigits + "位数" : "fixed" === t.secondType ? o = t.secondFixed : "range" === t.secondType && (o = t.secondRangeMin + "~" + t.secondRangeMax), "".concat(e).concat(a).concat(o); })), o(t, "loadCustomTypeHistory", (function () { var t = this; wx.getStorage({
    key: "customTypeHistory", success: function (e) { var a = e.data || []; t.setData({
        customTypeHistory: a.slice(0, 8)
    }); }, fail: function () { t.setData({
        customTypeHistory: []
    }); }
}); })), o(t, "saveToCustomTypeHistory", (function (t) { var e = this; wx.getStorage({
    key: "customTypeHistory", success: function (a) { var o = a.data || [], i = o.findIndex((function (e) { return JSON.stringify(e.config) === JSON.stringify(t.config); })); i > -1 && o.splice(i, 1), o.unshift(t), o = o.slice(0, 8), e.setData({
        customTypeHistory: o
    }), wx.setStorage({
        key: "customTypeHistory", data: o
    }); }, fail: function () { var a = [t]; e.setData({
        customTypeHistory: a
    }), wx.setStorage({
        key: "customTypeHistory", data: a
    }); }
}); })), o(t, "preventBubble", (function () { })), o(t, "adLoad", (function () { console.log("Banner 广告加载成功"); })), o(t, "adError", (function (t) { console.error("Banner 广告加载失败", t); })), o(t, "adClose", (function () { console.log("Banner 广告关闭"); })), t));
