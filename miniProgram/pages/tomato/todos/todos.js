"use strict";
var t = require("../../../@babel/runtime/helpers/objectSpread2");
Page({
    data: {
        input: "", todos: [], leftCount: 0, allCompleted: !1, logs: [], toastHidden: !0
    }, onShow: function () { wx.setNavigationBarTitle({
        title: "待办清单"
    }); }, save: function () { wx.setStorageSync("todo_list", this.data.todos); var t = this.data.logs || []; t.length > 100 && (t = t.slice(-100), console.log("待办日志已清理，保留最近100条")), wx.setStorageSync("todo_logs", t), this.setData({
        logs: t
    }); }, load: function () { var t = wx.getStorageSync("todo_list"); if (t) {
        var a = t.filter((function (t) { return !t.completed; })).length;
        this.setData({
            todos: t, leftCount: a
        });
    } var e = wx.getStorageSync("todo_logs"); e && this.setData({
        logs: e
    }); }, onLoad: function () { this.load(); }, inputChangeHandle: function (t) { this.setData({
        input: t.detail.value
    }); }, addTodoHandle: function (t) { if (this.data.input && this.data.input.trim()) {
        var a = this.data.todos;
        a.push({
            name: this.data.input, completed: !1
        });
        var e = this.data.logs;
        e.push({
            timestamp: new Date, action: "Add", name: this.data.input
        }), this.setData({
            input: "", todos: a, leftCount: this.data.leftCount + 1, logs: e
        }), this.save();
    } }, toggleTodoHandle: function (t) { var a = t.currentTarget.dataset.index, e = this.data.todos.slice(), o = e[a], s = !o.completed; o.completed = s; var i = this.data.logs.slice(); i.push({
        timestamp: new Date, action: s ? "Finish" : "Restart", name: o.name
    }); var n = this.data.leftCount + (s ? -1 : 1); this.setData({
        todos: e, leftCount: n, logs: i
    }), this.save(); }, removeTodoHandle: function (t) { var a = t.currentTarget.dataset.index, e = this.data.todos, o = e.splice(a, 1)[0], s = this.data.logs; s.push({
        timestamp: new Date, action: "Remove", name: o.name
    }), this.setData({
        todos: e, leftCount: this.data.leftCount - (o.completed ? 0 : 1), logs: s
    }), this.save(); }, toggleAllHandle: function () { var a = this, e = this.data.todos.map((function (e) { return t(t({}, e), {}, {
        completed: !a.data.allCompleted
    }); })), o = this.data.logs.concat({
        timestamp: new Date, action: this.data.allCompleted ? "Restart" : "Finish", name: "All Todos"
    }); this.setData({
        todos: e, allCompleted: !this.data.allCompleted, leftCount: this.data.allCompleted ? 0 : e.filter((function (t) { return !t.completed; })).length, logs: o
    }, (function () { a.save(), wx.vibrateShort({
        success: function () { }, fail: function () { }
    }); })); }, clearCompletedHandle: function (t) { for (var a = this.data.todos, e = [], o = 0; o < a.length; o++)
        a[o].completed || e.push(a[o]); var s = this.data.logs; s.push({
        timestamp: new Date, action: "Clear", name: "Completed todo"
    }), this.setData({
        todos: e, logs: s
    }), this.save(), this.setData({
        toastHidden: !1
    }), wx.vibrateShort(); }, hideToast: function () { this.setData({
        toastHidden: !0
    }); }, onShareAppMessage: function (t) { if ("button" === t.from)
        return console.log(t.target), {
            title: "管理时间，保持专注！让自律成为习惯！", path: "/pages/index/index", imageUrl: "/image/share.jpg"
        }; }, onShareTimeline: function (t) { return {
        title: "管理时间，保持专注，让自律成为习惯！", query: {}, imageUrl: "/image/about.png"
    }; }
});
