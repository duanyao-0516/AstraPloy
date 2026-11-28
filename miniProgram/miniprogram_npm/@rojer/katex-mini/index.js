"use strict";
var e = require("../../../@babel/runtime/helpers/typeof");
!function (t, r) { if ("object" == ("undefined" == typeof exports ? "undefined" : e(exports)) && "object" == ("undefined" == typeof module ? "undefined" : e(module)))
    module.exports = r(require("katex"));
else if ("function" == typeof define && define.amd)
    define(["katex"], r);
else {
    var n = "object" == ("undefined" == typeof exports ? "undefined" : e(exports)) ? r(require("katex")) : r(t.katex);
    for (var o in n)
        ("object" == ("undefined" == typeof exports ? "undefined" : e(exports)) ? exports : t)[o] = n[o];
} }("undefined" != typeof self ? self : void 0, (function (t) { return function (t) { var r = {}; function n(e) { if (r[e])
    return r[e].exports; var o = r[e] = {
    i: e, l: !1, exports: {}
}; return t[e].call(o.exports, o, o.exports, n), o.l = !0, o.exports; } return n.m = t, n.c = r, n.d = function (e, t, r) { n.o(e, t) || Object.defineProperty(e, t, {
    enumerable: !0, get: r
}); }, n.r = function (e) { "undefined" != typeof Symbol && Symbol.toStringTag && Object.defineProperty(e, Symbol.toStringTag, {
    value: "Module"
}), Object.defineProperty(e, "__esModule", {
    value: !0
}); }, n.t = function (t, r) { if (1 & r && (t = n(t)), 8 & r)
    return t; if (4 & r && "object" == e(t) && t && t.__esModule)
    return t; var o = Object.create(null); if (n.r(o), Object.defineProperty(o, "default", {
    enumerable: !0, value: t
}), 2 & r && "string" != typeof t)
    for (var a in t)
        n.d(o, a, function (e) { return t[e]; }.bind(null, a)); return o; }, n.n = function (e) { var t = e && e.__esModule ? function () { return e.default; } : function () { return e; }; return n.d(t, "a", t), t; }, n.o = function (e, t) { return Object.prototype.hasOwnProperty.call(e, t); }, n.p = "", n(n.s = 0); }([function (e, t, r) { var n = this && this.__assign || function () { return (n = Object.assign || function (e) { for (var t, r = 1, n = arguments.length; r < n; r++)
        for (var o in t = arguments[r])
            Object.prototype.hasOwnProperty.call(t, o) && (e[o] = t[o]); return e; }).apply(this, arguments); }, o = this && this.__rest || function (e, t) { var r = {}; for (var n in e)
        Object.prototype.hasOwnProperty.call(e, n) && t.indexOf(n) < 0 && (r[n] = e[n]); if (null != e && "function" == typeof Object.getOwnPropertySymbols) {
        var o = 0;
        for (n = Object.getOwnPropertySymbols(e); o < n.length; o++)
            t.indexOf(n[o]) < 0 && Object.prototype.propertyIsEnumerable.call(e, n[o]) && (r[n[o]] = e[n[o]]);
    } return r; }, a = this && this.__importDefault || function (e) { return e && e.__esModule ? e : {
        default: e
    }; }; Object.defineProperty(t, "__esModule", {
        value: !0
    }), t.createClass = void 0; var i = a(r(1)); r(2); var u = /([A-Z])/g, l = {
        "&": "&amp;", ">": "&gt;", "<": "&lt;", '"': "&quot;", "'": "&#x27;"
    }, s = /[&><"']/g; function f(e) { return String(e).replace(s, (function (e) { return l[e]; })); } var c = function (e) { return "data:image/svg+xml," + encodeURIComponent(e.replace(/\s+/g, " ")); }; t.createClass = function (e) { var t; return null !== (t = null == e ? void 0 : e.filter((function (e) { return e; })).join(" ")) && void 0 !== t ? t : ""; }; var d = function e(r, n) { return r.map((function (r) { var o, a = n; (null === (o = null == r ? void 0 : r.style) || void 0 === o ? void 0 : o.color) && (a = r.style.color); var l = void 0; r instanceof i.default.__domTree.Span && (l = "span"), r instanceof i.default.__domTree.Anchor && (l = "anchor"), r instanceof i.default.__domTree.LineNode && (l = "line"), r instanceof i.default.__domTree.PathNode && (l = "path"), r instanceof i.default.__domTree.SvgNode && (l = "svg", a && (r.attributes.fill = a)), r instanceof i.default.__domTree.SymbolNode && (l = "text"); var s = r.children && r.children.length > 0 ? e(r.children, a) : []; return l ? function (e, r, n) { var o = !1; r.classes && r.classes.length > 0 && (o = !0); var a, i = f((0, t.createClass)(r.classes)), l = ""; for (var s in "text" === e && r.italic > 0 && (l += "margin-right:" + r.italic + "em;"), r.style)
        r.style.hasOwnProperty(s) && (l += "".concat((a = s, a.replace(u, "-$1").toLowerCase()), ":").concat(r.style[s], ";")); l && (o = !0); var d = {}; for (var p in r.attributes)
        r.attributes.hasOwnProperty(p) && (d[p] = f(r.attributes[p])); if ("span" === e)
        return {
            name: "span", attrs: {
                class: i + " katex-span", style: l
            }, children: n
        }; if ("text" === e) {
        var v = f(r.text);
        return o ? {
            name: "span", attrs: {
                class: i, style: l
            }, children: [{
                    type: "text", text: v
                }]
        } : {
            type: "text", text: v
        };
    } if ("svg" === e) {
        var y = r.toMarkup();
        return {
            name: "img", attrs: {
                src: c(y), class: "katex-svg"
            }
        };
    } return null; }(l, r, s) : s; })).reduce((function (e, t) { return Array.isArray(t) ? e.push.apply(e, t) : e.push(t), e; }), []).filter((function (e) { return !!e; })); }; t.default = function (e, t) { void 0 === t && (t = {}); var r = t || {}, a = r.throwError, u = o(r, ["throwError"]); try {
        var l = i.default.__renderToDomTree(e, n(n({}, u), {
            output: "html"
        }));
        return d([l]);
    }
    catch (e) {
        if (a)
            throw e;
        return [{
                name: "span", attrs: {
                    style: "color:red;"
                }, children: [{
                        type: "text", text: e.message
                    }]
            }];
    } }; }, function (e, r) { e.exports = t; }, function (e, t, r) { }]); }));
