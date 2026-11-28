"use strict";
var t = require("../@babel/runtime/helpers/toConsumableArray"), e = require("../@babel/runtime/helpers/classCallCheck"), r = require("../@babel/runtime/helpers/createClass"), n = function () { function n() { e(this, n), this.timers = new Map, this.intervals = new Map; } return r(n, [{
        key: "setTimeout", value: function (t) { function e(e, r, n) { return t.apply(this, arguments); } return e.toString = function () { return t.toString(); }, e; }((function (t, e, r) { var n = this; this.clearTimeout(t); var i = setTimeout((function () { n.timers.delete(t), e(); }), r); return this.timers.set(t, i), i; }))
    }, {
        key: "clearTimeout", value: function (t) { function e(e) { return t.apply(this, arguments); } return e.toString = function () { return t.toString(); }, e; }((function (t) { this.timers.has(t) && (clearTimeout(this.timers.get(t)), this.timers.delete(t)); }))
    }, {
        key: "setInterval", value: function (t) { function e(e, r, n) { return t.apply(this, arguments); } return e.toString = function () { return t.toString(); }, e; }((function (t, e, r) { this.clearInterval(t); var n = setInterval(e, r); return this.intervals.set(t, n), n; }))
    }, {
        key: "clearInterval", value: function (t) { function e(e) { return t.apply(this, arguments); } return e.toString = function () { return t.toString(); }, e; }((function (t) { this.intervals.has(t) && (clearInterval(this.intervals.get(t)), this.intervals.delete(t)); }))
    }, {
        key: "clearAll", value: function () { this.timers.forEach((function (t) { return clearTimeout(t); })), this.intervals.forEach((function (t) { return clearInterval(t); })), this.timers.clear(), this.intervals.clear(); }
    }, {
        key: "getActiveTimers", value: function () { return [].concat(t(Array.from(this.timers.keys())), t(Array.from(this.intervals.keys()))); }
    }, {
        key: "hasTimer", value: function (t) { return this.timers.has(t) || this.intervals.has(t); }
    }]), n; }(), i = new n;
module.exports = {
    TimerManager: n, timerManager: i
};
