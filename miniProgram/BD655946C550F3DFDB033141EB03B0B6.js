"use strict";
module.exports = {
    size: 9, layout: [], answer: [], answerPosition: [], solving: [], resetData: [], index: 0, initLayout: function (s) { var i = s || 1, t = !1; this.index = 0; do {
        this.generate(this.size);
        for (var e = 0; e < this.size; e++)
            for (var h = 0; h < this.size; h++)
                i < (i < 4 ? Math.floor(4 * Math.random() + 1) : Math.floor(4 * Math.random() + 2)) && (this.solving[e * this.size + h] = this.layout[e * this.size + h]);
        var r = this.checkUnique();
        r && this.regenerate(r), t = this.suduku_solve(this.solving), ++this.index >= 250 && (t = !0);
    } while (!t); return this.resetData = this.solving.concat(), this; }, suduku_solve: function (s) { var i = ""; for (var t in s)
        i += (t % 9 == 0 && 0 != t ? "\n" : "") + (0 == s[t] ? " " : s[t]); i = i.split("\n"); for (var e = Array(81), h = Array(9), r = Array(9), o = Array(9), n = 0; n < 9; n++)
        h[n] = [], r[n] = [], o[n] = []; for (var a = 0; a < 9; a++)
        for (var z = 0; z < 9; z++) {
            var u = a - a % 3 + z / 3 << 0, l = e[9 * a + z] = {
                row: a, col: z, grid: u, value: +i[a].charAt(z)
            };
            h[a].push(l), r[z].push(l), o[u].push(l);
        } e.forEach((function (s) { var i = s.groups = [s]; h[s.row].concat(r[s.col]).concat(o[s.grid]).forEach((function (s) { -1 === i.indexOf(s) && i.push(s); })), i.shift(); })); var f = 0, v = []; return function s(i) { if (f++, !(v.length >= 2 || f >= 1e5))
        if (81 !== i) {
            var t = e[i];
            if (t.value)
                s(i + 1);
            else {
                for (var h = 1; h <= 9; h++)
                    t.groups.some((function (s) { return s.value === h; })) || (t.value = h, s(i + 1));
                t.value = 0;
            }
        }
        else {
            var r = e.map((function (s) { return s.value; }));
            v.push(r);
        } }(0), 1 == v.length && f < 1e5; }, init: function () { for (var s = 0; s < this.size; s++)
        for (var i = 0; i < this.size; i++) {
            this.layout[s * this.size + i] = 0, this.solving[s * this.size + i] = 0, this.answerPosition[s * this.size + i] = 0;
            for (var t = 0; t < this.size; t++)
                this.answer[s * this.size * this.size + i * this.size + t] = 0;
        } }, getAnswer: function (s, i) { for (r = 1; r <= this.size; r++)
        this.answer[s * this.size * this.size + i * this.size + r - 1] = r; for (r = 0; r < this.size; r++)
        0 != this.layout[r * this.size + i] && (this.answer[s * this.size * this.size + i * this.size + this.layout[r * this.size + i] - 1] = 0), 0 != this.layout[s * this.size + r] && (this.answer[s * this.size * this.size + i * this.size + this.layout[s * this.size + r] - 1] = 0); for (var t = Math.floor(Math.sqrt(this.size)), e = Math.floor(s / t), h = Math.floor(i / t), r = e * t; r < t + e * t; r++)
        for (var o = h * t; o < t + h * t; o++)
            0 != this.layout[r * this.size + o] && (this.answer[s * this.size * this.size + i * this.size + this.layout[r * this.size + o] - 1] = 0); this.randomAnswer(s, i); }, randomAnswer: function (s, i) { for (var t = [], e = 0; e < this.size; e++)
        t.push(this.answer[s * this.size * this.size + i * this.size + e]); for (var h = 0, r = 0; 0 != t.length;)
        h = Math.floor(Math.random() * t.length), this.answer[s * this.size * this.size + i * this.size + r] = t[h], t.splice(h, 1), r++; }, getAnswerCount: function (s, i) { for (var t = 0, e = 0; e < this.size; e++)
        0 != this.answer[s * this.size * this.size + i * this.size + e] && t++; return t; }, getAnswerNum: function (s, i, t) { for (var e = 0, h = 0; h < this.size; h++) {
        if (e == t && 0 != this.answer[s * this.size * this.size + i * this.size + h])
            return this.answer[s * this.size * this.size + i * this.size + h];
        0 != this.answer[s * this.size * this.size + i * this.size + h] && e++;
    } return 0; }, generate: function () { this.init(); for (var s = 0, i = 0; s != this.size;) {
        0 == this.answerPosition[s * this.size + i] && this.getAnswer(s, i);
        var t = this.getAnswerCount(s, i);
        if (t == this.answerPosition[s * this.size + i] && 0 == s && 0 == i)
            break;
        0 != t && this.answerPosition[s * this.size + i] != t ? (this.layout[s * this.size + i] = this.getAnswerNum(s, i, this.answerPosition[s * this.size + i]), this.answerPosition[s * this.size + i]++, 8 == i ? (i = 0, s++) : i < 8 && i++) : (this.answerPosition[s * this.size + i] = 0, i > 0 ? i-- : 0 == i && (i = 8, s--), this.layout[s * this.size + i] = 0);
    } }, checkAllAnswer: function () { for (var s = 0, i = 0; i < this.size; i++)
        for (var t = 0; t < this.size; t++)
            this.solving[i * this.size + t] != this.layout[i * this.size + t] && (s++, console.log("有错误哦！")); 0 == s && console.log("完全正确！"); }, checkUnique: function () { for (var s = [], i = 0; i < this.size - 1; i++)
        for (var t = i + 1; t < this.size; t++)
            for (var e = 0; e < this.size - 1; e++)
                for (var h = e + 1; h < this.size; h++)
                    this.layout[i * this.size + e] == this.layout[t * this.size + h] && this.layout[i * this.size + h] == this.layout[t * this.size + e] && s.push([i, t, e, h]); return s; }, regenerate: function (s) { for (var i = 0; i < s.length; i++) {
        var t = s[i][0], e = s[i][1], h = s[i][2], r = s[i][3];
        if (0 == this.solving[t * this.size + h] && 0 == this.solving[t * this.size + r] && 0 == this.solving[e * this.size + h] && 0 == this.solving[e * this.size + r]) {
            var o = Math.floor(4 * Math.random()), n = s[i][Math.floor(o / 2)], a = s[i][o % 2 + 2];
            this.solving[n * this.size + a] = this.layout[n * this.size + a];
        }
    } }, showAnswer: function () { this.reset(1); for (var s = 0; s < this.size; s++)
        for (var i = 0; i < this.size; i++)
            console.log(this.layout[s * this.size + i]); }
};
