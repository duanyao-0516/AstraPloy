package astraploy.quantity

import kotlin.math.floor

internal fun QuantityGenerator.basicPermutation(): QuantityQuestion {
    val population = draw(5, 15)
    val positions = draw(2, minOf(5, population))
    val answer = permutations(population, positions)
    val variants = listOf(
            "小明是学生会主席，要从${population}名候选人中选出${positions}人担任不同部门的部长。如果每个部门的职责都不同，请问他有多少种不同的选择方案？",
            "春游时，老师要从${population}名同学中选${positions}人依次表演才艺。假设每个同学都有不同的才艺，那么节目单的编排方式有多少种？",
            "某公司举办年会，需要从${population}位员工中选出${positions}人上台领奖，领奖顺序按照奖项的重要程度排序。请问一共有多少种不同的领奖方案？",
            "${name()}家的书架上有${population}本不同的${book()}系列图书，准备选择其中${positions}本按顺序推荐给朋友。请问可以有多少种不同的推荐方案？",
            "某选秀节目有${population}位选手，需要评选出一等奖、二等奖和三等奖共${positions}个奖项（每人最多获得一个奖项）。请问最终的获奖名单有多少种可能的排列方式？"
        )
    val content = pick(variants)
    val explanation = "解析：这是一个排列问题。\n1. 首先，我们需要从${population}个人中选出${positions}个人\n2. 由于每个位置的职责/顺序都不同，所以需要考虑排列顺序\n3. 使用排列公式：P(n,m) = n!/(n-m)!\n4. 代入数据：P(${population},${positions}) = ${population}!/(${population}-${positions})! = ${answer}"
    return QuantityQuestion(
        type = "basicPermutation",
        content = content,
        options = options(answer),
        correctOption = options(answer).indexOf(answer.toString()),
        explanation = explanation,
        hint = "解题提示：\n1. 这是一个需要考虑顺序的选择问题\n2. 每个位置的要求都不同，因此是排列问题\n3. 使用排列公式：P(n,m) = n!/(n-m)!",
    )
}

internal fun QuantityGenerator.basicCombination(): QuantityQuestion {
    val population = draw(5, 15)
    val selections = draw(2, minOf(5, population))
    val answer = combinations(population, selections)
    val variants = listOf(
            "班级要组织一次读书会，${name()}想从自己的${population}本藏书中选出${selections}本作为推荐书目。如果不考虑推荐顺序，请问有多少种不同的选择方案？",
            "学校准备了${population}种不同的体育器材，现在需要挑选${selections}种放入器材室。如果只关心有哪些器材，不考虑摆放顺序，请问有多少种不同的选择方式？",
            "${name()}的妈妈买了${population}种不同口味的月饼，准备挑选${selections}种装盒送给邻居。如果不考虑月饼在盒子中的摆放位置，请问有多少种不同的选择方案？",
            "某美食节上有${population}个不同的小吃摊位，${name()}计划尝试其中的${selections}个。如果不在意品尝的顺序，请问有多少种不同的选择组合？",
            "学校要从${population}名优秀学生中选出${selections}人参加一个集体荣誉奖项的评选。如果获奖学生是作为一个团体，不分排名，请问有多少种不同的获奖团队组合？"
        )
    val content = pick(variants)
    val explanation = "解析：这是一个组合问题。\n1. 我们需要从${population}个中选择${selections}个\n2. 由于不考虑顺序，所以使用组合公式\n3. 组合公式：C(n,m) = n!/[m!(n-m)!]\n4. 代入数据：C(${population},${selections}) = ${population}!/[${selections}!(${population}-${selections})!] = ${answer}"
    return QuantityQuestion(
        type = "basicCombination",
        content = content,
        options = options(answer),
        correctOption = options(answer).indexOf(answer.toString()),
        explanation = explanation,
        hint = "解题提示：\n1. 这是一个不需要考虑顺序的选择问题\n2. 只关心是否被选中，不关心选择的顺序\n3. 使用组合公式：C(n,m) = n!/[m!(n-m)!]",
    )
}

internal fun QuantityGenerator.circularPermutation(): QuantityQuestion {
    val population = draw(4, 10)
    val answer = factorial((population - 1))
    val variants = listOf(
            "某公司组织团建活动，${population}名同事要围成一圈玩游戏。如果只考虑相邻关系（即每个人左右两边的人不变就算相同的排列），请问有多少种不同的坐位安排方式？",
            "${population}个好朋友准备一起吃火锅，要围着圆形餐桌就座。如果认为每个人左右两边的人不变就是相同的座位安排，请问总共有多少种不同的就座方案？",
            "幼儿园老师带着${population}个小朋友玩\"传花游戏\"，小朋友们围成一圈。如果只关心每个小朋友相邻的玩伴是谁，请问有多少种不同的站位方式？",
            "${population}个人要参加一个圆桌讨论会，大家围着圆桌就座。如果旋转后的座位安排被视为相同的方案，请问有多少种本质不同的座位安排？",
            "在一个圆形广场上，要摆放${population}盏造型不同的花灯。如果旋转后的摆放方式被认为是相同的布置，请问有多少种不同的摆放方案？"
        )
    val content = pick(variants)
    val explanation = "解析：这是一个圆排列问题。\n1. 在圆排列中，旋转后的排列被视为相同的排列\n2. ${population}个元素的圆排列数等于(n-1)!\n3. 代入数据：(${population}-1)! = ${answer}\n4. 这比普通的排列数少，因为把一个排列旋转n次被视为同一种排列"
    return QuantityQuestion(
        type = "circularPermutation",
        content = content,
        options = options(answer),
        correctOption = options(answer).indexOf(answer.toString()),
        explanation = explanation,
        hint = "解题提示：\n1. 圆排列问题中，旋转后的排列被视为相同\n2. 可以固定一个元素的位置，然后排列其他元素\n3. 因此公式是(n-1)!",
    )
}

internal fun QuantityGenerator.repeatedPermutation(): QuantityQuestion {
    val elements = draw(3, 7)
    val positions = draw(2, 4)
    val answer = power(elements, positions)
    val variants = listOf(
            "用${elements}种不同颜色的小球，每种颜色的小球有无数个，从中取${positions}个小球排成一排，有多少种不同的排法？",
            "从${elements}个数字中可以重复选取地选择${positions}个数字排成一排，有多少种不同的排法？",
            "有${positions}个位置，每个位置可以放${elements}种不同的物品，共有多少种不同的放置方法？"
        )
    val content = pick(variants)
    val choices = options(answer)
    val explanation = "这是一个重复排列问题，从${elements}种不同元素中可以重复选取，选${positions}个元素排成一排的方法数为：n^m\n代入数据：${elements}^${positions} = ${answer}"
    return QuantityQuestion(
        type = "repeatedPermutation",
        content = content,
        options = choices,
        correctOption = choices.indexOf(answer.toString()),
        explanation = explanation,
        hint = "解题提示：重复排列问题中，由于每种元素可以重复使用，因此每个位置上都有n种可能，总共有m个位置，所以答案是n^m。",
    )
}

internal fun QuantityGenerator.averageGrouping(): QuantityQuestion {
    val variant = floor((3 * random())).toInt()
    if ((0 == variant)) {
        val groups = draw(2, 4)
        val groupSize = draw(2, 4)
        val total = (groups * groupSize)
        val distinct = (random() > 0.5)
        val answer = if (distinct) (factorial(total) / power(factorial(groupSize), groups)) else (factorial(total) / (power(factorial(groupSize), groups) * factorial(groups)))
        val variants = if (distinct) listOf(
            "将${total}个不同的${fruit()}平均分给${groups}个不同的班级，每个班级${groupSize}个，有多少种不同的分法？",
            "把${total}本不同的书分成${groups}组，每组${groupSize}本，分给${groups}个不同的学生，有多少种不同的分组方法？",
            "${total}名学生要平均分成${groups}个不同的小组，每组${groupSize}人，有多少种不同的分组方案？"
        ) else listOf(
            "将${total}个不同的${fruit()}平均分成${groups}堆，每堆${groupSize}个，有多少种不同的分法？",
            "把${total}本不同的书分成${groups}组，每组${groupSize}本，放在${groups}个相同的书架上，有多少种不同的分组方法？",
            "${total}名学生要平均分成${groups}个相同的小组，每组${groupSize}人，有多少种不同的分组方案？"
        )
        val content = pick(variants)
        val explanation = if (distinct) "解析：这是一个平均分组问题（组不同）\n1. 总共有${total}个不同的元素要平均分成${groups}个不同的组\n2. 每组必须恰好有${groupSize}个元素\n3. 由于组是不同的，使用公式：n! / (k!)^m\n   - n!表示总的排列数\n   - 每组内部的k!种排列都算作一种情况，所以要除以(k!)^m\n4. 代入数据：${total}! / (${groupSize}!)^${groups} = ${answer}\n5. 验证：\n   - 每组都有相同数量的元素\n   - 考虑了组的不同\n   - 不考虑组内顺序" else "解析：这是一个平均分组问题（组相同）\n1. 总共有${total}个不同的元素要平均分成${groups}个相同的组\n2. 每组必须恰好有${groupSize}个元素\n3. 由于组是相同的，使用公式：n! / ((k!)^m × m!)\n   - n!表示总的排列数\n   - 每组内部的k!种排列都算作一种情况，所以要除以(k!)^m\n   - 组之间可以互换，所以还要除以m!\n4. 代入数据：${total}! / ((${groupSize}!)^${groups} × ${groups}!) = ${answer}\n5. 验证：\n   - 每组都有相同数量的元素\n   - 不考虑组的不同\n   - 不考虑组内顺序"
        val choices = options(answer)
        return QuantityQuestion(
            type = "averageGrouping",
            content = content,
            options = choices,
            correctOption = choices.indexOf(answer.toString()),
            explanation = explanation,
            hint = "解题提示：\n1. 这是一个平均分组问题，每组元素个数相等\n2. 关键是要判断组是否不同：\n   - 如果组不同，公式是：n! / (k!)^m\n   - 如果组相同，公式是：n! / ((k!)^m × m!)\n3. 注意：\n   - n是总元素个数\n   - m是组数\n   - k是每组元素个数\n   - 组内元素顺序不考虑",
        )
    }
    if ((1 == variant)) {
        val elements = draw(6, 10)
        val groupCount = draw(2, 4)
        val partitions = stirling(elements, groupCount)
        val narratives = listOf(
            "将${elements}个不同的${fruit()}分成${groupCount}组，每组至少有一个，有多少种不同的分法？",
            "${elements}名学生要分成${groupCount}个学习小组，要求每组至少有一人，有多少种不同的分组方案？",
            "把${elements}本不同的书分成${groupCount}摞，每摞至少要有一本，有多少种不同的分法？"
        )
        val text = pick(narratives)
        val solution = "解析：这是一个不平均分组问题\n1. 总共有${elements}个不同的元素要分成${groupCount}组\n2. 每组至少要有1个元素，但不要求每组元素个数相等\n3. 这种情况下使用第一类斯特林数S(n,m)\n4. 第一类斯特林数的性质：\n   - S(n,1) = 1\n   - S(n,n) = 1\n   - S(n,m) = (n-1)×S(n-1,m) + S(n-1,m-1)\n5. 计算得：S(${elements},${groupCount}) = ${partitions}\n6. 验证：\n   - 每组至少有一个元素\n   - 考虑了元素的不同\n   - 考虑了组的不同"
        val hint = "解题提示：\n1. 这是一个不平均分组问题\n2. 特点：\n   - 组数固定为${groupCount}组\n   - 每组至少有1个元素\n   - 不要求每组元素个数相等\n3. 使用第一类斯特林数S(n,m)求解\n4. 注意：\n   - 元素是不同的\n   - 组是不同的\n   - 只关心元素的分配，不关心组内顺序"
        val options = options(partitions)
        return QuantityQuestion(
            type = "averageGrouping",
            content = text,
            options = options,
            correctOption = options.indexOf(partitions.toString()),
            explanation = solution,
            hint = hint,
        )
    }
    val population = draw(8, 12)
    val size = draw(2, 4)
    val groups = (population / size)
    val remainder = (population - (groups * size))
    val grouping = (factorial((population - remainder)) / (power(factorial(size), groups) * factorial(groups)))
    val selection = combinations(population, remainder)
    val answer = (grouping * selection)
    val variants = listOf(
            "在${population}名学生中，要先选出${remainder}人作为机动人员，剩下的人平均分成${groups}组，每组${size}人，有多少种不同的分配方案？",
            "有${population}本不同的书，先挑出${remainder}本放在展示架上，剩下的平均分成${groups}摞，每摞${size}本，有多少种不同的分法？",
            "将${population}个不同的${fruit()}分配，先取出${remainder}个单独放置，剩下的平均分成${groups}组，每组${size}个，有多少种不同的分法？"
        )
    val content = pick(variants)
    val explanation = "解析：这是一个部分平均分组问题\n1. 总共有${population}个不同的元素，分两步处理：\n   - 第一步：选出${remainder}个元素单独放置\n   - 第二步：剩下的${(population - remainder)}个元素平均分成${groups}组，每组${size}个\n2. 第一步计算：C(${population},${remainder}) = ${selection}\n3. 第二步计算：(${(population - remainder)})! / ((${size}!)^${groups} × ${groups}!) = ${grouping}\n4. 根据乘法原理，总方案数 = ${selection} × ${grouping} = ${answer}\n5. 验证：\n   - 考虑了单独元素的选择\n   - 考虑了剩余元素的平均分组\n   - 不考虑平均分组中组的顺序和组内顺序"
    val choices = options(answer)
    return QuantityQuestion(
        type = "averageGrouping",
        content = content,
        options = choices,
        correctOption = choices.indexOf(answer.toString()),
        explanation = explanation,
        hint = "解题提示：\n1. 这是一个部分平均分组问题\n2. 需要分两步考虑：\n   - 先选出单独的元素\n   - 再对剩余元素进行平均分组\n3. 注意：\n   - 单独元素的选择使用组合数\n   - 平均分组部分使用平均分组公式\n   - 最后使用乘法原理",
    )
}

internal fun QuantityGenerator.fixedPositionPermutation(): QuantityQuestion {
    val population = draw(5, 10)
    val selected = draw(2, 4)
    val reversible = random() > 0.5
    val orders = if (reversible) 2 else 1
    val answer = factorial(population) / factorial(selected) * orders
    val names = MutableList(selected) { name() }
    val variants = if (reversible) listOf(
            "在${population}个人排队时，要求${names.joinToString("、")}这${selected}个人必须按照给定顺序或相反顺序排列（即${names.joinToString("→")}或${names.apply { reverse() }.joinToString("→")}），其他人位置不限。请问共有多少种不同的排队方式？",
            "${population}本书排列在书架上，其中${names.map { "《${it}》" }.joinToString("、")}这${selected}本书必须按正序或逆序排放，其他书籍位置不限。请问共有多少种不同的排列方式？"
        ) else listOf(
            "在${population}个人排队时，要求${names.joinToString("、")}这${selected}个人必须按照${names.joinToString("→")}的顺序出现（保持相对位置不变），其他人位置不限。请问共有多少种不同的排队方式？",
            "${population}个选手参加比赛，已知${names.joinToString("、")}这${selected}个选手一定按照${names.joinToString("→")}的顺序完赛（不一定连续），其他选手名次不限。请问可能的比赛结果有多少种？"
        )
    val content = pick(variants)
    val explanation = "解析：这是一个定序排列问题。\n1. 总共有${population}个元素，其中${selected}个元素需要保持固定顺序${if (reversible) "（允许正序或逆序）" else ""}\n2. 根据定序排列公式：n!/m! ${if (reversible) "× k" else ""}\n   - n!表示原始的全排列数\n   - 除以m!是为了消除定序元素内部的排列数\n   ${if (reversible) "   - 乘以k(=2)是因为允许两种顺序（正序或逆序）" else ""}\n3. 代入数据：${population}!/${selected}! ${if (reversible) "× 2" else ""} = ${answer}"
    val hint = "解题提示：\n1. 定序问题中，指定元素必须保持相对顺序（但不要求连续）\n2. 基本公式：n!/m!（n为总数，m为定序元素数）\n3. ${if (reversible) "当允许多种有效顺序时，还需乘以允许的顺序数k" else "定序元素的顺序只有一种，不需要额外乘数"}"
    val choices = options(answer)
    return QuantityQuestion(
        type = "fixedPositionPermutation",
        content = content,
        options = choices,
        correctOption = choices.indexOf(answer.toString()),
        explanation = explanation,
        hint = hint,
    )
}

internal fun QuantityGenerator.nonadjacent(): QuantityQuestion {
    val population = draw(5, 10)
    val answer = factorial(population) - 2 * factorial(population - 1)
    val firstName = name()
    var otherName: String
    do { otherName = name() } while (otherName == firstName)
    val variants = listOf(
            "在${population}个人排成一排，${firstName}和${otherName}不能相邻，有多少种不同的排法？",
            "将${population}个不同的${fruit()}排成一列，要求红色和蓝色的${fruit()}不能相邻，有多少种不同的排法？"
        )
    val content = pick(variants)
    val choices = options(answer)
    val explanation = "这是一个不相邻问题，${population}个元素排列，两个特定元素不能相邻。\n总排列数 - 两元素相邻的排列数\n总排列数 = ${population}!\n两元素相邻的排列数 = (n-1)! × 2\n代入数据：${population}! - (${population}-1)! × 2 = ${factorial(population)} - ${factorial((population - 1))} × 2 = ${answer}"
    return QuantityQuestion(
        type = "nonadjacent",
        content = content,
        options = choices,
        correctOption = choices.indexOf(answer.toString()),
        explanation = explanation,
        hint = "解题提示：解决不相邻问题可以用总排列数减去两元素相邻的排列数。两元素相邻时可以看作一个整体，因此有(n-1)!种排法，再乘以2（因为这两个元素可以交换位置）。",
    )
}

internal fun QuantityGenerator.coloring(): QuantityQuestion {
    val positions = draw(3, 7)
    val colors = draw(2, 4)
    val answer = (colors * power((colors - 1), (positions - 1)))
    val variants = listOf(
            "有${positions}个相邻的格子，用${colors}种不同的颜色去涂，每个格子涂一种颜色，要求相邻的格子颜色不同，有多少种不同的涂法？",
            "有${positions}个房间排成一排，用${colors}种不同的颜色粉刷，要求相邻房间的颜色不同，有多少种不同的粉刷方案？"
        )
    val content = pick(variants)
    val choices = options(answer)
    val explanation = "这是一个涂色问题，${positions}个相邻的格子/房间，用${colors}种不同的颜色涂色，相邻的颜色不同。\n使用公式：m × (m-1)^(n-1)\n代入数据：${colors} × (${colors}-1)^(${positions}-1) = ${colors} × ${(colors - 1)}^${(positions - 1)} = ${answer}"
    return QuantityQuestion(
        type = "coloringProblem",
        content = content,
        options = choices,
        correctOption = choices.indexOf(answer.toString()),
        explanation = explanation,
        hint = "解题提示：对于线性排列的涂色问题，第一个位置有m种选择，而后续每个位置只能使用与前一个位置不同的颜色，所以有(m-1)种选择。总共的方案数是m × (m-1)^(n-1)。",
    )
}

internal fun QuantityGenerator.derangement(): QuantityQuestion {
    val population = draw(3, 6)
    var alternating = 0.0
    for (k in 0..population) alternating += (if (k % 2 == 0) 1.0 else -1.0) / factorial(k)
    val answer = floor(factorial(population) * alternating + 0.5).toLong()
    val variants = listOf(
            "${population}个人各自写了一封信放入信封，将这些信封打乱后随机发给这${population}个人，恰好没有一个人拿到自己的信的情况有多少种？",
            "有${population}顶不同的帽子和${population}个不同的人，每人随机戴一顶帽子，恰好没有一个人戴到自己帽子的情况有多少种？",
            "${population}个不同的${fruit()}放入${population}个编号为1到${population}的盒子中，恰好没有一个${fruit()}放入其编号相同的盒子中，有多少种不同的放法？"
        )
    val content = pick(variants)
    val choices = options(answer)
    val explanation = "这是一个错位排列问题，${population}个元素的错位排列数为D(n)。\n使用公式：D(n) = n! × (1 - 1/1! + 1/2! - 1/3! + ... + (-1)^n/n!)\n代入数据：D(${population}) = ${factorial(population)} × (1 - 1/1! + 1/2! - ... + (-1)^${population}/${population}!) = ${answer}"
    return QuantityQuestion(
        type = "derangement",
        content = content,
        options = choices,
        correctOption = choices.indexOf(answer.toString()),
        explanation = explanation,
        hint = "解题提示：错位排列问题是指n个元素，没有一个元素放在原来的位置上。可以使用递推公式D(n) = (n-1) × [D(n-1) + D(n-2)]或者公式D(n) = n! × (1 - 1/1! + 1/2! - ... + (-1)^n/n!)来求解。",
    )
}

internal fun QuantityGenerator.dutyArrangement(): QuantityQuestion {
    val people = draw(3, 7)
    val days = draw(3, 7)
    val repeatAllowed = random() > 0.3
    if (!repeatAllowed && people < days) return dutyArrangement()
    val answer = if (repeatAllowed) power(people, days) else permutations(people, days)
    val variants = if (repeatAllowed) listOf(
            "有${people}个人，需要安排${days}天的值班，每天一人，同一个人可以值班多次，有多少种不同的安排方式？",
            "一周${days}天，从${people}个人中安排值日，每天安排一人，一个人可以值日多次，共有多少种不同的安排方法？"
        ) else listOf(
            "有${people}个人，需要安排${days}天的值班，每天一人，每人最多值班一次，有多少种不同的安排方式？",
            "一周${days}天，从${people}个人中安排值日，每天安排一人，每人最多值日一次，共有多少种不同的安排方法？"
        )
    val content = pick(variants)
    val choices = options(answer)
    val explanation = if (repeatAllowed) "这是一个值班安排问题，${people}个人安排${days}天的值班，每人可以值班多次。\n使用公式：n^m\n代入数据：${people}^${days} = ${answer}" else "这是一个值班安排问题，${people}个人安排${days}天的值班，每人最多值班一次。\n使用排列公式：P(n,m) = n!/(n-m)!\n代入数据：P(${people},${days}) = ${people}!/(${people}-${days})! = ${answer}"
    val hint = if (repeatAllowed) "解题提示：当每个人可以值班多次时，每天有n个人可以选择，共m天，所以答案是n^m。" else "解题提示：当每个人最多值班一次时，这是一个排列问题，使用公式P(n,m) = n!/(n-m)!，其中n是人数，m是天数。"
    return QuantityQuestion(
        type = "dutyArrangement",
        content = content,
        options = choices,
        correctOption = choices.indexOf(answer.toString()),
        explanation = explanation,
        hint = hint,
    )
}

internal fun QuantityGenerator.pathCounting(): QuantityQuestion {
    val horizontal = draw(2, 5)
    val vertical = draw(2, 5)
    val answer = combinations((horizontal + vertical), horizontal)
    val variants = listOf(
            "在一个${horizontal}×${vertical}的方格图中，从左下角走到右上角，每次只能向右或向上走一步，请问共有多少种不同的路径？",
            "小明要从A点到B点，向东走${horizontal}个街区，向北走${vertical}个街区，请问共有多少种不同的走法？",
            "在${(horizontal + vertical)}个字符中，有${horizontal}个'R'（表示向右）和${vertical}个'U'（表示向上），将它们排列成不同的序列，每个序列代表一条路径，请问共有多少种不同的序列？"
        )
    val content = pick(variants)
    val hint = "解题提示：\n1. 这是一个路径计数问题\n2. 每条路径都需要向右走${horizontal}步，向上走${vertical}步\n3. 实质是求这${(horizontal + vertical)}步中选择哪${horizontal}步向右走\n4. 使用组合数公式：C(m+n,m)"
    val explanation = "解析：\n1. 总共需要走${(horizontal + vertical)}步，其中：\n   - 必须向右走${horizontal}步\n   - 必须向上走${vertical}步\n2. 问题转化为在${(horizontal + vertical)}个位置中选择${horizontal}个位置放置\"向右\"\n3. 这是一个组合问题，使用公式C(${(horizontal + vertical)},${horizontal})\n4. 代入计算：C(${(horizontal + vertical)},${horizontal}) = ${answer}\n5. 验证：每种选择都对应一条唯一的路径，且所有可能的路径都被包含"
    val choices = options(answer)
    return QuantityQuestion(
        type = "pathCounting",
        content = content,
        options = choices,
        correctOption = choices.indexOf(answer.toString()),
        explanation = explanation,
        hint = hint,
    )
}

internal fun QuantityGenerator.multisetPermutation(): QuantityQuestion {
    val population = draw(6, 10)
    val red = draw(2, 4)
    val blue = draw(2, 4)
    val green = ((population - red) - blue)
    val answer = (factorial(population).toDouble() / ((factorial(red) * factorial(blue)) * factorial(green)))
    val variants = listOf(
            "有${red}个红球、${blue}个蓝球和${green}个白球，将它们排成一排，请问有多少种不同的排列方式？",
            "在单词中有${red}个A、${blue}个B和${green}个C，将这些字母排列成不同的序列，共有多少种不同的排法？",
            "${population}个小朋友中有${red}个戴红帽子、${blue}个戴蓝帽子、${green}个戴白帽子，排成一排合影，请问有多少种不同的排列方式？"
        )
    val content = pick(variants)
    val hint = "解题提示：\n1. 这是一个多重集合排列问题\n2. 总共有${population}个元素，但有重复元素：\n   - ${red}个相同的第一类元素\n   - ${blue}个相同的第二类元素\n   - ${green}个相同的第三类元素\n3. 使用公式：n!/(k1!*k2!*k3!)"
    val explanation = "解析：\n1. 如果所有元素都不同，排列数为${population}!\n2. 但由于有重复元素：\n   - ${red}个相同元素，需要除以${red}!\n   - ${blue}个相同元素，需要除以${blue}!\n   - ${green}个相同元素，需要除以${green}!\n3. 最终公式：${population}!/(${red}!*${blue}!*${green}!)\n4. 代入计算得：${quantityNumber(answer)}"
    val choices = options(answer)
    return QuantityQuestion(
        type = "multisetPermutation",
        content = content,
        options = choices,
        correctOption = choices.indexOf(quantityNumber(answer)),
        explanation = explanation,
        hint = hint,
    )
}

internal fun QuantityGenerator.position(): QuantityQuestion {
    val population = draw(6, 10)
    val restricted = draw(2, 4)
    val positions = List(restricted) { draw(1, population) }
    val names = List(restricted) { name() }
    val answer = factorial((population - restricted))
    val content = "在${population}个人排队时，要求${names.mapIndexed { index, name -> name + "必须在第" + positions[index] + "位" }.joinToString("，")}。请问共有多少种不同的排队方式？"
    val hint = "解题提示：\n1. 这是一个定位问题，需要先处理特定位置\n2. ${restricted}个特定位置已经确定\n3. 只需要考虑剩余${(population - restricted)}个位置的排列"
    val explanation = "解析：\n1. ${names.joinToString("、")}的位置已经固定\n2. 只需要安排剩余${(population - restricted)}个人的位置\n3. 剩余位置的排列数为(${(population - restricted)})! = ${answer}\n4. 验证：\n   - 特定位置已被占用\n   - 剩余位置可以任意排列"
    val choices = options(answer)
    return QuantityQuestion(
        type = "positionProblem",
        content = content,
        options = choices,
        correctOption = choices.indexOf(answer.toString()),
        explanation = explanation,
        hint = hint,
    )
}

internal fun QuantityGenerator.separation(): QuantityQuestion {
    val population = draw(6, 10)
    val restricted = draw(2, 3)
    val distance = draw(2, 3)
    val total = factorial(population)
    val disallowed = ((((factorial((population - restricted)) * combinations(((population - distance) + 1), 2)) * restricted) * (restricted - 1)) / 2)
    val answer = (total - disallowed)
    val names = List(restricted) { name() }
    val content = "${population}个人排成一排，要求${names.joinToString("、")}之间的距离不少于${distance}个位置。请问共有多少种不同的排队方式？"
    val explanation = "解析：\n1. 总的排列数为${population}!\n2. 减去不满足距离要求的情况：\n   - 任意两个特定元素之间距离小于${distance}的情况\n   - 使用容斥原理计算\n3. 最终答案 = ${total} - ${disallowed} = ${answer}"
    val choices = options(answer)
    return QuantityQuestion(
        type = "separationProblem",
        content = content,
        options = choices,
        correctOption = choices.indexOf(answer.toString()),
        explanation = explanation,
        hint = "解题提示：\n1. 这是一个相离问题，需要保证特定元素之间的最小距离\n2. 可以使用插空法，先确定特定元素的位置\n3. 注意检查是否满足距离要求",
    )
}

internal fun QuantityGenerator.dictionaryOrder(): QuantityQuestion {
    val size = draw(3, 5)
    val rank = draw(1, factorial(size))
    val digits = (1..size).toList()
    val permutation = kth(digits, rank)
    val answer = rank
    val content = "在数字${digits.joinToString("")}的所有升序排列中，${permutation.joinToString("")}是第几个排列？"
    val explanation = "解析：\n1. 对于${size}位数字，共有${size}!种排列\n2. 从左到右逐位分析：\n   ${dictionaryExplanation(permutation, digits)}\n3. 因此${permutation.joinToString("")}是第${rank}个排列"
    val choices = options(answer)
    return QuantityQuestion(
        type = "dictionaryOrderProblem",
        content = content,
        options = choices,
        correctOption = choices.indexOf(answer.toString()),
        explanation = explanation,
        hint = "解题提示：\n1. 这是一个字典序问题\n2. 可以通过分析每一位的可能性\n3. 使用阶乘系统计算排列的顺序",
    )
}
