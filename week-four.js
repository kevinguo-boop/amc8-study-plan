const fourthWeek = [
  {
    id:"space", title:"图形变换与空间想象", module:"几何",
    goal:"会在方格上平移、旋转、翻折，能数出方块露在外面的面。",
    focus:[
      ["平移、旋转、轴对称","平移时所有点走相同的格数。旋转先标中心、方向和角度。翻折时对应点到折痕的距离相等，连线垂直于折痕。"],
      ["剪折与展开图","一层一层逆向打开，每开一层就沿这一层的折痕复制图案。判断立方体相对面时，可先固定底面，再把四个侧面顺着边竖起来。"],
      ["方块分层与表面积","数小方块时分顶层、中层、底层。每粘合一对正方形面，总外露面数减少 2。数恰好露出几面的方块时，分别检查角、棱和面内。"]
    ],
    diagram:"wk-space", caption:"P 到纵轴有 2 格，镜像 P′ 在纵轴左边 2 格，两点在同一高度。",
    example:"点 P 在 (2,1)，沿纵轴翻到 P′。P′ 在哪里？",
    steps:["在 P 所在的水平线上找到纵轴。","P 在轴右侧 2 格，沿同一条水平线在轴左侧走 2 格。","P′ 是 (−2,1)。纵坐标仍为 1。"],
    mistake:"先说清绕哪里转、沿哪条线折。画一个点检验方向，然后才移动整个图形。",
    check:["点 (3,2) 改沿横轴翻折，像点在哪里？","(3,−2)。到横轴仍是 2 格，横坐标仍是 3。"],
    videos:[["中文视频｜2023 年第 2 题折纸剪孔","https://live.poshenloh.com/zh/past-contests/amc8/2023/problem/2"],["YouTube｜用方格理解平移","https://www.youtube.com/watch?v=4a-49eJ4VzE"]],
    more:["方格平移专项练习","https://www.khanacademy.org/math/8th-grade-illustrative-math/unit-1-rigid-transformations-and-congruence/lesson-5-coordinate-moves/e/translate-points-8th"],
    drill:{kind:"旋转与平移",stem:"点 P 在 (2,1)。先绕原点逆时针旋转 90°，再向右平移 3 格。最后的坐标是什么？",choices:["(−1,2)","(2,2)","(4,−2)","(5,1)","(2,−2)"],answer:"B",solution:"先画原点和两条轴。向右的 2 格转为向上的 2 格，向上的 1 格转为向左的 1 格。旋转后是 (−1,2)，再向右 3 格得到 (2,2)。"},
    papers:[["2023-2","按折痕逆向展开"],["2020-9","按层数露面的方块"],["2023-17","对照展开图和立体表面"],["2024-20","区分棱、面对角线与体对角线"]]
  },
  {
    id:"probability", title:"多步概率与反面", module:"概率",
    goal:"能画树图，区分放回和不放回，解释「恰好」和「至少」。",
    focus:[
      ["有序结果与等可能","先决定要不要区分第一次和第二次。两骰子的 (1,2) 与 (2,1) 是两个结果；骰子点数之和并不等可能。"],
      ["沿一条路乘，互不重叠的路相加","抽到一种颜色后写下袋里还剩几颗。放回会恢复原比例，不放回要同时检查有利数量和总数。"],
      ["恰好、至少与几何概率","恰好一颗蓝球要数蓝红和红蓝。至少一颗可用 1 减全红。按长度或面积求概率前，先确认每个位置被选到的机会均匀。"]
    ],
    diagram:"probability", caption:"袋里原有 2 蓝 3 红，第一次抽中蓝且不放回，第二次只剩 1 蓝 3 红。",
    example:"袋里有 2 蓝 3 红，连抽两次且不放回。两颗都蓝的概率是多少？",
    steps:["第一次抽蓝是 2/5。","第一次拿走蓝球后，第二次抽蓝是 1/4。","沿蓝→蓝这条路径相乘，得到 2/5 × 1/4 = 1/10。"],
    mistake:"题目说「恰好一个」时，每一种顺序都要检查；分支有交集时先去重。",
    check:["同样的袋子，第一次抽完放回，两次都蓝的概率呢？","2/5 × 2/5 = 4/25。放回后，第二次抽蓝的概率仍是 2/5。"],
    videos:[["B 站｜AMC 8 组合与概率专题","https://www.bilibili.com/video/BV1kz4y1C7QF/"],["YouTube｜概率与几何计数","https://www.youtube.com/watch?v=OOdK-nOzaII"]],
    more:["8020 多步概率讲练","https://8020education.com/math-practice/amc-8/lessons/probability/"],
    drill:{kind:"不放回与恰好一次",stem:"袋里有 3 颗红球和 2 颗蓝球。先后随机抽出两颗，第一颗不放回。恰好抽到一颗蓝球的概率是多少？",choices:["1/5","3/10","2/5","1/2","3/5"],answer:"E",solution:"蓝红是 2/5 × 3/4 = 3/10，红蓝是 3/5 × 2/4 = 3/10。两条路径不会同时发生，概率相加得到 3/5。"},
    papers:[["2016-13","随机选取与特殊元素"],["2016-21","从最后一颗反推先后次序"],["2018-23","数出有利选法并去重"],["2023-23","组合条件下的多步概率"]]
  },
  {
    id:"patterns", title:"数列、乘方与平方根", module:"代数",
    goal:"能从前几项找规律，会用项数、配对和平方数解决问题。",
    focus:[
      ["等差数列与项数","从第一项走到第 n 项，要走 n−1 步。末项减首项再除公差，数的是步数，再加一才是项数。"],
      ["求和、递推与图形规律","把首和末配成一对。图形逐层生长时，先记录每层新增加几块。递推题把前几项写出来，找出下一项怎样由前面产生。"],
      ["平方、平方根和简单次方","认熟 1² 到 15²。√49 表示 7；满足 x²=49 的数有 7 和 −7。整数是完全平方数时，它的质因数指数都是偶数。"]
    ],
    diagram:"wk-patterns", caption:"从 4 到 13 一共走 3 步。把首尾配对，4＋13 和 7＋10 都等于 17。",
    example:"求 4＋7＋10＋13 的和。",
    steps:["检查公差，每次都加 3。","首尾配对得到 4＋13=17，剩下 7＋10=17。","两组各为 17，总和是 34。"],
    mistake:"数列从第一项开始编号。求项数会遇到「间隔比项数少 1」。",
    check:["4、7、10、13、……的第 8 项是多少？","从 4 走 7 步，每步加 3，得 4＋7×3=25。"],
    videos:[["B 站｜中文选集，选第 6–7 讲等差数列","https://www.bilibili.com/video/BV13rWizeExA/"],["真题视频｜2016 年第 8 题配对求和","https://live.poshenloh.com/zh/past-contests/amc8/2016/problem/8"]],
    more:["8020 数列与规律专项","https://8020education.com/math-practice/amc-8/lessons/patterns-and-sequences/"],
    drill:{kind:"等差与首尾配对",stem:"数列 5、9、13、17、……每次增加 4。第 1 项到第 10 项的和是多少？",choices:["205","220","225","230","250"],answer:"D",solution:"第 10 项要从 5 走 9 步，得到 41。首尾每一对都和为 5＋41＝46，10 项可配 5 对，所以总和 230。"},
    papers:[["2020-4","按层记录图形增加量"],["2016-8","配对处理数列求和"],["2017-3","从内到外读根号"],["2016-7","用指数奇偶判断平方数"]]
  },
  {
    id:"data", title:"分段读图、读表与统计", module:"统计与数据",
    goal:"会看刻度、拆区间，用总量和人数算平均。",
    focus:[
      ["图表先看什么","先看标题和两条轴的单位，确认每小格代表什么。图例里一个符号可能代表许多份。"],
      ["分段图与持续时间","距离—时间图上，水平线代表距离保持不变，斜得更厉害表示同样的时间走得更远。求满足条件的时间时，分别写出每段起点和终点。"],
      ["频数、平均和双向表","用分数×频数算总分。中位数按累计人数找中间位置，极差是最大减最小。读双向表时，先确认分母是整张表还是某行、某列。"]
    ],
    diagram:"wk-data", caption:"路程图从第 2 到第 4 分钟是水平的，这一段停了 2 分钟。",
    example:"累计路程图在第 2 分钟达到 8 米，第 4 分钟仍是 8 米，第 6 分钟到 16 米。停了多久？",
    steps:["横轴是分钟，纵轴是累计路程。","图上从 2 到 4 分钟距离没增加。","用结束时刻减开始时刻，4−2=2 分钟。"],
    mistake:"问「多久」就读横轴区间；问「走了多远」就读纵轴差。",
    check:["2 人得 70 分，3 人得 90 分，平均分是多少？","总分 2×70＋3×90=410，5 人的平均分是 82。"],
    videos:[["中文视频｜2023 年第 9 题分段读图","https://live.poshenloh.com/zh/past-contests/amc8/2023/problem/9"],["YouTube｜平均数、中位数与众数","https://www.youtube.com/watch?v=TkZvMa30Juo"]],
    more:["8020 数据、频数表与图表专项","https://8020education.com/math-practice/amc-8/lessons/data-mean-median-and-graphs/"],
    drill:{kind:"频数加权与反推",stem:"一组 8 名同学的测验平均分是 80。已知 2 人各得 70，4 人各得 80，还有 2 人得分相同。这两人各得多少分？",choices:["75","80","85","90","95"],answer:"D",solution:"8 人总分是 640。已知 6 人合计 2×70＋4×80＝460，剩下两人共 180，平均分给两人各 90。"},
    papers:[["2019-5","用图线判断速度和停留"],["2023-9","读出多个满足条件的区间"],["2018-8","从柱形图计算加权平均"],["2020-14","用图表估计总量"]]
  },
  {
    id:"integers", title:"整除、因数与数位构造", module:"数论",
    goal:"会用整除限制缩小范围，并能说明因数怎样数才不重不漏。",
    focus:[
      ["常用整除规则","末两位判断能否被 4 整除，末三位判断 8。各位和判断 3 和 9。被 6 整除要同时满足被 2 和 3 整除。"],
      ["质因数、因数个数和公倍数","把数分解后，每个质因数的指数都能从 0 选到原指数，再把选择数相乘。平均分组取最大公因数，多个周期同时回到起点常找最小公倍数。"],
      ["数位与余数","两位数写成 10a＋b，交换数位写成 10b＋a。余数题可把数写成除数的倍数加余数；限制很多时先用最容易锁定某一位的条件。"]
    ],
    diagram:"wk-factors", caption:"18=2¹×3²，因数中的 2 可以选 0 或 1 个，3 可以选 0、1 或 2 个。",
    example:"18 有几个正因数？",
    steps:["分解 18=2×3²。","因数里 2 的指数有 2 种选择，3 的指数有 3 种选择。","每一对指数产生一个不同的正因数，共 2×3=6 个。"],
    mistake:"数正因数时要允许指数为 0，1 也是正因数。质因数种数和正因数个数是两回事。",
    check:["48=2⁴×3，正因数有几个？","2 的指数有 5 种，3 的指数有 2 种，共 10 个。"],
    videos:[["B 站｜AMC 8 数论专题","https://www.bilibili.com/video/BV1HD4y1R7kt/"]],
    more:["8020 数位与整数构造","https://8020education.com/math-practice/amc-8/lessons/digits-and-number-puzzles/"],
    drill:{kind:"整除与数位",stem:"两位数 7□ 可以被 4 整除。□ 可以填哪些不同的数字？求这些数字的和。",choices:["6","8","10","12","16"],answer:"B",solution:"70 到 79 中，4 的倍数是 72 和 76。能填的数字是 2 和 6，和为 8。"},
    papers:[["2017-7","重复数位写成乘法"],["2016-9","分解并区分不同质因数"],["2018-18","指数选择法数因数"],["2016-24","同时使用多个整除条件"]]
  },
  {
    id:"counting", title:"枚举、容斥与路径", module:"计数与逻辑",
    goal:"会检查重数和漏数，知道路径题该加方法数还是比距离。",
    focus:[
      ["分类和分步","类别互不重叠时相加。一步接一步时沿分支相乘。限制不同的分支先分别计算，再相加。"],
      ["容斥与补集","两个圈各数一次时，交集已经被数过两遍，减回一次。求至少一个可以用全体减一个都没有。先画两个圈，再扩展到三个圈。"],
      ["两种路径问题","数走法时，把所有合法入口的方法数相加。找最短路时，每个点比较所有可达路线的距离，并写下最小值。"]
    ],
    diagram:"wk-venn", caption:"左圈 14 人、右圈 12 人，中间 5 人属于两个圈。分区是 9、5、7。",
    example:"14 人参加画画，12 人参加合唱，5 人两项都参加。至少参加一项的有多少人？",
    steps:["在两个圈中间写 5，左边只画画的有 9，右边只合唱的有 7。","也可以直接先加 14＋12。","重叠的 5 人多算一次，减 5 得 21 人。"],
    mistake:"「只参加一项」还要把两项都参加的人去掉。做路径题先圈出题目问的是方法数还是最短距离。",
    check:["例题中，只参加一项的一共有几人？","9＋7=16 人；也可用 21−5=16。"],
    videos:[["B 站｜枚举法","https://www.bilibili.com/video/BV1aWi7B4Ewv/"],["中文视频｜2024 年第 14 题最短路","https://live.poshenloh.com/zh/past-contests/amc8/2024/problem/14"]],
    more:["8020 计数与分类练习","https://8020education.com/math-practice/amc-8/lessons/counting-without-listing/"],
    drill:{kind:"补集与两集合交集",stem:"班里 30 人。18 人参加棋类，14 人参加球类，有 4 人两项都没有参加。两项都参加的有几人？",choices:["2","4","6","8","10"],answer:"C",solution:"至少参加一项的人数是 30−4＝26。两项报名人数相加是 32，多出来的 6 人正是被重复计算、两项都参加的人。"},
    papers:[["2019-11","从两集合总人数找只参加一项"],["2020-21","在网格顶点累计路径数"],["2024-14","逐点记录最短距离"],["2017-24","周期与三个集合的容斥"]]
  },
  {
    id:"shapes", title:"割补、相似与圆", module:"几何",
    goal:"从复合图形里找隐藏的高、半径和相似关系。",
    focus:[
      ["角和边","三角形内角和 180°。把多边形从一个顶点分成三角形可求内角和；三角形的任意两边之和大于第三边。"],
      ["先画底高，再割补","同高三角形的面积比等于底边比。相似图形的边长按 k 倍变化，面积按 k² 倍变化。什么时候用哪个比，先看两个图形是否相似。"],
      ["圆环、扇形与周长","圆环面积用外圆减内圆。扇形占整圆的比例是圆心角÷360°。扇形周长要把边界上的弧和两条直边都算进去。"]
    ],
    diagram:"circle", caption:"四分之一圆的弧长是整圆周长的四分之一，扇形的周长还包括两条半径。",
    example:"半径为 4 厘米、圆心角 90° 的扇形，周长是多少？",
    steps:["90° 对应整圆的 1/4。","弧长是 2π×4÷4=2π 厘米。","沿扇形边缘走一圈，还要经过两条半径，周长是 8＋2π 厘米。"],
    mistake:"问阴影的周长时，沿真正边界用手走一圈，内部的分割线通常不算。",
    check:["同一扇形的面积是多少？","整圆面积 16π，取 1/4，得 4π 平方厘米。"],
    videos:[["YouTube｜勾股与复杂图形面积","https://www.youtube.com/watch?v=51K3uCzntWs"],["B 站｜中文选集，选等积变换或圆的专题","https://www.bilibili.com/video/BV13rWizeExA/"]],
    more:["8020 圆、坐标与立体专项","https://8020education.com/math-practice/amc-8/lessons/circles-coordinates-and-solids/"],
    drill:{kind:"圆环与扇形面积",stem:"两同心圆的半径分别是 6 厘米和 4 厘米。沿两条相互垂直的半径切出圆环的四分之一，这块面积是多少平方厘米？",choices:["2π","4π","5π","9π","20π"],answer:"C",solution:"完整圆环面积是 π×6²−π×4²＝20π。两条半径围成的 90° 占一周的四分之一，所求为 5π。"},
    papers:[["2018-15","相切圆与平方面积比"],["2016-23","相等半径与角度追踪"],["2018-20","平行线、相似与面积差"],["2024-18","圆环与圆心角的面积关系"]]
  },
  {
    id:"equations", title:"方程、坐标与函数入门", module:"代数",
    goal:"能把文字变成等量关系，用点和表检查简单直线。",
    focus:[
      ["两个条件放在一起","先选一个容易表示的量，用同一个未知数写出其他量。出现两个未知量时，可从一个条件表示其中一个，再代到另一个条件。"],
      ["横纵坐标与直线关系","读点先横后竖。直线每向右走 1 格，上下变化固定。给出输入 x，代入求输出 y；给出一点，可把 x、y 同时带入检验。"],
      ["坐标图与平方关系","水平边长用横坐标差，竖直高用纵坐标差。遇到 y=x²，可以用 −2、−1、0、1、2 列小表，从数值看对称和最小值。"]
    ],
    diagram:"wk-line", caption:"直线经过 (0,1)、(1,3)、(2,5)。每向右 1 格，纵坐标增加 2。",
    example:"一条直线经过 (0,1) 和 (2,5)。按同样的规律，x=3 时 y 是多少？",
    steps:["从前一个点走向后一个点，横向走 2 格，纵向升 4 格。","因此每右移 1 格，升 2 格。x=3 比 2 多 1。","y 从 5 加 2，得到 7。也可以写成 y=2x＋1。"],
    mistake:"横向变化不是 1 时，要用纵向变化除以横向变化。最后用原题里的点代回检查。",
    check:["按例题的规律，点 (4,8) 在直线上吗？","不在。x=4 时应有 y=2×4＋1=9。"],
    videos:[["YouTube｜把应用题列成方程","https://www.youtube.com/watch?v=jhJifWaoUI8"],["中文视频｜2023 年第 7 题坐标与直线","https://live.poshenloh.com/zh/past-contests/amc8/2023/problem/7"]],
    more:["8020 方程与倒推专项","https://8020education.com/math-practice/amc-8/lessons/working-backward-and-clever-equations/"],
    drill:{kind:"直线交点与等量关系",stem:"两条直线分别满足 y＝2x＋1 和 y＝7−x。它们的交点坐标是什么？",choices:["(1,3)","(2,4)","(2,5)","(3,4)","(3,7)"],answer:"C",solution:"在交点，两条直线的 y 相等，所以 2x＋1＝7−x，解得 3x＝6、x＝2。代回两式都得到 y＝5。"},
    papers:[["2024-12","把相邻条件写成同一个未知数"],["2024-11","用坐标面积反推顶点"],["2023-7","直线与矩形边界的交点"],["2019-20","分层处理平方关系"]]
  },
  {
    id:"rates", title:"比例、估算与行程应用", module:"数与应用",
    goal:"看清每一步的基准量，用单位和总量检查应用题。",
    focus:[
      ["不同写法、同一个量","在分数、小数、百分数之间来回换。正着求用当前量乘倍率；已知变化后的量反求原量时用除法。连续百分比逐次乘，别把不同基准下的百分点直接相加。"],
      ["单位换算与估算","先写单位，再统一分钟与小时、每份与总量。先用整十或整百估范围，确认答案数量级，最后按题目要求取整。"],
      ["行程、追及与混合","平均速度＝总路程÷总时间。相遇看速度和，追及看速度差。多人同时工作可先算每单位时间各做多少；混合类应用先从单价或每份量理解加权。"]
    ],
    diagram:"percent", caption:"原来的量看成 100%，先少 10% 得 90%，再增加当时量的 20% 得 108%。",
    example:"一件物品先降价 10%，再涨价 20%，最后是原价的百分之几？",
    steps:["原价看作 100 份，第一次变化后为 90 份。","第二次的基准是 90，增加 90×20%=18 份。","得到 108 份，也就是原价的 108%。"],
    mistake:"先圈出每一步的基准。平均速度的分母要用总时间；停留是否算进去按题意判断。",
    check:["去程 12 千米用 1 小时，回程 12 千米用 2 小时，全程平均速度是多少？","总路程 24 千米，总时间 3 小时，平均速度 8 千米/小时。"],
    videos:[["B 站｜比例应用题","https://www.bilibili.com/video/BV1kFWxzQEFv/"],["YouTube｜比例与百分比","https://www.youtube.com/watch?v=DzQZtQvNDwA"]],
    more:["8020 比例、速率与平均数专项","https://8020education.com/math-practice/amc-8/lessons/ratios-rates-and-averages/"],
    drill:{kind:"连续百分比与反推",stem:"一本书先按原价打八折，再用券从折后价减去 6 元，实付 42 元。原价多少元？",choices:["48","52.5","56","60","64"],answer:"D",solution:"用券前的折后价是 42＋6＝48 元。48 元是原价的 80%，所以原价 48÷0.8＝60 元。"},
    papers:[["2016-4","统一单位比较一英里用时"],["2017-14","分清比例所对应的总量"],["2016-16","把速度差转成圈数差"],["2018-12","用快慢钟的时间比反推"]]
  }
];

const fourthWeekQuestions = fourthWeek.map((topic,index)=>({
  ...topic.drill,key:`wk4-${topic.id}`,week4:true,number:index+1,
  module:topic.module,difficulty:"基础",rating:650
}));

const fourthWeekKey = topic => `wk4-${topic.id}`;
const fourthWeekIds = topic => [fourthWeekKey(topic),...topic.papers.map(([id])=>id)];

const fourthWeekEnglish = {
  space:"Point P is at (2, 1). Rotate P 90° counterclockwise around the origin, then translate it 3 units to the right. What are the final coordinates?",
  probability:"A bag contains 3 red balls and 2 blue balls. Two balls are drawn at random, one after the other, without replacement. What is the probability that exactly one is blue?",
  patterns:"The sequence 5, 9, 13, 17, … increases by 4 each time. What is the sum of its first 10 terms?",
  data:"Eight students averaged 80 points on a quiz. Two scored 70 each, four scored 80 each, and the remaining two received the same score. What was each of those two students' score?",
  integers:"The two-digit number 7□ is divisible by 4. What is the sum of all the different digits that can replace the blank?",
  counting:"In a class of 30 students, 18 play board games, 14 play ball games, and 4 do neither. How many students do both?",
  shapes:"Two concentric circles have radii of 6 cm and 4 cm. Two perpendicular radii cut off one quarter of the ring between the circles. What is the area of that quarter, in square centimeters?",
  equations:"The equations of two lines are y = 2x + 1 and y = 7 − x. What are the coordinates of their intersection?",
  rates:"A book is discounted by 20% from its original price. A coupon then takes another 6 yuan off the discounted price, making the final price 42 yuan. What was the original price in yuan?"
};

function fourthWeekQuestionText(q) {
  return `<article class="reading-question"><section><h3>中文题干</h3><p>${esc(q.stem)}</p></section>
    <details><summary>English</summary><p lang="en">${esc(fourthWeekEnglish[q.key.slice(4)])}</p></details>
    <ol class="reading-choices" aria-label="A–E 选项">${q.choices.map((choice,index)=>`<li><span class="choice-letter">${"ABCDE"[index]}.</span><span>${esc(choice)}</span></li>`).join("")}</ol></article>`;
}

function fourthWeekEmbeds(topic) {
  return topic.videos.flatMap(([title,address])=>{
    const url=new URL(address);
    if(url.hostname==="www.youtube.com"&&/^[\w-]{11}$/.test(url.searchParams.get("v")??"")) {
      return [{title,src:`https://www.youtube-nocookie.com/embed/${url.searchParams.get("v")}`}];
    }
    const video=url.pathname.match(/^\/video\/(BV[\w]+)\/?$/);
    if(url.hostname==="www.bilibili.com"&&video) {
      return [{title,src:`https://player.bilibili.com/player.html?bvid=${video[1]}&autoplay=0`}];
    }
    return [];
  });
}

function playFourthWeekVideo(index) {
  const topic=fourthWeek.find(item=>item.id===fourthWeekTopic);
  const video=topic&&fourthWeekEmbeds(topic)[index];
  const player=$("#week-four-player");
  if(!video||!player) return;
  const iframe=document.createElement("iframe");
  iframe.src=video.src;
  iframe.title=video.title;
  iframe.referrerPolicy="strict-origin-when-cross-origin";
  iframe.allowFullscreen=true;
  player.replaceChildren(iframe);
  player.hidden=false;
}

function renderFourthWeek() {
  const topic=fourthWeek.find(item=>item.id===fourthWeekTopic)??fourthWeek[0];
  const key=fourthWeekKey(topic);
  const ids=fourthWeekIds(topic);
  const review=ids.filter(id=>state.errors[id]?.stage<3);
  const submitted=ids.filter(id=>state.attempts[id]?.some(attempt=>attempt.dailyId===key)).length;
  const done=Boolean(state.done[key]);
  const completed=fourthWeek.filter(item=>state.done[fourthWeekKey(item)]).length;
  const embeds=fourthWeekEmbeds(topic);
  return `<section id="planner" class="section"><div class="section-heading"><div><h2>第四周 · 专题补强</h2>
    <p>按薄弱专题选学。先看知识卡和例题，再做专题练习，错题到错题本复测。</p></div></div>
    <div class="planner"><aside class="card rail" aria-label="选择第四周专题">
      <div class="week-label">专题完成 ${completed} / ${fourthWeek.length}</div>${renderWeekTabs(null)}
      <div class="week-four-topics">${fourthWeek.map(item=>btn("week-four-topic",`<span>${item.title}</span>${state.done[fourthWeekKey(item)]?'<span class="state">已完成</span>':""}`,`data-id="${item.id}" ${topic.id===item.id?'aria-current="true"':""}`,"day-nav week-four-topic")).join("")}</div>
    </aside><article id="day-detail" class="card day-card week-four-detail">
      <div class="day-top"><div><div class="eyebrow">第四周 · ${topic.module}</div><h2>${topic.title}</h2><p>${topic.goal}</p></div></div>
      <details class="lesson" open><summary>知识卡 · ${topic.title}</summary><div class="lesson-content">
        <figure class="math-diagram"><canvas width="880" height="356" role="img" data-diagram="${topic.diagram}" aria-label="${topic.caption}"></canvas><figcaption>${topic.caption}</figcaption></figure>
        <h3>这几件事要会</h3><ul class="lesson-points">${topic.focus.map(([title,description])=>`<li><strong>${title}</strong>　${description}</li>`).join("")}</ul>
        <h3>跟着做一遍</h3><p>${topic.example}</p><ol class="lesson-points">${topic.steps.map(step=>`<li>${step}</li>`).join("")}</ol>
        <p class="lesson-warning"><strong>容易错的一步</strong>　${topic.mistake}</p>
        <p><strong>自己试试</strong>　${topic.check[0]}</p><details><summary>查看自测答案</summary><p>${topic.check[1]}</p></details>
      </div></details>
      <section class="section-divider week-four-section"><h3>讲解视频</h3>
        ${embeds.length?`<div class="actions">${embeds.map(({title},index)=>btn("week-four-video","播放 · "+title,`data-index="${index}"`,"button small")).join("")}</div><div id="week-four-player" class="week-four-player" hidden></div>`:""}
        <div class="actions">${topic.videos.map(([title,url])=>link(url,title+" ↗","button small ghost")).join("")}</div></section>
      <section class="section-divider week-four-section"><h3>专题练习</h3><p class="muted">已作答 ${submitted} / ${ids.length} 道</p>
        <ol class="lesson-points"><li>第四周自编热身 · ${topic.drill.kind}</li>${topic.papers.map(([id,skill])=>`<li>${row(byKey.get(id))} · ${skill}</li>`).join("")}</ol>
        <div class="actions">${btn("week-four-practice",submitted===ids.length?"回看本组":submitted?"继续练习":"开始练习",`data-id="${topic.id}"`,"button small solid")}
        ${review.length?btn("bank-set",`重做本专题错题（${review.length}）`,`data-ids="${review.join(",")}"`,"button small"):""}
        ${btn("week-four-done",done?"专题已完成":"标记专题完成",`data-id="${topic.id}" aria-pressed="${done}"`,`button small ${done?"active-filter":""}`)}</div>
        ${link(topic.more[1],topic.more[0]+" ↗","button small ghost week-four-more")}
      </section>
    </article></div>
  </section>`;
}
