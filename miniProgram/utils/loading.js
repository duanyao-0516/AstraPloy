"use strict";
var e = require("../@babel/runtime/helpers/regeneratorRuntime"), t = require("../@babel/runtime/helpers/asyncToGenerator"), i = require("../@babel/runtime/helpers/classCallCheck"), n = require("../@babel/runtime/helpers/createClass"), a = function () { function a() { i(this, a), this.isLoading = !1, this.loadingCount = 0, this.defaultTitle = "加载中..."; } var r; return n(a, [{
        key: "show", value: function () { var e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : this.defaultTitle, t = !(arguments.length > 1 && void 0 !== arguments[1]) || arguments[1]; this.isLoading || (wx.showLoading({
            title: e, mask: t
        }), this.isLoading = !0), this.loadingCount++; }
    }, {
        key: "hide", value: function () { this.loadingCount = Math.max(0, this.loadingCount - 1), 0 === this.loadingCount && this.isLoading && (wx.hideLoading(), this.isLoading = !1); }
    }, {
        key: "hideForce", value: function () { this.loadingCount = 0, this.isLoading = !1, wx.hideLoading(); }
    }, {
        key: "wrap", value: (r = t(e().mark((function t(i) { var n, a, r = arguments; return e().wrap((function (e) { for (;;)
            switch (e.prev = e.next) {
                case 0: return n = r.length > 1 && void 0 !== r[1] ? r[1] : this.defaultTitle, this.show(n), e.prev = 2, e.next = 5, i;
                case 5: return a = e.sent, e.abrupt("return", a);
                case 7: return e.prev = 7, this.hide(), e.finish(7);
                case 10:
                case "end": return e.stop();
            } }), t, this, [[2, , 7, 10]]); }))), function (e) { return r.apply(this, arguments); })
    }, {
        key: "toast", value: function (e) { var t = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : "none", i = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : 2e3; wx.showToast({
            title: e, icon: t, duration: i
        }); }
    }, {
        key: "success", value: function () { var e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : "操作成功"; this.toast(e, "success"); }
    }, {
        key: "error", value: function () { var e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : "操作失败"; this.toast(e, "error"); }
    }, {
        key: "getStatus", value: function () { return this.isLoading; }
    }]), a; }(), r = new a;
module.exports = {
    LoadingManager: a, loadingManager: r
};
