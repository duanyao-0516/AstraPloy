"use strict";
require("../@babel/runtime/helpers/Arrayincludes");
var e = require("../@babel/runtime/helpers/classCallCheck"), r = require("../@babel/runtime/helpers/createClass"), t = require("./loading.js").loadingManager, o = function () { function o() { e(this, o), this.errorCallbacks = new Map; } return r(o, [{
        key: "handle", value: function (e) { var r = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : "", t = !(arguments.length > 2 && void 0 !== arguments[2]) || arguments[2]; console.error("[Error".concat(r ? " - ".concat(r) : "", "]"), e); var o = this.parseError(e); return t && this.showUserFeedback(o), this.errorCallbacks.has(r) && this.errorCallbacks.get(r)(e, o), this.reportError(e, r), o; }
    }, {
        key: "parseError", value: function (e) { var r = "操作失败，请重试", t = "unknown", o = -1; return "string" == typeof e ? r = e : e.errMsg ? (r = this.getWechatErrorMessage(e.errMsg), t = "wechat") : e.message ? (r = e.message, t = "javascript") : e.statusCode && (r = this.getHttpErrorMessage(e.statusCode), t = "http", o = e.statusCode), {
            message: r, type: t, code: o, original: e
        }; }
    }, {
        key: "getWechatErrorMessage", value: function (e) { var r = {
            "fail timeout": "请求超时，请检查网络", "fail cancel": "操作已取消", "fail network": "网络错误，请检查网络连接", "fail not support": "当前设备不支持此功能", "fail auth deny": "权限被拒绝，请在设置中开启权限", "fail invalid data": "数据格式错误", "fail storage full": "存储空间不足", "fail system error": "系统错误，请重试"
        }; for (var t in r)
            if (e.includes(t))
                return r[t]; return "操作失败，请重试"; }
    }, {
        key: "getHttpErrorMessage", value: function (e) { return {
            400: "请求参数错误", 401: "未授权，请重新登录", 403: "禁止访问", 404: "请求的资源不存在", 408: "请求超时", 500: "服务器内部错误", 502: "网关错误", 503: "服务暂时不可用", 504: "网关超时"
        }[e] || "服务器错误 (".concat(e, ")"); }
    }, {
        key: "showUserFeedback", value: function (e) { t.hideForce(), wx.showToast({
            title: e.message, icon: "none", duration: 3e3
        }); }
    }, {
        key: "showModal", value: function () { var e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : "提示", r = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : "操作失败", o = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : null; t.hideForce(), wx.showModal({
            title: e, content: r, showCancel: !1, success: function () { o && o(); }
        }); }
    }, {
        key: "onError", value: function (e, r) { this.errorCallbacks.set(e, r); }
    }, {
        key: "offError", value: function (e) { this.errorCallbacks.delete(e); }
    }, {
        key: "reportError", value: function (e, r) { this.logError(e, r); }
    }, {
        key: "logError", value: function (e, r) { var t = {
            time: (new Date).toISOString(), context: r, message: e.message || e.errMsg || String(e), stack: e.stack || "no stack"
        }, o = wx.getStorageSync("error_logs") || []; o.push(t), o.length > 50 && o.shift(), wx.setStorageSync("error_logs", o); }
    }, {
        key: "getErrorLogs", value: function () { return wx.getStorageSync("error_logs") || []; }
    }, {
        key: "clearErrorLogs", value: function () { wx.removeStorageSync("error_logs"); }
    }]), o; }(), a = new o;
module.exports = {
    ErrorHandler: o, errorHandler: a
};
