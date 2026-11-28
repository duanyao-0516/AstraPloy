"use strict";
var e, t = require("../../@babel/runtime/helpers/regeneratorRuntime"), r = require("../../@babel/runtime/helpers/asyncToGenerator"), i = require("../../@babel/runtime/helpers/objectSpread2"), a = require("../../@babel/runtime/helpers/typeof");
Page({
    data: {
        histories: [], tixingOptions: ["全部", "两位数加减", "凑整百练习", "三位数加法", "三位数减法", "三位数加减", "混合加减", "多数相加", "两位数乘一位数", "三位数乘一位数", "两位数乘11", "两位数乘15", "两位数乘两位数", "常见平方数", "三位数除以一位数", "三位数除以两位数", "乘法估算", "五位数除以三位数", "三位数除以四位数"], selectedTixing: "全部", filteredHistories: [], pagedHistories: [], correctRate: 0, showDetailModal: !1, currentDetail: null, isLoading: !0, currentStyle: "default", pageSizeOptions: [10, 20, 50], pageSize: 10, currentPage: 1, totalPages: 1, totalFilteredCount: 0, pageStart: 0, pageEnd: 0, pageOptions: [], shareParams: null, use2dCanvas: !0, isHarmonyOS: !1
    }, onLoad: function () { var e = this, t = wx.getSystemInfoSync(), r = (t.SDKVersion || "1.0.0").split("."), i = parseInt(r[0]) || 0, a = parseInt(r[1]) || 0, n = i > 2 || 2 === i && a >= 9, o = t.system && t.system.toLowerCase().includes("harmonyos"), s = wx.getStorageSync("home_style") || "default"; this.setData({
        currentStyle: s, use2dCanvas: n, isHarmonyOS: o
    }); try {
        "night" === s ? wx.setNavigationBarColor({
            frontColor: "#ffffff", backgroundColor: "#2d2d2d"
        }) : "minimal" === s ? wx.setNavigationBarColor({
            frontColor: "#000000", backgroundColor: "#ffffff"
        }) : wx.setNavigationBarColor({
            frontColor: "#000000", backgroundColor: "#e9f7eb"
        });
    }
    catch (e) {
        console.warn("设置导航栏颜色失败:", e);
    } this.setData({
        isLoading: !0
    }), wx.getStorage({
        key: "quiz_histories", success: function (t) { e._processHistoriesFromStorage(t && t.data); }, fail: function () { e.setData({
            histories: [], filteredHistories: [], pagedHistories: [], correctRate: 0, isLoading: !1, currentPage: 1, totalPages: 1, totalFilteredCount: 0, pageStart: 0, pageEnd: 0, pageOptions: []
        }); }
    }); }, _processHistoriesFromStorage: function (e) { var t = this, r = []; try {
        r = "string" == typeof e ? JSON.parse(e || "[]") : Array.isArray(e) ? e : [];
    }
    catch (e) {
        console.warn("解析历史记录失败，将视为无数据:", e), r = [];
    } var n = []; r.forEach((function (e, t) { try {
        if (!e || "object" !== a(e))
            return;
        var r = (Array.isArray(e.questions) ? e.questions : []).filter((function (e) { return e && "object" === a(e); })), o = "number" == typeof e.tishu ? e.tishu : r.length || 0, s = "number" == typeof e.duishu ? e.duishu : r.filter((function (e) { return !!e.isCorrect; })).length || 0, c = r[0], u = "number" == typeof e.tihao ? e.tihao : c && "number" == typeof c.tihao ? c.tihao : 1, l = e.tixing || (c && c.tixing ? c.tixing : "未知题型"), h = e.evaluation || "", d = e.date || "", f = e.timeTaken || "", g = void 0 !== e.errorRange ? e.errorRange : null, p = e.mode || "", x = e._hid || e.id || "".concat(d, "_").concat(u, "_").concat(l, "_").concat(t);
        n.push(i(i({}, e), {}, {
            _hid: x, questions: r, tishu: Number.isFinite(o) ? o : r.length || 0, duishu: Number.isFinite(s) ? s : r.filter((function (e) { return !!e.isCorrect; })).length || 0, tihao: u, tixing: l, evaluation: h, date: d, timeTaken: f, errorRange: g, mode: p, isExpanded: !1
        }));
    }
    catch (t) {
        console.warn("历史数据异常，已跳过:", t, e);
    } })); var o = function (e) { if (!Array.isArray(e) || 0 === e.length)
        return e; var t = e.length, r = 0; if (e.forEach((function (e) { r += e.tishu || 0; })), r <= 1500 && e.length <= 1500)
        return console.log("历史记录无需优化，总题数:", r, "，记录数:", e.length), e; for (var i = 0, a = e.length, n = e.length - 1; n >= 0; n--)
        if ((i += e[n].tishu || 0) > 1500) {
            a = n + 1;
            break;
        } i <= 1500 && e.length > 1500 && (a = e.length - 1500); for (var o = 0, s = 0; s < a; s++)
        e[s].questions && (e[s] = {
            date: e[s].date, accuracy: e[s].accuracy, tishu: e[s].tishu, duishu: e[s].duishu, timeTaken: e[s].timeTaken, tixing: e[s].tixing, evaluation: e[s].evaluation, tihao: e[s].tihao, errorRange: e[s].errorRange, mode: e[s].mode || "", _hid: e[s]._hid, isExpanded: e[s].isExpanded
        }, o++); return e.length > 1500 && (e = e.slice(-1500)), console.log("历史记录已优化，总题数:", r, "→", Math.min(r, 1500), "，完整记录:", e.length - o, "，基本记录:", o, "，删除了", t - e.length, "条记录"), e; }(n); if (o.length !== n.length || JSON.stringify(o) !== JSON.stringify(n))
        try {
            wx.setStorage({
                key: "quiz_histories", data: JSON.stringify(o)
            }), console.log("优化后的历史记录已保存");
        }
        catch (e) {
            console.error("保存优化后的历史记录失败:", e);
        } var s = o.slice().reverse(); this.setData({
        histories: o, filteredHistories: s, isLoading: !1, currentPage: 1
    }, (function () { t.updateCorrectRate(), t.updatePagination(); })); }, updateCorrectRate: function () { var e = (this.data.filteredHistories || []).reduce((function (e, t) { return e + (Number(t.tishu) || 0); }), 0), t = (this.data.filteredHistories || []).reduce((function (e, t) { return e + (Number(t.duishu) || 0); }), 0); if (0 === e)
        this.setData({
            correctRate: 0
        });
    else {
        var r = (t / e * 100).toFixed(2);
        this.setData({
            correctRate: r
        });
    } }, updatePagination: function () { var e = (this.data.filteredHistories || []).length, t = Number(this.data.pageSize) || 10, r = e > 0 ? Math.ceil(e / t) : 1, i = Number(this.data.currentPage) || 1; i < 1 && (i = 1), i > r && (i = r); var a = (i - 1) * t, n = Math.min(a + t, e), o = (this.data.filteredHistories || []).slice(a, n), s = Array.from({
        length: r
    }, (function (e, t) { return "第".concat(t + 1, "页"); })), c = 0 === e ? 0 : a + 1, u = 0 === e ? 0 : n; this.setData({
        currentPage: i, totalPages: r, totalFilteredCount: e, pageOptions: s, pageStart: c, pageEnd: u, pagedHistories: o
    }); }, onPageSizeChange: function (e) { var t = this, r = Number(e.detail.value) || 0, a = this.data.pageSizeOptions[r] || 10, n = (this.data.filteredHistories || []).map((function (e) { return i(i({}, e), {}, {
        isExpanded: !1
    }); })); this.setData({
        filteredHistories: n, pageSize: a, currentPage: 1
    }, (function () { t.updatePagination(), wx.pageScrollTo({
        scrollTop: 0, duration: 150
    }); })); }, prevPage: function () { var e = this; if (!(this.data.currentPage <= 1)) {
        var t = (this.data.filteredHistories || []).map((function (e) { return i(i({}, e), {}, {
            isExpanded: !1
        }); }));
        this.setData({
            filteredHistories: t, currentPage: this.data.currentPage - 1
        }, (function () { e.updatePagination(), wx.pageScrollTo({
            scrollTop: 0, duration: 150
        }); }));
    } }, nextPage: function () { var e = this; if (!(this.data.currentPage >= this.data.totalPages)) {
        var t = (this.data.filteredHistories || []).map((function (e) { return i(i({}, e), {}, {
            isExpanded: !1
        }); }));
        this.setData({
            filteredHistories: t, currentPage: this.data.currentPage + 1
        }, (function () { e.updatePagination(), wx.pageScrollTo({
            scrollTop: 0, duration: 150
        }); }));
    } }, onPageJumpChange: function (e) { var t = this, r = (Number(e.detail.value) || 0) + 1, a = (this.data.filteredHistories || []).map((function (e) { return i(i({}, e), {}, {
        isExpanded: !1
    }); })); this.setData({
        filteredHistories: a, currentPage: r
    }, (function () { t.updatePagination(), wx.pageScrollTo({
        scrollTop: 0, duration: 150
    }); })); }, clearHistory: function () { var e = this; wx.showModal({
        title: "提示", content: "确定要清除所有记录吗？", success: function (t) { t.confirm && (wx.removeStorageSync("quiz_histories"), e.setData({
            histories: [], filteredHistories: [], pagedHistories: [], correctRate: 0, currentPage: 1, totalPages: 1, totalFilteredCount: 0, pageStart: 0, pageEnd: 0, pageOptions: []
        }), e.updateCorrectRate(), wx.showToast({
            title: "已清除", icon: "success", duration: 2e3
        })); }
    }); }, onTixingChange: function (e) { var t = this.data.tixingOptions[e.detail.value], r = this.data.histories, a = []; a = (a = "全部" === t ? r.slice() : r.filter((function (e) { return e.tixing === t; }))).slice().reverse().map((function (e) { return i(i({}, e), {}, {
        isExpanded: !1
    }); })), this.setData({
        selectedTixing: t, filteredHistories: a, currentPage: 1
    }), this.updateCorrectRate(), this.updatePagination(); }, toggleItem: function (e) { var t = this, r = Number(e.currentTarget.dataset.index) || 0, a = (this.data.currentPage - 1) * this.data.pageSize + r, n = this.data.filteredHistories || []; if (n[a]) {
        var o = n.map((function (e, t) { return t === a ? i(i({}, e), {}, {
            isExpanded: !e.isExpanded
        }) : e.isExpanded ? i(i({}, e), {}, {
            isExpanded: !1
        }) : e; }));
        this.setData({
            filteredHistories: o
        }, (function () { t.updatePagination(); }));
    } }, showDetail: function (e) { try {
        var t = Number(e.currentTarget.dataset.index) || 0, r = (this.data.currentPage - 1) * this.data.pageSize + t, n = (this.data.filteredHistories || [])[r];
        if (!n)
            return void wx.showToast({
                title: "记录不存在", icon: "none", duration: 2e3
            });
        if (!n.questions || 0 === n.questions.length)
            return void wx.showModal({
                title: "提示", content: "该记录已完成存储优化，题目详情已清理。\n\n如需查看详情，请练习后及时查看近期记录。", showCancel: !1, confirmText: "我知道了"
            });
        var o = (n.questions || []).filter((function (e) { return e && "object" === a(e); })), s = i(i({}, n), {}, {
            questions: o.map((function (e) { return i(i({}, e), {}, {
                userAnswer: e.userAnswer || "未作答", correctAnswer: Number.isInteger(Number(e.correctAnswer)) ? e.correctAnswer : 18 === n.tihao || "三位数除以四位数" === n.tixing && ("1-back" === n.mode || "2-back" === n.mode) ? Number(e.correctAnswer).toFixed(3) : Number(e.correctAnswer).toFixed(2)
            }); }))
        });
        this.setData({
            showDetailModal: !0, currentDetail: s
        });
    }
    catch (e) {
        console.error("打开详情失败:", e), wx.showToast({
            title: "打开详情失败", icon: "none"
        });
    } }, hideDetail: function () { this.setData({
        showDetailModal: !1, currentDetail: null
    }); }, preventBubble: function () { }, generateImage: (e = r(t().mark((function e(i) { var n, o, s, c, u, l, h, d, f, g, p, x, m, w, b, v, T, S; return t().wrap((function (e) { for (;;)
        switch (e.prev = e.next) {
            case 0:
                if (this.data.use2dCanvas) {
                    e.next = 3;
                    break;
                }
                return wx.showToast({
                    title: "当前微信版本不支持保存分享", icon: "none"
                }), e.abrupt("return");
            case 3:
                if (n = Number(i.currentTarget.dataset.index) || 0, o = (this.data.currentPage - 1) * this.data.pageSize + n, s = (this.data.filteredHistories || [])[o]) {
                    e.next = 9;
                    break;
                }
                return wx.showToast({
                    title: "记录不存在", icon: "none", duration: 2e3
                }), e.abrupt("return");
            case 9:
                if (s.questions && 0 !== s.questions.length) {
                    e.next = 12;
                    break;
                }
                return wx.showModal({
                    title: "提示", content: "该记录已完成存储优化，题目详情已清理，无法生成包含题目详情的图片。", showCancel: !1, confirmText: "我知道了"
                }), e.abrupt("return");
            case 12: return c = "", e.prev = 13, u = wx.createSelectorQuery(), e.next = 17, new Promise((function (e, t) { u.select("#shareCanvas").fields({
                node: !0, size: !0
            }).exec((function (r) { r && r[0] && r[0].node ? e(r[0].node) : t(new Error("未获取到canvas节点")); })); }));
            case 17:
                if (l = e.sent) {
                    e.next = 20;
                    break;
                }
                throw new Error("未获取到canvas节点");
            case 20:
                for (h = l.getContext("2d"), d = wx.getSystemInfoSync().pixelRatio, l.width = 750 * d, f = (s.questions || []).filter((function (e) { return e && "object" === a(e); })), g = 200 + 35 * f.length, l.height = g * d, h.scale(d, d), h.fillStyle = "#ffffff", h.fillRect(0, 0, 750, g), h.fillStyle = "#333333", h.font = "bold 24px sans-serif", h.textAlign = "center", h.fillText("答题记录分享", 375, 40), h.font = "20px sans-serif", p = s.mode ? "(" + s.mode + ")" : "", h.fillText(p, 375, 65), h.font = "22px sans-serif", h.textAlign = "left", h.fillText("题型：".concat(s.tixing), 40, 90), h.fillText("答对：".concat(s.duishu, "/").concat(s.tishu), 40, 120), h.fillText("评价：".concat(s.evaluation), 40, 150), h.fillText("日期：".concat(s.date), 300, 90), h.fillText("用时：".concat(s.timeTaken, "秒"), 300, 120), h.fillText("正确率：".concat((s.duishu / s.tishu * 100).toFixed(1), "%"), 300, 150), h.strokeStyle = "#CCCCCC", h.lineWidth = 1, h.beginPath(), h.moveTo(40, 170), h.lineTo(710, 170), h.stroke(), x = 210, h.font = "bold 20px sans-serif", h.fillStyle = "#666666", h.fillText("题目", 40, x - 25), h.fillText("正确答案", 375, x - 25), h.fillText("你的答案", 550, x - 25), h.font = "20px sans-serif", f.forEach((function (e, t) { var r = e.isCorrect ? "#4CAF50" : "#f44336"; h.fillStyle = "#666666", h.font = "bold 20px sans-serif", h.fillText("(".concat(t + 1, ")"), 5, x), h.fillStyle = "#333333", h.font = "20px sans-serif", h.fillText("".concat(e.question, " = ?"), 45, x), h.fillStyle = "#333333"; var i = Number.isInteger(Number(e.correctAnswer)) ? e.correctAnswer : 18 === s.tihao || "三位数除以四位数" === s.tixing && ("1-back" === s.mode || "2-back" === s.mode) ? Number(e.correctAnswer).toFixed(3) : Number(e.correctAnswer).toFixed(2); h.fillText(i, 375, x), h.fillStyle = r, h.fillText(e.userAnswer || "未作答", 550, x), x += 35; })), h.save(), h.globalAlpha = .05, h.font = "bold 60px sans-serif", h.fillStyle = "#000000", h.textAlign = "center", m = -30 * Math.PI / 180, w = 0; w < l.width / d; w += 300)
                    for (b = 0; b < l.height / d; b += 200)
                        h.save(), h.translate(w, b), h.rotate(m), h.fillText("行测小助手", 0, 0), h.restore();
                return h.restore(), (v = l.createImage()).src = "/images/qrcode.jpg", e.next = 76, new Promise((function (e, t) { v.onload = e, v.onerror = t; }));
            case 76: return h.drawImage(v, 610, 20, 120, 120), e.next = 82, new Promise((function (e, t) { wx.canvasToTempFilePath({
                canvas: l, success: function (t) { return e(t.tempFilePath); }, fail: t
            }); }));
            case 82: return c = e.sent, T = this.data.isHarmonyOS, S = function () { var e = r(t().mark((function e() { return t().wrap((function (e) { for (;;)
                switch (e.prev = e.next) {
                    case 0: return e.prev = 0, e.next = 3, wx.getSetting();
                    case 3:
                        if (e.sent.authSetting["scope.writePhotosAlbum"]) {
                            e.next = 15;
                            break;
                        }
                        return e.prev = 5, e.next = 8, wx.authorize({
                            scope: "scope.writePhotosAlbum"
                        });
                    case 8: return e.abrupt("return", !0);
                    case 11: return e.prev = 11, e.t0 = e.catch(5), wx.showModal({
                        title: "提示", content: "需要您授权保存到相册的权限", success: function (e) { e.confirm && wx.openSetting(); }
                    }), e.abrupt("return", !1);
                    case 15: return e.abrupt("return", !0);
                    case 18: return e.prev = 18, e.t1 = e.catch(0), console.error("获取权限失败:", e.t1), wx.showToast({
                        title: "获取权限失败", icon: "none"
                    }), e.abrupt("return", !1);
                    case 23:
                    case "end": return e.stop();
                } }), e, null, [[0, 18], [5, 11]]); }))); return function () { return e.apply(this, arguments); }; }(), e.next = 87, S();
            case 87:
                if (e.sent) {
                    e.next = 90;
                    break;
                }
                return e.abrupt("return");
            case 90:
                T ? wx.saveImageToPhotosAlbum({
                    filePath: c, success: function () { wx.showToast({
                        title: "已保存到相册", icon: "success"
                    }); }, fail: function (e) { console.error("保存失败:", e), wx.showToast({
                        title: "保存失败", icon: "none"
                    }); }
                }) : wx.showShareImageMenu({
                    path: c, success: function () { wx.showToast({
                        title: "操作成功", icon: "success"
                    }); }, fail: function (e) { console.error("分享失败:", e), wx.showToast({
                        title: "操作失败", icon: "none"
                    }); }
                }), e.next = 97;
                break;
            case 93: e.prev = 93, e.t0 = e.catch(13), console.error("生成图片失败:", e.t0), wx.showToast({
                title: "生成图片失败", icon: "none"
            });
            case 97:
            case "end": return e.stop();
        } }), e, this, [[13, 93]]); }))), function (t) { return e.apply(this, arguments); }), startPK: function (e) { var t = Number(e.currentTarget.dataset.index) || 0, r = (this.data.currentPage - 1) * this.data.pageSize + t, a = (this.data.filteredHistories || [])[r]; if (a)
        if ("1-back" !== a.mode && "2-back" !== a.mode)
            try {
                var n = function (e) { switch (e) {
                    case "三位数除以一位数": return .01;
                    case "三位数除以两位数":
                    case "三位数除以四位数":
                    case "五位数除以三位数": return .03;
                    case "乘法估算": return .05;
                    default: return null;
                } }(a.tixing), o = "pk_" + (new Date).getTime(), s = i(i({}, a), {}, {
                    errorRange: n
                }), c = {
                    pkId: o, tixing: a.tixing, tihao: a.tihao, errorRange: n, questions: a.questions.map((function (e) { return i(i({}, e), {}, {
                        tihao: a.tihao, errorRange: n
                    }); })), originalHistory: s
                }, u = wx.getStorageSync("pk_records") || [];
                u.length >= 100 && (u.splice(0, u.length - 99), console.log("PK记录已清理，保留最近100条")), u.push({
                    id: o, originalHistory: s, questions: c.questions, status: "waiting", challenger: null, createTime: (new Date).getTime()
                }), wx.setStorageSync("pk_records", u), this.setData({
                    shareParams: c
                }), console.log("PK数据已准备:", c);
            }
            catch (e) {
                console.error("处理PK数据时出错:", e), wx.showToast({
                    title: "启动PK失败", icon: "none"
                });
            }
        else
            wx.showModal({
                title: "提示", content: "暂不支持该模式的PK功能", showCancel: !1, confirmText: "我知道了"
            });
    else
        wx.showToast({
            title: "记录不存在", icon: "none"
        }); }, onShareAppMessage: function () { if (this.data.shareParams) {
        var e = encodeURIComponent(JSON.stringify(this.data.shareParams));
        return {
            title: "来挑战".concat(this.data.shareParams.tixing, "题目！"), path: "/pages/calc/calc?pkData=".concat(e), success: function (e) { wx.showToast({
                title: "分享成功", icon: "success"
            }); }, fail: function (e) { wx.showToast({
                title: "分享失败", icon: "none"
            }); }
        };
    } return {
        title: "速算练习", path: "/pages/index/index"
    }; }, onShareTimeline: function () { if (this.data.shareParams) {
        var e = encodeURIComponent(JSON.stringify(this.data.shareParams));
        return {
            title: "来挑战".concat(this.data.shareParams.tixing, "题目！"), query: "pkData=".concat(e), success: function (e) { wx.showToast({
                title: "分享成功", icon: "success"
            }); }, fail: function (e) { wx.showToast({
                title: "分享失败", icon: "none"
            }); }
        };
    } return {
        title: "速算练习"
    }; }
});
