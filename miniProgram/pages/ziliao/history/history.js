"use strict";
var t, e = require("../../../@babel/runtime/helpers/regeneratorRuntime"), n = require("../../../@babel/runtime/helpers/asyncToGenerator"), a = require("../../../@babel/runtime/helpers/objectSpread2");
Page({
    data: {
        histories: [], tixingOptions: ["全部", "估算前期量", "估算增长量", "分化百计算", "百化分计算", "增量比大小", "基期比大小", "年均增长率", "分数计算（分子<分母）", "分数计算（分子>分母）", "分数比大小", "基期比重", "年平均量"], selectedTixing: "全部", filteredHistories: [], correctRate: 0, showDetailModal: !1, currentDetail: null, isLoading: !0, currentStyle: ""
    }, onLoad: function () { var t = this, e = wx.getStorageSync("home_style") || "default"; this.setData({
        currentStyle: e
    }), "night" === e ? wx.setNavigationBarColor({
        frontColor: "#ffffff", backgroundColor: "#2d2d2d"
    }) : "minimal" === e ? wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#ffffff"
    }) : wx.setNavigationBarColor({
        frontColor: "#000000", backgroundColor: "#e9f7eb"
    }); try {
        var n = wx.getStorageSync("ziliao_histories"), i = [];
        if ("string" == typeof n ? i = JSON.parse(n) : Array.isArray(n) && (i = n), 0 === i.length) {
            var r = wx.getStorageSync("ziliao_histories_old");
            r && Array.isArray(r) && (i = r.map((function (t) { return {
                id: (new Date).getTime() + Math.random(), tixing: t.tixing || "未知类型", duishu: t.duishu || 0, tishu: t.tishu || 0, timeTaken: t.timeTaken || 0, questions: t.questions || [], date: t.date || (new Date).toLocaleString(), isExpanded: !1
            }; })), wx.setStorageSync("ziliao_histories", i), wx.removeStorageSync("ziliao_histories_old"));
        }
        var o = (i = (i = i.map((function (t) { return t ? a({
            questions: [], isExpanded: !1
        }, t) : null; })).filter(Boolean)).sort((function (t, e) { return new Date(e.date).getTime() - new Date(t.date).getTime(); }))).length, c = function (t) { if (!Array.isArray(t) || 0 === t.length)
            return t; var e = t.length, n = 0; if (t.forEach((function (t) { n += Number(t.tishu) || 0; })), n <= 1500 && t.length <= 1500)
            return console.log("资料分析历史记录无需优化，总题数:", n, "，记录数:", t.length), t; for (var a = 0, i = t.length, r = t.length - 1; r >= 0; r--)
            if ((a += Number(t[r].tishu) || 0) > 1500) {
                i = r + 1;
                break;
            } a <= 1500 && t.length > 1500 && (i = t.length - 1500); for (var o = 0, c = 0; c < i; c++)
            t[c].questions && (t[c] = {
                id: t[c].id, date: t[c].date, tixing: t[c].tixing, duishu: t[c].duishu, tishu: t[c].tishu, timeTaken: t[c].timeTaken, isExpanded: t[c].isExpanded
            }, o++); return t.length > 1500 && (t = t.slice(-1500)), console.log("资料分析历史记录已优化，总题数:", n, "→", Math.min(n, 1500), "，完整记录:", t.length - o, "，基本记录:", o, "，删除了", e - t.length, "条记录"), t; }(i);
        if (c.length !== o || JSON.stringify(c) !== JSON.stringify(i))
            try {
                wx.setStorageSync("ziliao_histories", c), console.log("优化后的资料分析历史记录已保存");
            }
            catch (t) {
                console.error("保存优化后的资料分析历史记录失败:", t);
            }
        this.setData({
            histories: c, filteredHistories: c, isLoading: !1
        }, (function () { t.updateCorrectRate(); }));
    }
    catch (t) {
        console.error("加载历史记录异常:", t), this.setData({
            histories: [], filteredHistories: [], correctRate: 0, isLoading: !1
        }), wx.showToast({
            title: "加载历史记录失败", icon: "none", duration: 2e3
        });
    } }, updateCorrectRate: function () { var t = this.data.filteredHistories.reduce((function (t, e) { return t + e.tishu; }), 0), e = this.data.filteredHistories.reduce((function (t, e) { return t + e.duishu; }), 0); if (0 === t)
        this.setData({
            correctRate: 0
        });
    else {
        var n = (e / t * 100).toFixed(2);
        this.setData({
            correctRate: n
        });
    } }, clearHistory: function () { var t = this; wx.showModal({
        title: "提示", content: "确定要清除所有记录吗？", success: function (e) { e.confirm && (wx.removeStorageSync("ziliao_histories"), t.setData({
            histories: [], filteredHistories: []
        }), t.updateCorrectRate(), wx.showToast({
            title: "已清除", icon: "success", duration: 2e3
        })); }
    }); }, onTixingChange: function (t) { var e = this.data.tixingOptions[t.detail.value], n = this.data.histories, a = []; a = (a = (a = "全部" === e ? n : n.filter((function (t) { return t.tixing === e; }))).sort((function (t, e) { return new Date(e.date).getTime() - new Date(t.date).getTime(); }))).map((function (t) { return t.isExpanded = !1, t; })), this.setData({
        selectedTixing: e, filteredHistories: a
    }), this.updateCorrectRate(); }, toggleItem: function (t) { var e = t.currentTarget.dataset.index, n = this.data.filteredHistories.map((function (t, n) { return t.isExpanded = n === e && !t.isExpanded, t; })); this.setData({
        filteredHistories: n
    }); }, showDetail: function (t) { var e = t.currentTarget.dataset.index, n = this.data.filteredHistories[e]; if (n.questions && 0 !== n.questions.length) {
        var i = a(a({}, n), {}, {
            questions: n.questions.map((function (t) { var e = "", a = t.c || t.userAnswer || "未作答", i = t.d || t.correctAnswer || ""; switch (n.tixing) {
                case "估算前期量":
                    e = "".concat(t.a, " ÷ ").concat(t.b, " = ?");
                    break;
                case "估算增长量":
                    if (e = "现期：".concat(t.a, "，增速：").concat(t.b, "%"), "未作答" === a)
                        ;
                    else if (i && !isNaN(Number(i)) && Number(i) < 0) {
                        a = "-" + String(a).replace(/^-+/, "").trim();
                    }
                    break;
                case "分化百计算":
                    e = "".concat(t.a, "/").concat(t.b, "=?%"), "未作答" === a || String(a).endsWith("%") || (a += "%"), i && !String(i).endsWith("%") && (i += "%");
                    break;
                case "百化分计算":
                    e = "".concat(t.b, "%=?"), "未作答" !== a && /^\d+$/.test(a) && (a = "1/".concat(a)), i && /^\d+$/.test(i) && (i = "1/".concat(i));
                    break;
                case "分数计算（分子<分母）":
                case "分数计算（分子>分母）":
                    e = "".concat(t.a, " ÷ ").concat(t.b, " = ?");
                    break;
                case "年均增长率":
                    e = "".concat(t.a, "至").concat(t.b, "的").concat(t.f, "年均增长率 = ?"), "未作答" === a || String(a).endsWith("%") || (a += "%"), i && !String(i).endsWith("%") && (i += "%");
                    break;
                case "年平均量":
                    e = "(".concat(t.a, "+").concat(t.b, "+").concat(t.c, "+").concat(t.d, "+").concat(t.e, ")÷5 = ?");
                    break;
                case "分数比大小":
                    e = "".concat(t.a, "/").concat(t.b, " 与 ").concat(t.a1, "/").concat(t.b1, " 比较");
                    break;
                case "基期比重":
                    e = "".concat(t.a, "/").concat(t.b, " × ").concat(t.r, "/").concat(t.s, " = ?");
                    break;
                case "增量比大小":
                    var r = "A现期：".concat(t.a, "，A增速：").concat(t.f, "%"), o = "B现期：".concat(t.a1, "，B增速：").concat(t.f1, "%");
                    e = "".concat(r, "\n").concat(o);
                    break;
                case "基期比大小":
                    e = "".concat(t.a, "/").concat(t.b, " 与 ").concat(t.a1, "/").concat(t.b1, " 比较");
                    break;
                default: e = t.question || "".concat(t.a, " = ?");
            } return "分数比大小" !== n.tixing && "增量比大小" !== n.tixing || (i = t.c1 || ""), {
                question: e, userAnswer: a, correctAnswer: i, isCorrect: 1 === t.p || "✓" === t.e || "√" === t.e
            }; }))
        });
        this.setData({
            showDetailModal: !0, currentDetail: i
        });
    }
    else
        wx.showToast({
            title: "该记录暂无详细题目信息", icon: "none", duration: 2e3
        }); }, hideDetail: function () { this.setData({
        showDetailModal: !1, currentDetail: null
    }); }, generateImage: (t = n(e().mark((function t(a) { var i, r, o, c, s, l, u, f, h, d, x, g, b, w, p; return e().wrap((function (t) { for (;;)
        switch (t.prev = t.next) {
            case 0:
                if (i = a.currentTarget.dataset.index, (r = this.data.filteredHistories[i]).questions && 0 !== r.questions.length) {
                    t.next = 5;
                    break;
                }
                return wx.showToast({
                    title: "该记录暂无详细题目信息", icon: "none", duration: 2e3
                }), t.abrupt("return");
            case 5: return o = "", t.prev = 6, c = wx.createSelectorQuery(), t.next = 10, new Promise((function (t) { c.select("#shareCanvas").fields({
                node: !0, size: !0
            }).exec((function (e) { return t(e[0].node); })); }));
            case 10:
                for (s = t.sent, l = s.getContext("2d"), u = wx.getSystemInfoSync().pixelRatio, s.width = 750 * u, f = 200 + 35 * r.questions.length, s.height = f * u, l.scale(u, u), l.fillStyle = "#ffffff", l.fillRect(0, 0, 750, f), l.fillStyle = "#333333", l.font = "bold 24px sans-serif", l.textAlign = "center", l.fillText("练习记录分享", 375, 40), l.font = "20px sans-serif", l.fillText("(".concat(r.tixing, ")"), 375, 65), l.font = "22px sans-serif", l.textAlign = "left", l.fillText("题型：".concat(r.tixing), 40, 90), l.fillText("答对：".concat(r.duishu, "/").concat(r.tishu), 40, 120), l.fillText("日期：".concat(r.date), 300, 90), l.fillText("用时：".concat(r.timeTaken, "秒"), 300, 120), l.fillText("正确率：".concat((r.duishu / r.tishu * 100).toFixed(1), "%"), 300, 150), l.strokeStyle = "#CCCCCC", l.lineWidth = 1, l.beginPath(), l.moveTo(40, 170), l.lineTo(710, 170), l.stroke(), h = 210, l.font = "bold 20px sans-serif", l.fillStyle = "#666666", l.fillText("题目", 40, h - 25), l.fillText("正确答案", 375, h - 25), l.fillText("你的答案", 550, h - 25), l.font = "20px sans-serif", r.questions.forEach((function (t, e) { var n = t.isCorrect ? "#4CAF50" : "#f44336", a = "", i = t.c || t.userAnswer || "未作答", o = t.d || t.correctAnswer || ""; switch (r.tixing) {
                    case "估算前期量":
                        a = "".concat(t.a, " ÷ ").concat(t.b, " = ?");
                        break;
                    case "估算增长量":
                        a = "现期：".concat(t.a, "，增速：").concat(t.b, "%");
                        break;
                    case "分化百计算":
                        a = "".concat(t.a, "/").concat(t.b, "=?%");
                        break;
                    case "百化分计算":
                        a = "".concat(t.b, "%=?");
                        break;
                    case "分数计算（分子<分母）":
                    case "分数计算（分子>分母）":
                        a = "".concat(t.a, " ÷ ").concat(t.b, " = ?");
                        break;
                    case "年均增长率":
                        a = "".concat(t.a, "至").concat(t.b, "的").concat(t.f, "年均增长率 = ?");
                        break;
                    case "年平均量":
                        a = "(".concat(t.a, "+").concat(t.b, "+").concat(t.c, "+").concat(t.d, "+").concat(t.e, ")÷5 = ?");
                        break;
                    case "分数比大小":
                        a = "".concat(t.a, "/").concat(t.b, " 与 ").concat(t.a1, "/").concat(t.b1, " 比较");
                        break;
                    case "基期比重":
                        a = "".concat(t.a, "/").concat(t.b, " × ").concat(t.r, "/").concat(t.s, " = ?");
                        break;
                    case "增量比大小":
                        var c = "A现期：".concat(t.a, "，A增速：").concat(t.f, "%"), s = "B现期：".concat(t.a1, "，B增速：").concat(t.f1, "%");
                        a = "".concat(c, "\n").concat(s);
                        break;
                    case "基期比大小":
                        a = "".concat(t.a, "/").concat(t.b, " 与 ").concat(t.a1, "/").concat(t.b1, " 比较");
                        break;
                    default: a = t.question || "".concat(t.a, " = ?");
                } "分数比大小" !== r.tixing && "增量比大小" !== r.tixing && "基期比大小" !== r.tixing || (o = t.c1 || ""), l.fillStyle = "#666666", l.font = "bold 20px sans-serif", l.fillText("(".concat(e + 1, ")"), 5, h), l.fillStyle = "#333333", l.font = "20px sans-serif", l.fillText(a, 45, h), l.fillStyle = "#333333", l.fillText(o, 375, h), l.fillStyle = n, l.fillText(i, 550, h), h += 35; })), l.save(), l.globalAlpha = .05, l.font = "bold 60px sans-serif", l.fillStyle = "#000000", l.textAlign = "center", d = -30 * Math.PI / 180, x = 0; x < s.width / u; x += 300)
                    for (g = 0; g < s.height / u; g += 200)
                        l.save(), l.translate(x, g), l.rotate(d), l.fillText("行测小助手", 0, 0), l.restore();
                return l.restore(), t.next = 62, new Promise((function (t, e) { wx.canvasToTempFilePath({
                    canvas: s, success: function (e) { return t(e.tempFilePath); }, fail: e
                }); }));
            case 62: return o = t.sent, b = wx.getSystemInfoSync(), w = b.system && b.system.toLowerCase().includes("harmonyos"), p = function () { var t = n(e().mark((function t() { return e().wrap((function (t) { for (;;)
                switch (t.prev = t.next) {
                    case 0: return t.prev = 0, t.next = 3, wx.getSetting();
                    case 3:
                        if (t.sent.authSetting["scope.writePhotosAlbum"]) {
                            t.next = 15;
                            break;
                        }
                        return t.prev = 5, t.next = 8, wx.authorize({
                            scope: "scope.writePhotosAlbum"
                        });
                    case 8: return t.abrupt("return", !0);
                    case 11: return t.prev = 11, t.t0 = t.catch(5), wx.showModal({
                        title: "提示", content: "需要您授权保存到相册的权限", success: function (t) { t.confirm && wx.openSetting(); }
                    }), t.abrupt("return", !1);
                    case 15: return t.abrupt("return", !0);
                    case 18: return t.prev = 18, t.t1 = t.catch(0), console.error("获取权限失败:", t.t1), wx.showToast({
                        title: "获取权限失败", icon: "none"
                    }), t.abrupt("return", !1);
                    case 23:
                    case "end": return t.stop();
                } }), t, null, [[0, 18], [5, 11]]); }))); return function () { return t.apply(this, arguments); }; }(), t.next = 68, p();
            case 68:
                if (t.sent) {
                    t.next = 71;
                    break;
                }
                return t.abrupt("return");
            case 71:
                w ? wx.saveImageToPhotosAlbum({
                    filePath: o, success: function () { wx.showToast({
                        title: "已保存到相册", icon: "success"
                    }); }, fail: function (t) { console.error("保存失败:", t), wx.showToast({
                        title: "保存失败", icon: "none"
                    }); }
                }) : wx.showShareImageMenu({
                    path: o, success: function () { wx.showToast({
                        title: "操作成功", icon: "success"
                    }); }, fail: function (t) { console.error("分享失败:", t), wx.showToast({
                        title: "操作失败", icon: "none"
                    }); }
                }), t.next = 78;
                break;
            case 74: t.prev = 74, t.t0 = t.catch(6), console.error("生成图片失败:", t.t0), wx.showToast({
                title: "生成图片失败", icon: "none"
            });
            case 78:
            case "end": return t.stop();
        } }), t, this, [[6, 74]]); }))), function (e) { return t.apply(this, arguments); })
});
