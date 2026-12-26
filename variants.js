const variantForms = {
  "cn25": {
    year:2025, label:"中国组委会卷", source:"https://amcclub.org.cn/news/3143/",
    detail:"公开双语样页可核对第 1–6 题。题序与标准卷不同，部分条件也有变化。",
    images:["https://amcclub.org.cn/wp-content/uploads/2025/02/aaf94a1899477bf6df4ef97ead27301.png"],
    pages:[1,1,1,1,1,1], cuts:[4,19,47,3,29,64],
    topics:["ap","ga","nn","sm","rp","nr"], answers:"DBBECA"
  },
  "cn26": {
    year:2026, label:"中国组委会卷", source:"https://amc8.org.cn/news/1442.html",
    extra:"https://www.scribd.com/document/1069238818/2026-AMC8%E7%9C%9F%E9%A2%98-%E7%B4%AB%E8%97%A4%E7%89%88",
    detail:"第 1–15 题为公开双语样页。第 16–25 题按可读的中文整理稿收录，答案由题意复算或对照台湾地区卷中同题。后 10 题的题序按整理稿标记。",
    images:[
      "https://amc8.org.cn/wp-content/uploads/2026/01/1769416762-1.png",
      "https://amc8.org.cn/wp-content/uploads/2026/01/1769416764-2.png",
      "https://amc8.org.cn/wp-content/uploads/2026/01/1769416706-3.png",
      "https://amc8.org.cn/wp-content/uploads/2026/01/1769416708-4.png",
      "https://amc8.org.cn/wp-content/uploads/2026/01/1769416834-6.png",
      "https://amc8.org.cn/wp-content/uploads/2026/01/1769416835-7.png"
    ],
    pages:[1,1,1,2,2,3,3,4,4,4,5,5,6,6,6],cuts:[8,26,58,7,32,7,42,7,30,75,7,57,7,28,76],
    topics:["rf","ap","ge","rp","ga","rs","rp","nd","cl","nd","go","rs","cp","rs","pr","cb","ge","nr","gs","sm","aq","cb","pr","pc","gr"],
    answers:"CADBCABACCDDBDEBCEAECBBAA"
  },
  "asdan26": {
    year:2026,label:"阿思丹卷",source:"https://amc8.org.cn/news/1453.html",
    extra:"https://www.scribd.com/document/1069972672/2026-AMC8-PAPER-ASEEDER-VERSION",
    detail:"前 15 题使用公开中文样页。第 16–25 题附双语扫描件入口，已能独立核对的选项提供判分，扫描内容有歧义的题可保存作答。",
    images:[
      "https://amc8.org.cn/wp-content/uploads/2026/01/1769417248-1.png",
      "https://amc8.org.cn/wp-content/uploads/2026/01/1769417249-2.png",
      "https://amc8.org.cn/wp-content/uploads/2026/01/1769417251-3.png",
      "https://amc8.org.cn/wp-content/uploads/2026/01/1769417252-4.png",
      "https://amc8.org.cn/wp-content/uploads/2026/01/1769417253-5.png"
    ],
    pages:[1,1,1,1,2,2,2,3,3,3,4,4,4,5,5],cuts:[7,24,59,84,7,38,87,14,35,65,3,45,86,35,54],
    continuation:[4,7,13],
    topics:["ap","ap","ge","rp","rs","ga","rp","nd","aq","cl","go","cl","gp","ae","gs","nd","cb","cp","rs","ap","pc","sm","go","nd","ge"],
    answers:"BACBAABADBCABCABBC?E???D?"
  },
  "tw26": {
    year:2026,label:"台湾地区卷",source:"https://www.99cef.org.tw/maa-amc/",keySource:"https://www.99cef.org.tw/13403/",
    detail:"承办方公开的完整中文原卷与答案均已核对。25 道题可在练习页直接查看，成绩按本卷答案计算。",
    pdf:"https://www.99cef.org.tw/wp-content/uploads/2026/12/2026_AMC8-%E8%A9%A6%E9%A1%8C.pdf",
    questionImages:"questions/tw26",
    pages:[1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,5,6,6,6,6],
    topics:["rf","ap","rp","ge","rs","rp","nd","ga","go","cl","nd","cp","rs","rs","ge","pr","cb","nr","sm","gs","cb","pr","aq","gr","pc"],
    answers:"CCBDABACDCCBDDC EAEEABBCAA".replace(/\s/g,"")
  }
};
const variantTaxonomy = {
  rf:["数与应用","分数与四则"],rp:["数与应用","比例／百分数"],rs:["数与应用","行程／速率"],
  ae:["代数","方程与等量关系"],ap:["代数","数列与规律"],aq:["代数","平方／乘方"],
  ga:["几何","面积／割补"],ge:["几何","周长与角度"],go:["几何","圆与弧"],gp:["几何","勾股定理"],
  gr:["几何","相似与面积比"],gs:["几何","立体／折叠"],nd:["数论","整除与因数"],nr:["数论","余数与周期"],
  nn:["数论","数位与构造"],cb:["计数与逻辑","排列与分类"],cl:["计数与逻辑","枚举与推理"],
  cp:["计数与逻辑","路径与递推"],pr:["概率","等可能与分类"],pc:["概率","补集与多步概率"],sm:["统计与数据","平均数／中位数"]
};
const alternateBank = Object.entries(variantForms).flatMap(([form,v])=>v.topics.map((topic,index)=>{
  const number=index+1;
  const [module,kind]=variantTaxonomy[topic];
  return {key:`${form}-${number}`,form,year:v.year,number,module,kind,difficulty:number<=8?"基础":number<=17?"进阶":"挑战",rating:300+45*number,answer:/^[A-E]$/.test(v.answers[index])?v.answers[index]:null};
}));
function variantSource(q) {
  const v=variantForms[q.form];
  const page=v.pages[q.number-1];
  return v.pdf?`${v.pdf}#page=${page}`:v.images[page-1]||v.extra||v.source;
}
function variantQuestionImage(q) {
  const folder=variantForms[q.form]?.questionImages;
  return folder?`${folder}/${String(q.number).padStart(2,"0")}.png`:null;
}
