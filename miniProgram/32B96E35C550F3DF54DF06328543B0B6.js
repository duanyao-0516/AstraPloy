"use strict";
module.exports = {
    randomArray: function (r, t) { for (var n, e, a = r.slice(0), o = r.length, s = o - t; o-- > s;)
        n = a[e = Math.floor((o + 1) * Math.random())], a[e] = a[o], a[o] = n; return a.slice(s); }, alert: function (r) { wx.showToast({
        title: r, icon: "none", duration: 2e3
    }); }, formatSeconds: function (r) { var t = parseInt(r), n = 0, e = 0; t > 60 && (n = parseInt(t / 60), t = parseInt(t % 60), n > 60 && (e = parseInt(n / 60), n = parseInt(n % 60))); var a = parseInt(t) + "秒"; return n > 0 && (a = parseInt(n) + "分" + a), e > 0 && (a = parseInt(e) + "小时" + a), a; }
};
