"use strict";
var t = require("../../../@babel/runtime/helpers/toConsumableArray");
require("../../../@babel/runtime/helpers/Arrayincludes");
var n = require("../../../@babel/runtime/helpers/createForOfIteratorHelper"), a = ["小明", "小红", "小李", "小张", "老王", "小陈", "小刘", "小吴", "小赵", "小孙"], c = ["苹果", "香蕉", "橙子", "梨", "西瓜", "葡萄", "菠萝", "草莓", "柚子", "樱桃"], o = function (t) { return {
    strategy: "定位优先法", steps: ["1. 找出特殊元素和特殊位置", "2. 优先处理特殊位置的安排", "3. 处理剩余位置的排列"], tips: "当题目中出现特定元素必须在某些位置时，应优先考虑这些限制条件"
}; }, e = function (t) { return {
    strategy: "插空法", steps: ["1. 确定需要保持距离的元素", "2. 先排列这些特殊元素", "3. 在特殊元素之间插入其他元素"], tips: "处理元素必须保持距离时，可以先安排特殊元素，再插入其他元素"
}; }, r = function (t) { return {
    strategy: "表格法", steps: ["1. 建立表格列出所有可能情况", "2. 逐行/列分析约束条件", "3. 统计有效方案数"], tips: "当问题涉及多个条件组合时，使用表格可以清晰地列出所有可能"
}; };
Page({
    data: {
        currentProblemIndex: 0, totalProblems: 10, problems: [], currentProblem: null, selectedOption: null, showResult: !1, isCorrect: null, showHintCard: !1, optionLabels: ["A", "B", "C", "D"]
    }, onLoad: function (t) { this.setData({
        currentProblemIndex: 0, totalProblems: 10, problems: [], currentProblem: null, selectedOption: null, showResult: !1, isCorrect: null, showHintCard: !1, optionLabels: ["A", "B", "C", "D"]
    }), this.generateProblems(); }, generateProblems: function () { for (var t = [], a = [{
            type: "basicPermutation", weight: .05
        }, {
            type: "basicCombination", weight: .05
        }, {
            type: "circularPermutation", weight: .05
        }, {
            type: "repeatedPermutation", weight: .05
        }, {
            type: "averageGrouping", weight: .05
        }, {
            type: "fixedPositionPermutation", weight: .05
        }, {
            type: "nonadjacent", weight: .05
        }, {
            type: "coloringProblem", weight: .05
        }, {
            type: "derangement", weight: .05
        }, {
            type: "dutyArrangement", weight: .05
        }, {
            type: "pathCounting", weight: .05
        }, {
            type: "multisetPermutation", weight: .05
        }, {
            type: "combinedProblem", weight: .6
        }], c = 0; c < 10; c++) {
        var o, e = Math.random(), r = 0, i = a[0].type, s = n(a);
        try {
            for (s.s(); !(o = s.n()).done;) {
                var l = o.value;
                if (e < (r += l.weight)) {
                    i = l.type;
                    break;
                }
            }
        }
        catch (t) {
            s.e(t);
        }
        finally {
            s.f();
        }
        var m = this.generateProblemByType(i);
        t.push(m);
    } this.setData({
        problems: t, currentProblemIndex: 0, currentProblem: t[0], selectedOption: null, showResult: !1, isCorrect: null, showHintCard: !1
    }); }, generateProblemByType: function (t) { switch (t) {
        case "basicPermutation": return this.generateBasicPermutationProblem();
        case "basicCombination": return this.generateBasicCombinationProblem();
        case "circularPermutation": return this.generateCircularPermutationProblem();
        case "repeatedPermutation": return this.generateRepeatedPermutationProblem();
        case "averageGrouping": return this.generateAverageGroupingProblem();
        case "fixedPositionPermutation": return this.generateFixedPositionPermutationProblem();
        case "nonadjacent": return this.generateNonadjacentProblem();
        case "coloringProblem": return this.generateColoringProblem();
        case "derangement": return this.generateDerangementProblem();
        case "dutyArrangement": return this.generateDutyArrangementProblem();
        case "pathCounting": return this.generatePathCountingProblem();
        case "multisetPermutation": return this.generateMultisetPermutationProblem();
        case "combinedProblem": return this.generateCombinedProblem();
        default: return this.generateBasicPermutationProblem();
    } }, generateBasicPermutationProblem: function () { var t = this.getRandomInt(5, 15), n = this.getRandomInt(2, Math.min(5, t)), a = this.calculatePermutation(t, n), c = ["小明是学生会主席，要从".concat(t, "名候选人中选出").concat(n, "人担任不同部门的部长。如果每个部门的职责都不同，请问他有多少种不同的选择方案？"), "春游时，老师要从".concat(t, "名同学中选").concat(n, "人依次表演才艺。假设每个同学都有不同的才艺，那么节目单的编排方式有多少种？"), "某公司举办年会，需要从".concat(t, "位员工中选出").concat(n, "人上台领奖，领奖顺序按照奖项的重要程度排序。请问一共有多少种不同的领奖方案？"), "".concat(this.getRandomName(), "家的书架上有").concat(t, "本不同的").concat(this.getRandomBookName(), "系列图书，准备选择其中").concat(n, "本按顺序推荐给朋友。请问可以有多少种不同的推荐方案？"), "某选秀节目有".concat(t, "位选手，需要评选出一等奖、二等奖和三等奖共").concat(n, "个奖项（每人最多获得一个奖项）。请问最终的获奖名单有多少种可能的排列方式？")], o = c[Math.floor(Math.random() * c.length)], e = "解析：这是一个排列问题。\n1. 首先，我们需要从".concat(t, "个人中选出").concat(n, "个人\n2. 由于每个位置的职责/顺序都不同，所以需要考虑排列顺序\n3. 使用排列公式：P(n,m) = n!/(n-m)!\n4. 代入数据：P(").concat(t, ",").concat(n, ") = ").concat(t, "!/(").concat(t, "-").concat(n, ")! = ").concat(a); return {
        type: "basicPermutation", content: o, options: this.generateOptions(a), correctOption: this.generateOptions(a).indexOf(a.toString()), explanation: e, hint: "解题提示：\n1. 这是一个需要考虑顺序的选择问题\n2. 每个位置的要求都不同，因此是排列问题\n3. 使用排列公式：P(n,m) = n!/(n-m)!", params: {
            n: t, m: n
        }
    }; }, generateBasicCombinationProblem: function () { var t = this.getRandomInt(5, 15), n = this.getRandomInt(2, Math.min(5, t)), a = this.calculateCombination(t, n), c = ["班级要组织一次读书会，".concat(this.getRandomName(), "想从自己的").concat(t, "本藏书中选出").concat(n, "本作为推荐书目。如果不考虑推荐顺序，请问有多少种不同的选择方案？"), "学校准备了".concat(t, "种不同的体育器材，现在需要挑选").concat(n, "种放入器材室。如果只关心有哪些器材，不考虑摆放顺序，请问有多少种不同的选择方式？"), "".concat(this.getRandomName(), "的妈妈买了").concat(t, "种不同口味的月饼，准备挑选").concat(n, "种装盒送给邻居。如果不考虑月饼在盒子中的摆放位置，请问有多少种不同的选择方案？"), "某美食节上有".concat(t, "个不同的小吃摊位，").concat(this.getRandomName(), "计划尝试其中的").concat(n, "个。如果不在意品尝的顺序，请问有多少种不同的选择组合？"), "学校要从".concat(t, "名优秀学生中选出").concat(n, "人参加一个集体荣誉奖项的评选。如果获奖学生是作为一个团体，不分排名，请问有多少种不同的获奖团队组合？")], o = c[Math.floor(Math.random() * c.length)], e = "解析：这是一个组合问题。\n1. 我们需要从".concat(t, "个中选择").concat(n, "个\n2. 由于不考虑顺序，所以使用组合公式\n3. 组合公式：C(n,m) = n!/[m!(n-m)!]\n4. 代入数据：C(").concat(t, ",").concat(n, ") = ").concat(t, "!/[").concat(n, "!(").concat(t, "-").concat(n, ")!] = ").concat(a); return {
        type: "basicCombination", content: o, options: this.generateOptions(a), correctOption: this.generateOptions(a).indexOf(a.toString()), explanation: e, hint: "解题提示：\n1. 这是一个不需要考虑顺序的选择问题\n2. 只关心是否被选中，不关心选择的顺序\n3. 使用组合公式：C(n,m) = n!/[m!(n-m)!]", params: {
            n: t, m: n
        }
    }; }, generateCircularPermutationProblem: function () { var t = this.getRandomInt(4, 10), n = this.calculateFactorial(t - 1), a = ["某公司组织团建活动，".concat(t, "名同事要围成一圈玩游戏。如果只考虑相邻关系（即每个人左右两边的人不变就算相同的排列），请问有多少种不同的坐位安排方式？"), "".concat(t, "个好朋友准备一起吃火锅，要围着圆形餐桌就座。如果认为每个人左右两边的人不变就是相同的座位安排，请问总共有多少种不同的就座方案？"), "幼儿园老师带着".concat(t, '个小朋友玩"传花游戏"，小朋友们围成一圈。如果只关心每个小朋友相邻的玩伴是谁，请问有多少种不同的站位方式？'), "".concat(t, "个人要参加一个圆桌讨论会，大家围着圆桌就座。如果旋转后的座位安排被视为相同的方案，请问有多少种本质不同的座位安排？"), "在一个圆形广场上，要摆放".concat(t, "盏造型不同的花灯。如果旋转后的摆放方式被认为是相同的布置，请问有多少种不同的摆放方案？")], c = a[Math.floor(Math.random() * a.length)], o = "解析：这是一个圆排列问题。\n1. 在圆排列中，旋转后的排列被视为相同的排列\n2. ".concat(t, "个元素的圆排列数等于(n-1)!\n3. 代入数据：(").concat(t, "-1)! = ").concat(n, "\n4. 这比普通的排列数少，因为把一个排列旋转n次被视为同一种排列"); return {
        type: "circularPermutation", content: c, options: this.generateOptions(n), correctOption: this.generateOptions(n).indexOf(n.toString()), explanation: o, hint: "解题提示：\n1. 圆排列问题中，旋转后的排列被视为相同\n2. 可以固定一个元素的位置，然后排列其他元素\n3. 因此公式是(n-1)!", params: {
            n: t
        }
    }; }, generateRepeatedPermutationProblem: function () { var t = this.getRandomInt(3, 7), n = this.getRandomInt(2, 4), a = Math.pow(t, n), c = ["用".concat(t, "种不同颜色的小球，每种颜色的小球有无数个，从中取").concat(n, "个小球排成一排，有多少种不同的排法？"), "从".concat(t, "个数字中可以重复选取地选择").concat(n, "个数字排成一排，有多少种不同的排法？"), "有".concat(n, "个位置，每个位置可以放").concat(t, "种不同的物品，共有多少种不同的放置方法？")], o = c[Math.floor(Math.random() * c.length)], e = this.generateOptions(a), r = "这是一个重复排列问题，从".concat(t, "种不同元素中可以重复选取，选").concat(n, "个元素排成一排的方法数为：n^m\n代入数据：").concat(t, "^").concat(n, " = ").concat(a); return {
        type: "repeatedPermutation", content: o, options: e, correctOption: e.indexOf(a.toString()), explanation: r, hint: "解题提示：重复排列问题中，由于每种元素可以重复使用，因此每个位置上都有n种可能，总共有m个位置，所以答案是n^m。", params: {
            n: t, m: n
        }
    }; }, generateAverageGroupingProblem: function () { var t = Math.floor(3 * Math.random()); if (0 === t) {
        var n, a = this.getRandomInt(2, 4), o = this.getRandomInt(2, 4), e = a * o, r = Math.random() > .5;
        n = r ? this.calculateFactorial(e) / Math.pow(this.calculateFactorial(o), a) : this.calculateFactorial(e) / (Math.pow(this.calculateFactorial(o), a) * this.calculateFactorial(a));
        var i, s = r ? ["将".concat(e, "个不同的").concat(this.getRandomItem(c), "平均分给").concat(a, "个不同的班级，每个班级").concat(o, "个，有多少种不同的分法？"), "把".concat(e, "本不同的书分成").concat(a, "组，每组").concat(o, "本，分给").concat(a, "个不同的学生，有多少种不同的分组方法？"), "".concat(e, "名学生要平均分成").concat(a, "个不同的小组，每组").concat(o, "人，有多少种不同的分组方案？")] : ["将".concat(e, "个不同的").concat(this.getRandomItem(c), "平均分成").concat(a, "堆，每堆").concat(o, "个，有多少种不同的分法？"), "把".concat(e, "本不同的书分成").concat(a, "组，每组").concat(o, "本，放在").concat(a, "个相同的书架上，有多少种不同的分组方法？"), "".concat(e, "名学生要平均分成").concat(a, "个相同的小组，每组").concat(o, "人，有多少种不同的分组方案？")], l = s[Math.floor(Math.random() * s.length)];
        i = r ? "解析：这是一个平均分组问题（组不同）\n1. 总共有".concat(e, "个不同的元素要平均分成").concat(a, "个不同的组\n2. 每组必须恰好有").concat(o, "个元素\n3. 由于组是不同的，使用公式：n! / (k!)^m\n   - n!表示总的排列数\n   - 每组内部的k!种排列都算作一种情况，所以要除以(k!)^m\n4. 代入数据：").concat(e, "! / (").concat(o, "!)^").concat(a, " = ").concat(Math.round(n), "\n5. 验证：\n   - 每组都有相同数量的元素\n   - 考虑了组的不同\n   - 不考虑组内顺序") : "解析：这是一个平均分组问题（组相同）\n1. 总共有".concat(e, "个不同的元素要平均分成").concat(a, "个相同的组\n2. 每组必须恰好有").concat(o, "个元素\n3. 由于组是相同的，使用公式：n! / ((k!)^m × m!)\n   - n!表示总的排列数\n   - 每组内部的k!种排列都算作一种情况，所以要除以(k!)^m\n   - 组之间可以互换，所以还要除以m!\n4. 代入数据：").concat(e, "! / ((").concat(o, "!)^").concat(a, " × ").concat(a, "!) = ").concat(Math.round(n), "\n5. 验证：\n   - 每组都有相同数量的元素\n   - 不考虑组的不同\n   - 不考虑组内顺序");
        var m = this.generateOptions(Math.round(n));
        return {
            type: "averageGrouping", content: l, options: m, correctOption: m.indexOf(Math.round(n).toString()), explanation: i, hint: "解题提示：\n1. 这是一个平均分组问题，每组元素个数相等\n2. 关键是要判断组是否不同：\n   - 如果组不同，公式是：n! / (k!)^m\n   - 如果组相同，公式是：n! / ((k!)^m × m!)\n3. 注意：\n   - n是总元素个数\n   - m是组数\n   - k是每组元素个数\n   - 组内元素顺序不考虑", params: {
                n: e, m: a, k: o, isDifferentBoxes: r
            }
        };
    } if (1 === t) {
        var h = this.getRandomInt(6, 10), u = this.getRandomInt(2, 4), g = this.calculateStirlingNumber(h, u), p = ["将".concat(h, "个不同的").concat(this.getRandomItem(c), "分成").concat(u, "组，每组至少有一个，有多少种不同的分法？"), "".concat(h, "名学生要分成").concat(u, "个学习小组，要求每组至少有一人，有多少种不同的分组方案？"), "把".concat(h, "本不同的书分成").concat(u, "摞，每摞至少要有一本，有多少种不同的分法？")], d = p[Math.floor(Math.random() * p.length)], f = "解析：这是一个不平均分组问题\n1. 总共有".concat(h, "个不同的元素要分成").concat(u, "组\n2. 每组至少要有1个元素，但不要求每组元素个数相等\n3. 这种情况下使用第一类斯特林数S(n,m)\n4. 第一类斯特林数的性质：\n   - S(n,1) = 1\n   - S(n,n) = 1\n   - S(n,m) = (n-1)×S(n-1,m) + S(n-1,m-1)\n5. 计算得：S(").concat(h, ",").concat(u, ") = ").concat(g, "\n6. 验证：\n   - 每组至少有一个元素\n   - 考虑了元素的不同\n   - 考虑了组的不同"), b = "解题提示：\n1. 这是一个不平均分组问题\n2. 特点：\n   - 组数固定为".concat(u, "组\n   - 每组至少有1个元素\n   - 不要求每组元素个数相等\n3. 使用第一类斯特林数S(n,m)求解\n4. 注意：\n   - 元素是不同的\n   - 组是不同的\n   - 只关心元素的分配，不关心组内顺序"), P = this.generateOptions(g);
        return {
            type: "averageGrouping", content: d, options: P, correctOption: P.indexOf(g.toString()), explanation: f, hint: b, params: {
                n: h, m: u
            }
        };
    } var O = this.getRandomInt(8, 12), R = this.getRandomInt(2, 4), M = Math.floor(O / R), y = O - M * R, C = this.calculateFactorial(O - y) / (Math.pow(this.calculateFactorial(R), M) * this.calculateFactorial(M)), x = this.calculateCombination(O, y), I = C * x, v = ["在".concat(O, "名学生中，要先选出").concat(y, "人作为机动人员，剩下的人平均分成").concat(M, "组，每组").concat(R, "人，有多少种不同的分配方案？"), "有".concat(O, "本不同的书，先挑出").concat(y, "本放在展示架上，剩下的平均分成").concat(M, "摞，每摞").concat(R, "本，有多少种不同的分法？"), "将".concat(O, "个不同的").concat(this.getRandomItem(c), "分配，先取出").concat(y, "个单独放置，剩下的平均分成").concat(M, "组，每组").concat(R, "个，有多少种不同的分法？")], S = v[Math.floor(Math.random() * v.length)], F = "解析：这是一个部分平均分组问题\n1. 总共有".concat(O, "个不同的元素，分两步处理：\n   - 第一步：选出").concat(y, "个元素单独放置\n   - 第二步：剩下的").concat(O - y, "个元素平均分成").concat(M, "组，每组").concat(R, "个\n2. 第一步计算：C(").concat(O, ",").concat(y, ") = ").concat(x, "\n3. 第二步计算：(").concat(O - y, ")! / ((").concat(R, "!)^").concat(M, " × ").concat(M, "!) = ").concat(C, "\n4. 根据乘法原理，总方案数 = ").concat(x, " × ").concat(C, " = ").concat(I, "\n5. 验证：\n   - 考虑了单独元素的选择\n   - 考虑了剩余元素的平均分组\n   - 不考虑平均分组中组的顺序和组内顺序"), w = this.generateOptions(Math.round(I)); return {
        type: "averageGrouping", content: S, options: w, correctOption: w.indexOf(Math.round(I).toString()), explanation: F, hint: "解题提示：\n1. 这是一个部分平均分组问题\n2. 需要分两步考虑：\n   - 先选出单独的元素\n   - 再对剩余元素进行平均分组\n3. 注意：\n   - 单独元素的选择使用组合数\n   - 平均分组部分使用平均分组公式\n   - 最后使用乘法原理", params: {
            n: O, m: M, k: R, remaining: y
        }
    }; }, generateFixedPositionPermutationProblem: function () { for (var t = this.getRandomInt(5, 10), n = this.getRandomInt(2, 4), a = Math.random() > .5, c = a ? 2 : 1, o = this.calculateFactorial(t) / this.calculateFactorial(n) * c, e = [], r = 0; r < n; r++)
        e.push(this.getRandomName()); var i = a ? ["在".concat(t, "个人排队时，要求").concat(e.join("、"), "这").concat(n, "个人必须按照给定顺序或相反顺序排列（即").concat(e.join("→"), "或").concat(e.reverse().join("→"), "），其他人位置不限。请问共有多少种不同的排队方式？"), "".concat(t, "本书排列在书架上，其中").concat(e.map((function (t) { return "《" + t + "》"; })).join("、"), "这").concat(n, "本书必须按正序或逆序排放，其他书籍位置不限。请问共有多少种不同的排列方式？")] : ["在".concat(t, "个人排队时，要求").concat(e.join("、"), "这").concat(n, "个人必须按照").concat(e.join("→"), "的顺序出现（保持相对位置不变），其他人位置不限。请问共有多少种不同的排队方式？"), "".concat(t, "个选手参加比赛，已知").concat(e.join("、"), "这").concat(n, "个选手一定按照").concat(e.join("→"), "的顺序完赛（不一定连续），其他选手名次不限。请问可能的比赛结果有多少种？")], s = i[Math.floor(Math.random() * i.length)], l = "解析：这是一个定序排列问题。\n1. 总共有".concat(t, "个元素，其中").concat(n, "个元素需要保持固定顺序").concat(a ? "（允许正序或逆序）" : "", "\n2. 根据定序排列公式：n!/m! ").concat(a ? "× k" : "", "\n   - n!表示原始的全排列数\n   - 除以m!是为了消除定序元素内部的排列数\n   ").concat(a ? "   - 乘以k(=2)是因为允许两种顺序（正序或逆序）" : "", "\n3. 代入数据：").concat(t, "!/").concat(n, "! ").concat(a ? "× 2" : "", " = ").concat(o), m = "解题提示：\n1. 定序问题中，指定元素必须保持相对顺序（但不要求连续）\n2. 基本公式：n!/m!（n为总数，m为定序元素数）\n3. ".concat(a ? "当允许多种有效顺序时，还需乘以允许的顺序数k" : "定序元素的顺序只有一种，不需要额外乘数"), h = this.generateOptions(o); return {
        type: "fixedPositionPermutation", content: s, options: h, correctOption: h.indexOf(o.toString()), explanation: l, hint: m, params: {
            n: t, m: n, k: c, hasMultipleOrders: a
        }
    }; }, generateNonadjacentProblem: function () { var t, n = this.getRandomInt(5, 10), a = this.calculateFactorial(n) - 2 * this.calculateFactorial(n - 1), o = this.getRandomName(); do {
        t = this.getRandomName();
    } while (o === t); var e = ["在".concat(n, "个人排成一排，").concat(o, "和").concat(t, "不能相邻，有多少种不同的排法？"), "将".concat(n, "个不同的").concat(this.getRandomItem(c), "排成一列，要求红色和蓝色的").concat(this.getRandomItem(c), "不能相邻，有多少种不同的排法？")], r = e[Math.floor(Math.random() * e.length)], i = this.generateOptions(a), s = "这是一个不相邻问题，".concat(n, "个元素排列，两个特定元素不能相邻。\n总排列数 - 两元素相邻的排列数\n总排列数 = ").concat(n, "!\n两元素相邻的排列数 = (n-1)! × 2\n代入数据：").concat(n, "! - (").concat(n, "-1)! × 2 = ").concat(this.calculateFactorial(n), " - ").concat(this.calculateFactorial(n - 1), " × 2 = ").concat(a); return {
        type: "nonadjacent", content: r, options: i, correctOption: i.indexOf(a.toString()), explanation: s, hint: "解题提示：解决不相邻问题可以用总排列数减去两元素相邻的排列数。两元素相邻时可以看作一个整体，因此有(n-1)!种排法，再乘以2（因为这两个元素可以交换位置）。", params: {
            n: n, name1: o, name2: t
        }
    }; }, generateColoringProblem: function () { var t = this.getRandomInt(3, 7), n = this.getRandomInt(2, 4), a = n * Math.pow(n - 1, t - 1), c = ["有".concat(t, "个相邻的格子，用").concat(n, "种不同的颜色去涂，每个格子涂一种颜色，要求相邻的格子颜色不同，有多少种不同的涂法？"), "有".concat(t, "个房间排成一排，用").concat(n, "种不同的颜色粉刷，要求相邻房间的颜色不同，有多少种不同的粉刷方案？")], o = c[Math.floor(Math.random() * c.length)], e = this.generateOptions(a), r = "这是一个涂色问题，".concat(t, "个相邻的格子/房间，用").concat(n, "种不同的颜色涂色，相邻的颜色不同。\n使用公式：m × (m-1)^(n-1)\n代入数据：").concat(n, " × (").concat(n, "-1)^(").concat(t, "-1) = ").concat(n, " × ").concat(n - 1, "^").concat(t - 1, " = ").concat(a); return {
        type: "coloringProblem", content: o, options: e, correctOption: e.indexOf(a.toString()), explanation: r, hint: "解题提示：对于线性排列的涂色问题，第一个位置有m种选择，而后续每个位置只能使用与前一个位置不同的颜色，所以有(m-1)种选择。总共的方案数是m × (m-1)^(n-1)。", params: {
            n: t, m: n
        }
    }; }, generateDerangementProblem: function () { for (var t = this.getRandomInt(3, 6), n = 0, a = 0; a <= t; a++)
        n += Math.pow(-1, a) / this.calculateFactorial(a); var o = Math.round(this.calculateFactorial(t) * n), e = ["".concat(t, "个人各自写了一封信放入信封，将这些信封打乱后随机发给这").concat(t, "个人，恰好没有一个人拿到自己的信的情况有多少种？"), "有".concat(t, "顶不同的帽子和").concat(t, "个不同的人，每人随机戴一顶帽子，恰好没有一个人戴到自己帽子的情况有多少种？"), "".concat(t, "个不同的").concat(this.getRandomItem(c), "放入").concat(t, "个编号为1到").concat(t, "的盒子中，恰好没有一个").concat(this.getRandomItem(c), "放入其编号相同的盒子中，有多少种不同的放法？")], r = e[Math.floor(Math.random() * e.length)], i = this.generateOptions(o), s = "这是一个错位排列问题，".concat(t, "个元素的错位排列数为D(n)。\n使用公式：D(n) = n! × (1 - 1/1! + 1/2! - 1/3! + ... + (-1)^n/n!)\n代入数据：D(").concat(t, ") = ").concat(this.calculateFactorial(t), " × (1 - 1/1! + 1/2! - ... + (-1)^").concat(t, "/").concat(t, "!) = ").concat(o); return {
        type: "derangement", content: r, options: i, correctOption: i.indexOf(o.toString()), explanation: s, hint: "解题提示：错位排列问题是指n个元素，没有一个元素放在原来的位置上。可以使用递推公式D(n) = (n-1) × [D(n-1) + D(n-2)]或者公式D(n) = n! × (1 - 1/1! + 1/2! - ... + (-1)^n/n!)来求解。", params: {
            n: t
        }
    }; }, generateDutyArrangementProblem: function () { var t, n = this.getRandomInt(3, 7), a = this.getRandomInt(3, 7), c = Math.random() > .3; if (c)
        t = Math.pow(n, a);
    else {
        if (!(n >= a))
            return this.generateDutyArrangementProblem();
        t = this.calculatePermutation(n, a);
    } var o, e = c ? ["有".concat(n, "个人，需要安排").concat(a, "天的值班，每天一人，同一个人可以值班多次，有多少种不同的安排方式？"), "一周".concat(a, "天，从").concat(n, "个人中安排值日，每天安排一人，一个人可以值日多次，共有多少种不同的安排方法？")] : ["有".concat(n, "个人，需要安排").concat(a, "天的值班，每天一人，每人最多值班一次，有多少种不同的安排方式？"), "一周".concat(a, "天，从").concat(n, "个人中安排值日，每天安排一人，每人最多值日一次，共有多少种不同的安排方法？")], r = e[Math.floor(Math.random() * e.length)], i = this.generateOptions(t); o = c ? "这是一个值班安排问题，".concat(n, "个人安排").concat(a, "天的值班，每人可以值班多次。\n使用公式：n^m\n代入数据：").concat(n, "^").concat(a, " = ").concat(t) : "这是一个值班安排问题，".concat(n, "个人安排").concat(a, "天的值班，每人最多值班一次。\n使用排列公式：P(n,m) = n!/(n-m)!\n代入数据：P(").concat(n, ",").concat(a, ") = ").concat(n, "!/(").concat(n, "-").concat(a, ")! = ").concat(t); var s = c ? "解题提示：当每个人可以值班多次时，每天有n个人可以选择，共m天，所以答案是n^m。" : "解题提示：当每个人最多值班一次时，这是一个排列问题，使用公式P(n,m) = n!/(n-m)!，其中n是人数，m是天数。"; return {
        type: "dutyArrangement", content: r, options: i, correctOption: i.indexOf(t.toString()), explanation: o, hint: s, params: {
            n: n, m: a, canRepeat: c
        }
    }; }, generateCombinedProblem: function () { switch (Math.floor(13 * Math.random())) {
        case 0: return this.generateBasicPermutationProblem();
        case 1: return this.generateBasicCombinationProblem();
        case 2: return this.generateCircularPermutationProblem();
        case 3: return this.generateRepeatedPermutationProblem();
        case 4: return this.generateAverageGroupingProblem();
        case 5: return this.generateFixedPositionProblem();
        case 6: return this.generateNonadjacentProblem();
        case 7: return this.generateColoringProblem();
        case 8: return this.generateDerangementProblem();
        case 9: return this.generateDutyArrangementProblem();
        case 10: return this.generatePositionProblem();
        case 11: return this.generateSeparationProblem();
        case 12: return this.generateDictionaryOrderProblem();
        default: return this.generateBasicPermutationProblem();
    } }, generateCircularAndGroupProblem: function () { var t = this.getRandomInt(6, 12), n = this.getRandomInt(2, 4), a = this.calculateStirlingNumber(t, n) * this.calculateFactorial(n - 1), c = "有".concat(t, "个人要分成").concat(n, "个小组（每组至少一人），然后这").concat(n, "个小组围成一圈开会。请问共有多少种不同的安排方式？（注：小组内部的人员顺序不考虑，但小组之间的相对位置不同算不同的安排）"), o = "解题提示：这是一个分组和圆排列的综合问题。可以分两步思考：\n1. 首先考虑将".concat(t, "个人分成").concat(n, "个非空小组的方法数（第一类斯特林数）\n2. 然后考虑这").concat(n, "个小组围成一圈的排列数（圆排列）"), e = "解析：\n1. 第一步：将".concat(t, "个人分成").concat(n, "个非空小组，使用第一类斯特林数 S(").concat(t, ",").concat(n, ")\n2. 第二步：").concat(n, "个小组围成一圈，使用圆排列公式 (").concat(n, "-1)!\n3. 根据乘法原理，总的方案数 = S(").concat(t, ",").concat(n, ") × (").concat(n, "-1)! = ").concat(a), r = this.generateOptions(a); return {
        type: "combinedProblem", content: c, options: r, correctOption: r.indexOf(a.toString()), explanation: e, hint: o, params: {
            n: t, m: n
        }
    }; }, generatePermutationWithConstraintsProblem: function () { var t = this.getRandomInt(6, 10), n = this.getRandomName(), a = this.getRandomName(), c = this.getRandomName(), o = this.calculateFactorial(t) - 3 * this.calculateFactorial(t - 2), e = "在".concat(t, "个人排队时，").concat(n, "、").concat(a, "和").concat(c, "三个人都不能相邻。请问共有多少种不同的排队方式？"), r = "解析：\n1. 总的排列数为".concat(t, "!\n2. 如果有两个人相邻，可以看作一个整体，那么相当于处理").concat(t - 1, "个元素的排列\n3. 三个人两两相邻的情况共有3种组合\n4. 因此答案 = ").concat(t, "! - ").concat(t - 1, "! × 3 = ").concat(o), i = this.generateOptions(o); return {
        type: "combinedProblem", content: e, options: i, correctOption: i.indexOf(o.toString()), explanation: r, hint: "解题提示：\n1. 考虑补集思想：用总的排列数减去至少有两个指定的人相邻的情况\n2. 注意要避免重复计算的情况", params: {
            n: t
        }
    }; }, generateMultiStageProblem: function () { var t = this.getRandomInt(4, 6), n = this.getRandomInt(3, 4), a = this.getRandomInt(2, 3), c = this.calculateCombination(t, n), o = this.calculatePermutation(n, a), e = Math.pow(2, n - a), r = c * o * e, i = "在".concat(t, "个人中先选出").concat(n, "个人组成委员会，然后从这").concat(n, "个人中选出").concat(a, "个人分别担任主席、副主席和秘书，剩下的委员要分成两个小组。请问共有多少种不同的安排方法？"), s = "解析：\n1. 第一步：从".concat(t, "人中选").concat(n, "人组成委员会，C(").concat(t, ",").concat(n, ") = ").concat(c, "\n2. 第二步：从").concat(n, "人中选").concat(a, "人担任职务，P(").concat(n, ",").concat(a, ") = ").concat(o, "\n3. 第三步：剩余").concat(n - a, "人分成两组，相当于对每个人选择加入哪个组，2^").concat(n - a, " = ").concat(e, "\n4. 根据乘法原理，总方案数 = ").concat(c, " × ").concat(o, " × ").concat(e, " = ").concat(r), l = this.generateOptions(r); return {
        type: "combinedProblem", content: i, options: l, correctOption: l.indexOf(r.toString()), explanation: s, hint: "解题提示：这是一个多阶段决策问题，可以分步考虑：\n1. 先选出委员会成员\n2. 再安排职务\n3. 最后处理剩余委员的分组", params: {
            n: t, m: n, k: a
        }
    }; }, generateColoringWithConstraintsProblem: function () { var t = this.getRandomInt(4, 6), n = this.getRandomInt(3, 4), a = Math.pow(n, t), c = n * Math.pow(n - 1, t - 2) * (t - 1), o = a - c, e = "有".concat(t, "个格子排成一排，用").concat(n, "种颜色染色，要求任意相邻的三个格子都不能完全相同。请问总共有多少种不同的染色方案？"), r = "解析：\n1. 总的染色方案数为".concat(n, "^").concat(t, " = ").concat(a, "\n2. 对于每个位置i，考虑位置i、i+1、i+2的颜色相同的情况\n3. 使用容斥原理避免重复计算\n4. 最终答案 = ").concat(a, " - ").concat(c, " = ").concat(o), i = this.generateOptions(o); return {
        type: "combinedProblem", content: e, options: i, correctOption: i.indexOf(o.toString()), explanation: r, hint: "解题提示：\n1. 考虑补集：用总的方案数减去不合要求的方案数\n2. 注意相邻三个格子的约束条件\n3. 使用容斥原理处理重复计算的情况", params: {
            n: t, m: n
        }
    }; }, generateComplexArrangementProblem: function () { var t = this.getRandomInt(5, 8), n = this.getRandomInt(3, 4), a = this.calculateCombination(t, n), c = this.calculateFactorial(n), o = this.calculateFactorial(t - n), e = a * c * o, r = "在一个班级中有".concat(t, "个学生，需要安排一个节目表演。要求从中选出").concat(n, "个人扮演男主角，其余人扮演女主角。所有人要排成一排，要求所有男主角必须站在一起。请问共有多少种不同的安排方法？"), i = "解析：\n1. 第一步：选择".concat(n, "个人扮演男主角，C(").concat(t, ",").concat(n, ") = ").concat(a, "\n2. 第二步：安排男主角们的内部顺序，").concat(n, "! = ").concat(c, "\n3. 第三步：安排女主角们的顺序，").concat(t - n, "! = ").concat(o, "\n4. 根据乘法原理，总方案数 = ").concat(a, " × ").concat(c, " × ").concat(o, " = ").concat(e), s = this.generateOptions(e); return {
        type: "combinedProblem", content: r, options: s, correctOption: s.indexOf(e.toString()), explanation: i, hint: "解题提示：这是一个复杂的安排问题，可以分步考虑：\n1. 先选择扮演男主角的学生\n2. 确定男主角们的内部顺序\n3. 将男主角们作为一个整体，考虑与其他人的排列", params: {
            n: t, m: n
        }
    }; }, generateOrderedGroupingProblem: function () { var t = this.getRandomInt(6, 10), n = this.getRandomInt(2, 3), a = this.getRandomInt(2, 3), c = t - n - a, o = this.calculateCombination(t, n) * this.calculateCombination(t - n, a), e = "在".concat(t, "个人中，需要按照能力水平分成三个等级的小组。要求第一组").concat(n, "人，第二组").concat(a, "人，其余").concat(c, "人分在第三组。请问共有多少种不同的分组方案？（注：只考虑每组有哪些人，不考虑组内顺序）"), r = "解析：\n1. 第一步：从".concat(t, "人中选").concat(n, "人作为第一组，C(").concat(t, ",").concat(n, ") = ").concat(this.calculateCombination(t, n), "\n2. 第二步：从剩下的").concat(t - n, "人中选").concat(a, "人作为第二组，C(").concat(t - n, ",").concat(a, ") = ").concat(this.calculateCombination(t - n, a), "\n3. 最后").concat(c, "人自动成为第三组，不需要再选\n4. 根据乘法原理，总方案数 = ").concat(this.calculateCombination(t, n), " × ").concat(this.calculateCombination(t - n, a), " = ").concat(o), i = this.generateOptions(o); return {
        type: "combinedProblem", content: e, options: i, correctOption: i.indexOf(o.toString()), explanation: r, hint: "解题提示：\n1. 这是一个有序分组问题，需要按顺序进行分组\n2. 可以分步进行：\n   - 先从n人中选m1人作为第一组\n   - 再从剩下的人中选m2人作为第二组\n   - 剩下的自动成为第三组\n3. 使用组合数公式，注意是组合而非排列", params: {
            n: t, m1: n, m2: a
        }
    }; }, generateMultiConstraintProblem: function () { var t = this.getRandomInt(6, 9), n = this.getRandomName(), a = this.getRandomName(), c = this.getRandomName(), o = this.calculateFactorial(t), e = 2 * this.calculateFactorial(t - 2), r = 2 * this.calculateFactorial(t - 2), i = o - e - r, s = "".concat(t, "个人排成一排，其中").concat(n, "不能在队伍的首尾，").concat(a, "和").concat(c, "不能相邻。请问共有多少种不同的排队方式？"), l = "解析：\n1. 总排列数为".concat(t, "!\n2. ").concat(n, "在首尾的情况：\n   - 在第一位：(n-1)!\n   - 在最后一位：(n-1)!\n   - 共2(n-1)! = ").concat(e, "种\n3. ").concat(a, "和").concat(c, "相邻的情况：\n   - 看作一个整体，共(n-1)! × 2 = ").concat(r, "种\n4. 最终答案 = ").concat(t, "! - ").concat(e, " - ").concat(r, " = ").concat(i), m = this.generateOptions(i); return {
        type: "combinedProblem", content: s, options: m, correctOption: m.indexOf(i.toString()), explanation: l, hint: "解题提示：\n1. 这是一个多重约束的排列问题\n2. 可以使用容斥原理：\n   - 先计算总的排列数\n   - 减去不满足第一个条件的情况\n   - 减去不满足第二个条件的情况\n   - 注意是否存在重复减去的情况", params: {
            n: t
        }
    }; }, generateHybridPermutationProblem: function () { var t = this.getRandomInt(4, 6), n = this.getRandomInt(4, 6), a = this.getRandomInt(2, 3), c = t + n - a + 1, o = this.calculateFactorial(a) * this.calculateFactorial(c) / 2, e = "有".concat(t, "个男生和").concat(n, "个女生要排成一排，其中").concat(a, "个男生必须站在一起，且要求男女生交替站位（允许以男生或女生开始）。请问共有多少种不同的排列方式？"), r = "解题提示：\n1. 这是一个混合约束的排列问题\n2. 分步处理：\n   - 先处理必须相邻的".concat(a, "个男生，将他们看作一个整体\n   - 然后考虑男女生交替的要求\n   - 注意排列可以从男生或女生开始"), i = "解析：\n1. 首先，".concat(a, "个必须相邻的男生内部有").concat(a, "!种排列方式\n2. 将这").concat(a, "个男生看作一个整体后：\n   - 实际上是在排列").concat(t - a + 1, "个男生单位和").concat(n, "个女生\n   - 由于要求交替，且可以从男生或女生开始\n   - 总方案数需要除以2\n3. 最终答案 = ").concat(a, "! × (").concat(c, ")! ÷ 2 = ").concat(o), s = this.generateOptions(o); return {
        type: "combinedProblem", content: e, options: s, correctOption: s.indexOf(o.toString()), explanation: i, hint: r, params: {
            n: t, m: n, k: a
        }
    }; }, generatePathCountingProblem: function () { var t = this.getRandomInt(2, 5), n = this.getRandomInt(2, 5), a = this.calculateCombination(t + n, t), c = ["在一个".concat(t, "×").concat(n, "的方格图中，从左下角走到右上角，每次只能向右或向上走一步，请问共有多少种不同的路径？"), "小明要从A点到B点，向东走".concat(t, "个街区，向北走").concat(n, "个街区，请问共有多少种不同的走法？"), "在".concat(t + n, "个字符中，有").concat(t, "个'R'（表示向右）和").concat(n, "个'U'（表示向上），将它们排列成不同的序列，每个序列代表一条路径，请问共有多少种不同的序列？")], o = c[Math.floor(Math.random() * c.length)], e = "解题提示：\n1. 这是一个路径计数问题\n2. 每条路径都需要向右走".concat(t, "步，向上走").concat(n, "步\n3. 实质是求这").concat(t + n, "步中选择哪").concat(t, "步向右走\n4. 使用组合数公式：C(m+n,m)"), r = "解析：\n1. 总共需要走".concat(t + n, "步，其中：\n   - 必须向右走").concat(t, "步\n   - 必须向上走").concat(n, "步\n2. 问题转化为在").concat(t + n, "个位置中选择").concat(t, '个位置放置"向右"\n3. 这是一个组合问题，使用公式C(').concat(t + n, ",").concat(t, ")\n4. 代入计算：C(").concat(t + n, ",").concat(t, ") = ").concat(a, "\n5. 验证：每种选择都对应一条唯一的路径，且所有可能的路径都被包含"), i = this.generateOptions(a); return {
        type: "pathCounting", content: o, options: i, correctOption: i.indexOf(a.toString()), explanation: r, hint: e, params: {
            m: t, n: n
        }
    }; }, generateMultisetPermutationProblem: function () { var t = this.getRandomInt(6, 10), n = this.getRandomInt(2, 4), a = this.getRandomInt(2, 4), c = t - n - a, o = this.calculateFactorial(t) / (this.calculateFactorial(n) * this.calculateFactorial(a) * this.calculateFactorial(c)), e = ["有".concat(n, "个红球、").concat(a, "个蓝球和").concat(c, "个白球，将它们排成一排，请问有多少种不同的排列方式？"), "在单词中有".concat(n, "个A、").concat(a, "个B和").concat(c, "个C，将这些字母排列成不同的序列，共有多少种不同的排法？"), "".concat(t, "个小朋友中有").concat(n, "个戴红帽子、").concat(a, "个戴蓝帽子、").concat(c, "个戴白帽子，排成一排合影，请问有多少种不同的排列方式？")], r = e[Math.floor(Math.random() * e.length)], i = "解题提示：\n1. 这是一个多重集合排列问题\n2. 总共有".concat(t, "个元素，但有重复元素：\n   - ").concat(n, "个相同的第一类元素\n   - ").concat(a, "个相同的第二类元素\n   - ").concat(c, "个相同的第三类元素\n3. 使用公式：n!/(k1!*k2!*k3!)"), s = "解析：\n1. 如果所有元素都不同，排列数为".concat(t, "!\n2. 但由于有重复元素：\n   - ").concat(n, "个相同元素，需要除以").concat(n, "!\n   - ").concat(a, "个相同元素，需要除以").concat(a, "!\n   - ").concat(c, "个相同元素，需要除以").concat(c, "!\n3. 最终公式：").concat(t, "!/(").concat(n, "!*").concat(a, "!*").concat(c, "!)\n4. 代入计算得：").concat(o), l = this.generateOptions(o); return {
        type: "multisetPermutation", content: r, options: l, correctOption: l.indexOf(o.toString()), explanation: s, hint: i, params: {
            total: t, type1Count: n, type2Count: a, type3Count: c
        }
    }; }, generateGeometricProblem: function () { if ("polygon" === (Math.random() > .5 ? "polygon" : "lattice")) {
        var t = this.getRandomInt(6, 10), n = this.calculateCombination(t, 3), a = "在一个正".concat(t, "边形中，选择三个顶点组成一个三角形，请问有多少种不同的选择方法？（注：只要选择的三个顶点不同，就算作不同的三角形）"), c = "解题提示：\n1. 这是一个几何组合问题\n2. 需要从".concat(t, "个顶点中选择3个顶点\n3. 顶点的选择顺序不影响三角形的形状\n4. 使用组合数公式：C(n,3)"), o = "解析：\n1. 问题转化为从".concat(t, "个顶点中选择3个顶点的组合数\n2. 由于顺序不影响结果，使用组合数公式\n3. C(").concat(t, ",3) = ").concat(t, "!/[3!(").concat(t, "-3)!]\n4. 代入计算：").concat(n, "\n5. 验证：\n   - 每种选择都对应一个不同的三角形\n   - 不同的选择必定形成不同的三角形"), e = this.generateOptions(n);
        return {
            type: "geometricPolygon", content: a, options: e, correctOption: e.indexOf(n.toString()), explanation: o, hint: c, params: {
                n: t
            }
        };
    } var r = this.getRandomInt(3, 5), i = this.getRandomInt(3, 5), s = this.calculateCombination(r + i, r), l = "在一个".concat(r, "×").concat(i, "的方格纸上，从左下角(0,0)出发到右上角(").concat(r, ",").concat(i, ")，每次只能向右或向上走一步，请问有多少种不同的最短路径？"), m = "解题提示：\n1. 这是一个网格路径计数问题\n2. 最短路径需要：\n   - 向右走".concat(r, "步\n   - 向上走").concat(i, "步\n3. 路径总长度固定为").concat(r + i, "步\n4. 实质是求在").concat(r + i, "步中选择哪").concat(r, "步向右走"), h = "解析：\n1. 任意最短路径都需要：\n   - 向右走".concat(r, "步\n   - 向上走").concat(i, "步\n2. 总步数为").concat(r + i, "步\n3. 问题转化为在").concat(r + i, "步中选择").concat(r, "步用来向右走\n4. 使用组合数公式：C(").concat(r + i, ",").concat(r, ")\n5. 代入计算得：").concat(s), u = this.generateOptions(s); return {
        type: "geometricLattice", content: l, options: u, correctOption: u.indexOf(s.toString()), explanation: h, hint: m, params: {
            m: r, n: i
        }
    }; }, calculateStirlingNumber: function (t, n) { return t === n ? 1 : 0 === n || n > t ? 0 : 1 === n ? this.calculateFactorial(t - 1) : (t - 1) * this.calculateStirlingNumber(t - 1, n) + this.calculateStirlingNumber(t - 1, n - 1); }, getRandomBookName: function () { var t = ["数学之美", "时间简史", "人类简史", "万物简史", "三体", "围城", "红楼梦", "西游记", "算法导论", "哈利波特"]; return t[Math.floor(Math.random() * t.length)]; }, generateOptions: function (t) { for (var n = [t.toString()]; n.length < 4;) {
        var a = void 0;
        if (t <= 10)
            a = this.getRandomInt(1, 20);
        else if (t <= 100) {
            var c = Math.max(1, Math.floor(.5 * t)), o = Math.ceil(1.5 * t);
            a = this.getRandomInt(c, o);
        }
        else if (t <= 1e3) {
            var e = Math.max(1, Math.floor(.7 * t)), r = Math.ceil(1.3 * t);
            a = this.getRandomInt(e, r);
        }
        else {
            var i = Math.max(1, Math.floor(.8 * t)), s = Math.ceil(1.2 * t);
            a = this.getRandomInt(i, s);
        }
        a === t || n.includes(a.toString()) || n.push(a.toString());
    } return this.shuffleArray(n); }, shuffleArray: function (t) { for (var n = t.length - 1; n > 0; n--) {
        var a = Math.floor(Math.random() * (n + 1)), c = [t[a], t[n]];
        t[n] = c[0], t[a] = c[1];
    } return t; }, calculatePermutation: function (t, n) { if (t < n)
        return 0; for (var a = 1, c = t - n + 1; c <= t; c++)
        a *= c; return a; }, calculateCombination: function (t, n) { if (t < n)
        return 0; n > t - n && (n = t - n); for (var a = 1, c = 1; c <= n; c++)
        a = a * (t - c + 1) / c; return Math.round(a); }, calculateFactorial: function (t) { if (t <= 1)
        return 1; for (var n = 1, a = 2; a <= t; a++)
        n *= a; return n; }, getRandomInt: function (t, n) { return Math.floor(Math.random() * (n - t + 1)) + t; }, getRandomName: function () { return a[Math.floor(Math.random() * a.length)]; }, getRandomItem: function (t) { return t[Math.floor(Math.random() * t.length)]; }, getRandomRole: function () { var t = ["学生", "老师", "工人", "医生", "工程师", "科学家", "艺术家", "运动员"]; return t[Math.floor(Math.random() * t.length)]; }, selectOption: function (t) { if (!this.data.showResult) {
        var n = t.currentTarget.dataset.index;
        this.setData({
            selectedOption: n
        });
    } }, showHint: function () { this.setData({
        showHintCard: !0
    }); }, closeHint: function () { this.setData({
        showHintCard: !1
    }); }, checkAnswer: function () { if (null !== this.data.selectedOption) {
        var t = this.data.selectedOption === this.data.currentProblem.correctOption;
        this.setData({
            showResult: !0, isCorrect: t
        });
    }
    else
        wx.showToast({
            title: "请选择答案", icon: "none"
        }); }, nextProblem: function () { var t = this.data.currentProblemIndex + 1; t >= this.data.problems.length ? this.generateProblems() : this.setData({
        currentProblemIndex: t, currentProblem: this.data.problems[t], selectedOption: null, showResult: !1, isCorrect: null, showHintCard: !1
    }); }, generateProbabilityProblem: function () { if ("selection" === (Math.random() > .5 ? "selection" : "arrangement")) {
        for (var t = this.getRandomInt(30, 50), n = this.getRandomInt(10, 20), a = this.getRandomInt(8, 15), c = this.getRandomInt(3, 5), o = this.calculateCombination(n, 2) * this.calculateCombination(a, 1) * this.calculateCombination(t - n - a, c - 3), e = this.calculateCombination(t, c), r = o / e, i = Math.round(1e3 * r) / 1e3, s = "在一个装有".concat(t, "个球的箱子中，有").concat(n, "个红球、").concat(a, "个蓝球，其余是白球。随机取出").concat(c, "个球，求恰好取出2个红球和1个蓝球的概率。（结果四舍五入到小数点后3位）"), l = "解析：\n1. 分子计算：\n   - 选2个红球的方法数：C(".concat(n, ",2) = ").concat(this.calculateCombination(n, 2), "\n   - 选1个蓝球的方法数：C(").concat(a, ",1) = ").concat(this.calculateCombination(a, 1), "\n   - 选剩余球的方法数：C(").concat(t - n - a, ",").concat(c - 3, ") = ").concat(this.calculateCombination(t - n - a, c - 3), "\n2. 分母计算：\n   - 总的选择方法数：C(").concat(t, ",").concat(c, ") = ").concat(e, "\n3. 概率 = ").concat(o, "/").concat(e, " ≈ ").concat(i), m = [i.toString()]; m.length < 4;) {
            var h = .2 * (Math.random() - .5), u = Math.max(0, Math.min(1, i + h)), g = Math.round(1e3 * u) / 1e3;
            m.includes(g.toString()) || m.push(g.toString());
        }
        return {
            type: "probabilitySelection", content: s, options: this.shuffleArray(m), correctOption: m.indexOf(i.toString()), explanation: l, hint: "解题提示：\n1. 这是一个概率与组合问题\n2. 分子：选择2个红球、1个蓝球和其他球的方案数\n3. 分母：总的选择方案数\n4. 使用组合数公式计算分子和分母", params: {
                total: t, red: n, blue: a, select: c
            }
        };
    } for (var p = this.getRandomInt(6, 10), d = this.getRandomInt(2, 4), f = this.calculateDerangement(d), b = this.calculateFactorial(p - d), P = this.calculateFactorial(p), O = f * b / P, R = Math.round(1e3 * O) / 1e3, M = "".concat(p, "个人随机排队，其中有").concat(d, "个人各自都有一个特定的位置，求这").concat(d, "个人恰好都不在自己特定位置上的概率。（结果四舍五入到小数点后3位）"), y = "解题提示：\n1. 这是一个错位排列与概率的结合问题\n2. 分子：".concat(d, "个人的错位排列数 × 剩余人的排列数\n3. 分母：总的排列数\n4. 使用错位排列公式计算"), C = "解析：\n1. 分子计算：\n   - ".concat(d, "个人的错位排列数：D(").concat(d, ") = ").concat(f, "\n   - 剩余").concat(p - d, "个人的排列数：").concat(p - d, "! = ").concat(b, "\n2. 分母计算：\n   - 总的排列数：").concat(p, "! = ").concat(P, "\n3. 概率 = (").concat(f, " × ").concat(b, ")/").concat(P, " ≈ ").concat(R), x = [R.toString()]; x.length < 4;) {
        var I = .2 * (Math.random() - .5), v = Math.max(0, Math.min(1, R + I)), S = Math.round(1e3 * v) / 1e3;
        x.includes(S.toString()) || x.push(S.toString());
    } return {
        type: "probabilityArrangement", content: M, options: this.shuffleArray(x), correctOption: x.indexOf(R.toString()), explanation: C, hint: y, params: {
            n: p, m: d
        }
    }; }, calculateDerangement: function (t) { if (t <= 1)
        return 0; if (2 === t)
        return 1; var n = new Array(t + 1).fill(0); n[2] = 1; for (var a = 3; a <= t; a++)
        n[a] = (a - 1) * (n[a - 1] + n[a - 2]); return n[t]; }, generatePositionProblem: function () { var t = this, n = this.getRandomInt(6, 10), a = this.getRandomInt(2, 4), c = Array.from({
        length: a
    }, (function () { return t.getRandomInt(1, n); })), e = Array.from({
        length: a
    }, (function () { return t.getRandomName(); })), r = this.calculateFactorial(n - a), i = "在".concat(n, "个人排队时，要求").concat(e.map((function (t, n) { return t + "必须在第" + c[n] + "位"; })).join("，"), "。请问共有多少种不同的排队方式？"), s = "解题提示：\n1. 这是一个定位问题，需要先处理特定位置\n2. ".concat(a, "个特定位置已经确定\n3. 只需要考虑剩余").concat(n - a, "个位置的排列"), l = "解析：\n1. ".concat(e.join("、"), "的位置已经固定\n2. 只需要安排剩余").concat(n - a, "个人的位置\n3. 剩余位置的排列数为(").concat(n - a, ")! = ").concat(r, "\n4. 验证：\n   - 特定位置已被占用\n   - 剩余位置可以任意排列"), m = this.generateOptions(r); return {
        type: "positionProblem", content: i, options: m, correctOption: m.indexOf(r.toString()), explanation: l, hint: s, params: {
            n: n, m: a, positions: c, names: e
        }, strategy: o()
    }; }, generateSeparationProblem: function () { var t = this, n = this.getRandomInt(6, 10), a = this.getRandomInt(2, 3), c = this.getRandomInt(2, 3), o = this.calculateFactorial(n), r = this.calculateFactorial(n - a) * this.calculateCombination(n - c + 1, 2) * a * (a - 1) / 2, i = o - r, s = Array.from({
        length: a
    }, (function () { return t.getRandomName(); })), l = "".concat(n, "个人排成一排，要求").concat(s.join("、"), "之间的距离不少于").concat(c, "个位置。请问共有多少种不同的排队方式？"), m = "解析：\n1. 总的排列数为".concat(n, "!\n2. 减去不满足距离要求的情况：\n   - 任意两个特定元素之间距离小于").concat(c, "的情况\n   - 使用容斥原理计算\n3. 最终答案 = ").concat(o, " - ").concat(r, " = ").concat(i), h = this.generateOptions(i); return {
        type: "separationProblem", content: l, options: h, correctOption: h.indexOf(i.toString()), explanation: m, hint: "解题提示：\n1. 这是一个相离问题，需要保证特定元素之间的最小距离\n2. 可以使用插空法，先确定特定元素的位置\n3. 注意检查是否满足距离要求", params: {
            n: n, k: a, d: c, names: s
        }, strategy: e()
    }; }, generateDictionaryOrderProblem: function () { var t = this.getRandomInt(3, 5), n = this.getRandomInt(1, this.calculateFactorial(t)), a = Array.from({
        length: t
    }, (function (t, n) { return n + 1; })), c = this.findKthPermutation(a, n), o = n, e = "在数字".concat(a.join(""), "的所有升序排列中，").concat(c.join(""), "是第几个排列？"), i = "解析：\n1. 对于".concat(t, "位数字，共有").concat(t, "!种排列\n2. 从左到右逐位分析：\n   ").concat(this.generateDictionaryExplanation(c, a), "\n3. 因此").concat(c.join(""), "是第").concat(n, "个排列"), s = this.generateOptions(o); return {
        type: "dictionaryOrderProblem", content: e, options: s, correctOption: s.indexOf(o.toString()), explanation: i, hint: "解题提示：\n1. 这是一个字典序问题\n2. 可以通过分析每一位的可能性\n3. 使用阶乘系统计算排列的顺序", params: {
            n: t, k: n, digits: a, targetPermutation: c
        }, strategy: r()
    }; }, findKthPermutation: function (n, a) { for (var c = n.length, o = [], e = [1], r = 1; r < c; r++)
        e[r] = e[r - 1] * r; a -= 1; for (var i = t(n), s = c - 1; s >= 0; s--) {
        var l = Math.floor(a / e[s]);
        a %= e[s], o.push(i[l]), i.splice(l, 1);
    } return o; }, generateDictionaryExplanation: function (n, a) { for (var c = "", o = t(a), e = 1, r = 0; r < n.length; r++) {
        var i = n[r], s = o.indexOf(i), l = s * this.calculateFactorial(o.length - 1);
        c += "\n   第".concat(e, "位是").concat(i, "，比它小的数字有").concat(s, "个，贡献").concat(l, "个排列"), o.splice(s, 1), e++;
    } return c; }
});
