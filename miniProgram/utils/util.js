"use strict";
function t(t) { return (t = t.toString())[1] ? t : "0" + t; }
module.exports = {
    formatTime: function (e) { var r = e.getFullYear(), n = e.getMonth() + 1, o = e.getDate(), u = e.getHours(), i = e.getMinutes(), s = e.getSeconds(); return [r, n, o].map(t).join("/") + " " + [u, i, s].map(t).join(":"); }
}, module.exports = {
    formatTime: function (t, e) { var r = "0000000000" + t, n = e.length; return r.substr(-n); }
};
