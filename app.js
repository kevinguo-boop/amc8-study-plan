"use strict";
const $ = (selector, base = document) => base.querySelector(selector);
const screen = $("#screen");
const modal = $("#dialog");
const allQuestions = [...bank,...alternateBank];
const byKey = new Map(allQuestions.map(q => [q.key, q]));
const activeTasks = plan.flatMap(day => day.tasks.filter(task => !task.rest));
const taskKeys = new Set(activeTasks.map(task => task.key));
const mockYears = [2023,2020,2022,2024,2025,2026];
const preferredModule = {
  fractions:"数与应用",percent:"数与应用",algebra:"代数",area:"几何",pyth:"几何",circle:"几何",count:"计数与逻辑",
  probability:"概率",divisibility:"数论",stats:"统计与数据",similar:"几何"
};
const key = "amc8-plan-2027.v1";
const dateFormat = new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit"});
const today = () => dateFormat.format(new Date());
const dayPlus = (date, n) => new Date(Date.parse(date + "T00:00:00Z") + n * 86400000).toISOString().slice(0,10);
const breakStart="2027-01-16", breakEnd="2027-01-21";
const isBreak = date => date>=breakStart&&date<=breakEnd;
function nextReview(date,n) {const result=dayPlus(date,n);return result>=breakStart&&result<="2027-01-22"?"2027-01-23":result;}
const fresh = () => ({done:{},flags:{},attempts:{},errors:{},mocks:{},drafts:{}});
function load() {
  try { return {...fresh(),...JSON.parse(localStorage.getItem(key))}; }
  catch { return fresh(); }
}
let state = load();
let snapshot = readSnapshot();
let view = "plan";
let selected = (plan.find(day => day.date === today()) ?? (today() > plan.at(-1).date ? plan.at(-1) : plan[0])).id;
const filters = {module:"",kind:"",difficulty:"",year:"",form:"",status:"",unlocked:false};
let limit = 21;
let errorFilter = "due";
let session = null;
let timer = null;
let toastTimer = null;
let paperRender = 0;
let pdfModule;
const pdfCache = new Map();
const esc = value => String(value ?? "").replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const zhDate = date => date ? date.slice(5).replace("-", "/") : "—";
const weekday = date => "周" + "日一二三四五六"[new Date(date+"T00:00:00Z").getUTCDay()];
const minutes = day => day.tasks.reduce((sum,task)=>sum+task.minutes,0);
const link = (url,title,cls="") => `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)}</a>`;
const btn = (action,title,data="",cls="button") => `<button class="${cls}" type="button" data-action="${action}" ${data}>${title}</button>`;
const badge = (s,cls="") => `<span class="badge ${cls}">${esc(s)}</span>`;
const row = q => `${q.year} 年${q.form?" "+variantForms[q.form].label:""} · 第 ${q.number} 题`;
const paperUrl = year => `https://live.poshenloh.com/images/past-contests/pdf/amc8-${year}-exam.pdf`;
const solutionUrl = (year,number) => `https://www.thethinkacademy.com/blog/amc-8-past-papers-${year}-problem-${number}/`;
const solutionYear = year => `https://live.poshenloh.com/past-contests/amc8/${year}/solutions`;
function storeState() {
  try { localStorage.setItem(key,JSON.stringify(state)); }
  catch { notify("浏览器无法保存。请用网页底部的「导出备份」保留记录。"); }
}
function notify(message) {
  const toast = $("#toast");
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.hidden = false;
  toastTimer = setTimeout(()=>toast.hidden=true,3200);
}
function qs(text) {
  return [...text.matchAll(/(20\d{2}) 第 ([0-9、]+) 题/g)]
    .flatMap(([,year,numbers])=>numbers.split("、").map(n=>`${year}-${n}`)).filter(id=>byKey.has(id));
}
const tasksFor = day => day.tasks.filter(task=>!task.rest);
const isDone = day => tasksFor(day).every(task=>state.done[task.key]);
const nextDay = () => plan.find(day=>day.date===today()) ?? plan.find(day=>!isDone(day)) ?? plan.at(-1);
const pending = () => Object.entries(state.errors).filter(([,error])=>error.stage<3);
const due = () => pending().filter(([,error])=>error.due<=today());
const last = id => state.attempts[id]?.at(-1);
function questionStatus(id) {
  const e=state.errors[id], a=last(id);
  if(e && e.stage < 3) return "待复测";
  if(a && a.correct && !a.guessed) return "已掌握";
  if(a && a.correct===null) return "待核对";
  return "未做";
}
function nav(to) {
  view=to;
  if(view==="bank") limit=21;
  render();
  window.scrollTo({top:0,behavior:"instant"});
}
function render() {
  document.querySelectorAll(".site-nav button").forEach(el=>{
    if(el.dataset.view===view) el.setAttribute("aria-current","page"); else el.removeAttribute("aria-current");
  });
  $("#nav-due").hidden=!due().length;
  $("#nav-due").textContent=due().length;
  $("#snapshot").innerHTML=snapshot ? `<div class="legend">分享的进度快照 · 已完成 ${Math.min(snapshot.count,plan.length)}/${plan.length} 天 · 已勾选 ${Math.min(snapshot.tasks,activeTasks.length)}/${activeTasks.length} 项 · 待复测 ${snapshot.errors} 题 ${snapshot.best===null?"":`· 最高模考 ${snapshot.best}/25`} ${btn("dismiss-snapshot","关闭","","text-button")}</div>` : "";
  screen.innerHTML={plan:renderPlan,bank:renderBank,errors:renderErrors,mocks:renderMocks}[view]();
  drawLessonDiagrams();
}
function renderPlan() {
  const day=plan.find(d=>d.id===selected)??plan[0], week=weeks[day.week], days=plan.filter(d=>d.week===day.week);
  const completed=plan.filter(isDone).length, checked=activeTasks.filter(task=>state.done[task.key]).length;
  return `<section class="hero" aria-labelledby="hero-title"><div class="hero-copy">
    <div class="eyebrow">2026 年 12 月 27 日至 2027 年 1 月 15 日</div>
    <h1 id="hero-title">AMC8备考计划</h1>
    <p class="sub">20 天 · 共 32 小时 · 平日 1 小时，周末和元旦 3 小时</p>
    <div class="actions">${btn("today","今日计划","","button solid")}${btn("print-plan","打印计划")}</div>
  </div><div class="hero-data"><div class="eyebrow">计划完成度</div>
    <div class="progress-num">${completed}<span> / ${plan.length} 天</span></div>
    <div class="progress-track" aria-label="已勾选任务 ${checked} 项，共 ${activeTasks.length} 项" role="progressbar" aria-valuemin="0" aria-valuemax="${activeTasks.length}" aria-valuenow="${checked}"><span style="width:${checked/activeTasks.length*100}%"></span></div>
    <p>已勾选 ${checked} / ${activeTasks.length} 项 · ${due().length} 道错题到期</p></div></section>
  ${renderGuide()}
  <section id="planner" class="section"><div class="section-heading"><div><h2>${week.name}</h2><p>${week.goal}</p></div></div>
  <div class="planner"><aside class="card rail" aria-label="选择学习日期">
    <div class="week-label">${week.dates}</div><div class="week-grid">
    ${weeks.map((_,index)=>`<button type="button" data-action="week" data-week="${index}" aria-pressed="${day.week===index}">第 ${index+1} 周</button>`).join("")}</div>
    <div class="day-list">${days.map(d=>{
      const checked=tasksFor(d).filter(task=>state.done[task.key]).length;
      return `<button type="button" class="day-nav ${isDone(d)?"done":""} ${state.flags[d.id]?"flagged":""}" data-action="day" data-id="${d.id}" aria-label="${zhDate(d.date)} ${weekday(d.date)} ${d.title}，${checked}/${tasksFor(d).length} 项" ${d.id===selected?'aria-current="date"':""}>
        <span class="date">${zhDate(d.date)}</span><span class="title">${d.title}</span>
        <span class="state">${isDone(d)?"完成":state.flags[d.id]?"复盘":checked?`${checked}/${tasksFor(d).length}`:d.mock?"模考":"·"}</span></button>`;
    }).join("")}</div><div class="exam"><strong>正式考试 · 1/22 周五</strong><p>17:00–17:40（阿思丹大陆场）</p></div>
  </aside>${renderDay(day)}</div></section>
  <details class="card section expand"><summary>真题来源与复测规则</summary><div class="lesson-content">
    <p><strong>错题优先级</strong>　先练前 20 题里会做却丢分的题，再补反复出现的知识缺口。复测计划按次日、约第 3 天和第 7 天安排；再错会回到次日。</p>
    <p>${link(sources.event,"阿思丹场次公告")}　${link(sources.sample,"MAA 官方样卷")}　${link("https://live.poshenloh.com/past-contests/amc8","LIVE 历年真题")}　${link(sources.archive,"历年题卷与答案")}</p>
  </div></details>`;
}
function renderGuide() {
  return `<section class="section card guide" aria-labelledby="guide-title">
    <div class="section-heading"><div><h2 id="guide-title">我每天怎么学？</h2><p>先学会，再做题。错题留到下一次试一遍。</p></div></div>
    <ol class="guide-steps">
      <li><strong>打开当天计划</strong><span>点「今日计划」。先看今天学什么、每一项要用几分钟。</span></li>
      <li><strong>看图学一个方法</strong><span>打开知识卡。跟着例题走一遍，再自己做自测，最后看答案。</span></li>
      <li><strong>独立做真题</strong><span>读中文或英文，用草稿纸算，再选 A–E。猜的题要打勾。卡了约 90 秒还没有第一步，就先跳过。</span></li>
      <li><strong>重做错题，勾掉任务</strong><span>先遮住答案。写清「我在哪一步错了」「下次先做什么」。待复测的题去错题本找，完成一项就勾一项。</span></li>
    </ol>
    <p class="guide-close"><strong>20 天怎么走</strong>　第一阶段找弱点，第二阶段补知识，第三阶段练整卷和跳题。周末和 1 月 1 日分段学，中间休息。<strong>1 月 16–21 日不安排任务。</strong></p>
    ${isBreak(today())?'<p class="legend">今天在休息日内，没有学习任务。</p>':today()<plan[0].date?'<p class="legend">计划从 12 月 27 日开始。现在可以先熟悉网页和答题按钮。</p>':""}
  </section>`;
}
function renderDay(day) {
  const lessonKey=dailyLesson[day.id-1];
  const [name,body,example,check,answer]=lessons[lessonKey];
  const lesson=knowledge[lessonKey];
  const count=tasksFor(day).filter(t=>state.done[t.key]).length;
  return `<article id="day-detail" class="card day-card">
  <div class="day-top"><div><div class="eyebrow">${zhDate(day.date)} · ${weekday(day.date)} · ${day.type}</div><h2>${day.title}</h2><p>${day.goal}</p></div>
  <div class="day-time">${minutes(day)===180?"3 小时":"1 小时"}<span>${count} / ${tasksFor(day).length} 项</span></div></div>
  <div class="day-options">
  ${day.mock?btn("mock",`开始 ${day.mock} 真题`,`data-year="${day.mock}"`,"button small solid"):""}
  ${!day.mock?btn("daily-extra","按今日重点练新题",`data-id="${day.id}"`,"button small"): ""}
  ${btn("daily-queue",`做今日错题${due().length?`（${due().length}）`:""}`,"","button small")}
  ${btn("flag",state.flags[day.id]?"已标记待复盘":"标记待复盘",`data-id="${day.id}" aria-pressed="${Boolean(state.flags[day.id])}"`,`button small ${state.flags[day.id]?"flagged":""}`)}
  </div>
  <details class="lesson" ${day.type==="补知识"?"open":""}><summary>今日知识卡 · ${name}</summary><div class="lesson-content">
    <p>${body}</p>
    <figure class="math-diagram"><canvas width="880" height="356" role="img" data-diagram="${lesson.diagram}" aria-label="${diagramNotes[lesson.diagram]}"></canvas><figcaption>${diagramNotes[lesson.diagram]}</figcaption></figure>
    <h3>这几件事要会</h3><ul class="lesson-points">${lesson.points.map(([title,description])=>`<li><strong>${title}</strong>　${description}</li>`).join("")}</ul>
    <h3>跟着做一遍</h3><p>${example}</p><ol class="lesson-points">${lesson.steps.map(step=>`<li>${step}</li>`).join("")}</ol>
    <p class="lesson-warning"><strong>容易错的一步</strong>　${lesson.mistake}</p>
    <p><strong>自己试试</strong>　${check}</p>
    <details><summary>查看自测答案</summary><p>${answer}</p></details>
  </div></details>
  <ol class="task-list">${day.tasks.map(task=>{
    const ids=qs(task.text);
    if(task.rest) return `<li class="task task-rest"><span aria-hidden="true">☕</span><div><strong>${task.label}</strong><p>${task.text}</p></div><span class="minute">${task.minutes} 分钟</span></li>`;
    return `<li class="task ${state.done[task.key]?"is-done":""}"><input type="checkbox" id="t-${task.key}" data-task="${task.key}" ${state.done[task.key]?"checked":""}><div>
    <label for="t-${task.key}"><strong>${task.label}</strong></label><p>${task.text}</p>
    ${ids.length?`<div class="actions">${btn("practice-task",`练这组 ${ids.length} 题`,`data-ids="${ids.join(",")}" data-task-id="${task.key}"`,"button small")}</div>`:""}</div><span class="minute">${task.minutes} 分钟</span></li>`;
  }).join("")}</ol><div class="section-divider actions">
  ${plan[plan.indexOf(day)-1]?btn("day","前一天",`data-id="${plan[plan.indexOf(day)-1].id}"`,"button small ghost"):""}
  ${plan[plan.indexOf(day)+1]?btn("day","后一天",`data-id="${plan[plan.indexOf(day)+1].id}"`,"button small ghost"):""}
  ${day===plan.at(-1)?link(sources.event,"查看考试场次","button small ghost"):""}</div></article>`;
}
function options(values,current,placeholder) {
  return `<option value="">${placeholder}</option>`+values.map(value=>`<option value="${esc(value)}" ${String(value)===String(current)?"selected":""}>${esc(value)}</option>`).join("");
}
function available(q) { return Boolean(q.form)||!mockYears.includes(q.year) || Boolean(state.mocks[q.year]) || filters.unlocked; }
function renderBank() {
  const unique=items=>[...new Set(items)];
  const kinds=unique(allQuestions.filter(q=>!filters.module||q.module===filters.module).map(q=>q.kind));
  const matches=allQuestions.filter(q=>available(q)&&(!filters.module||q.module===filters.module)&&(!filters.kind||q.kind===filters.kind)&&(!filters.difficulty||q.difficulty===filters.difficulty)&&(!filters.year||q.year===Number(filters.year))&&(!filters.form||(q.form||"standard")===filters.form)&&(!filters.status||questionStatus(q.key)===filters.status));
  const field=(k,label,values)=>`<label class="field">${label}<select data-filter="${k}">${options(values,filters[k],"全部")}</select></label>`;
  return `<div class="page-head"><h1>真题题库</h1><p>标准卷 ${bank.length} 道可切换中英对照。地区卷另收录 ${alternateBank.length} 道，按相应版本的题号做题。</p></div>
  <details class="card expand coverage"><summary>查看收录范围与卷别来源</summary><div class="lesson-content">
    <p>标准卷完整收录 2016–2026 有考试的 10 个年份，每年 25 题。中英是同一份卷，共用一个作答记录。往前的年份可在 ${link(sourceRoot+"/zh/past-contests/amc8","LIVE 历年真题库")} 查看。</p>
    <table class="paper-table"><thead><tr><th>地区卷</th><th>已纳入题库</th></tr></thead><tbody>
    ${Object.values(variantForms).map(v=>`<tr><td>${v.year} ${v.label}<br>${link(v.source,"来源")}${v.extra?" · "+link(v.extra,"其他公开资料"):""}</td><td>${v.answers.length} / 25 道入库${v.answers.includes("?")?` · ${[...v.answers].filter(x=>x!=="?").length} 道可判分`:""}<br>${v.detail}</td></tr>`).join("")}
    </tbody></table><p>2027 年试卷尚未公开。地区卷分档为练习参考，样页版答案为该题逐题核算。</p>
  </div></details>
  <div class="card info-panel"><div class="filter-grid">
    ${field("module","知识模块",unique(bank.map(q=>q.module)))}${field("kind","题型",kinds)}${field("difficulty","难度",["基础","进阶","挑战"])}
    ${field("year","年份",unique(bank.map(q=>q.year)))}${field("status","练习状态",["未做","待复测","已掌握","待核对"])}
    <label class="field">卷别<select data-filter="form"><option value="">全部</option><option value="standard" ${filters.form==="standard"?"selected":""}>标准卷</option>
    ${Object.entries(variantForms).map(([key,v])=>`<option value="${key}" ${filters.form===key?"selected":""}>${v.year} ${v.label}</option>`).join("")}</select></label></div>
    <label class="check-line"><input type="checkbox" id="unlock" ${filters.unlocked?"checked":""}>显示尚未做过的模考卷题目</label></div>
  <div class="section-heading"><div class="status-line">找到 ${matches.length} 道${filters.unlocked?"":" · 首次模考前保留对应年份的真题"}</div>
  ${matches.length?btn("bank-set","练最多 5 道未做题",`data-ids="${matches.filter(q=>!last(q.key)).slice(0,5).map(q=>q.key).join(",")}"`,"button small solid"):""}</div>
  <div class="question-grid">${matches.slice(0,limit).map(q=>`<article class="card question-card"><h3>${row(q)}</h3><p class="muted">${q.module} · ${q.kind}</p><div>${badge(q.difficulty,"level-"+q.difficulty)} ${badge(questionStatus(q.key))}</div>
  <div class="actions">${btn("question",questionStatus(q.key)==="待复测"?"复测":"做题",`data-id="${q.key}"`,"button small")}</div></article>`).join("")}</div>
  ${matches.length===0?'<p class="empty">没有匹配题目。可以调整筛选，或在需要时显示模考卷题目。</p>':""}
  ${matches.length>limit?`<div class="mini-nav">${btn("more","显示更多")}</div>`:""}`;
}
function errorEntries(filter=errorFilter) {
  return Object.entries(state.errors).filter(([id,e])=>byKey.has(id)&&(filter==="all"||filter==="due"&&e.stage<3&&e.due<=today()||filter==="pending"&&e.stage<3||filter==="again"&&e.misses>=2||filter==="cleared"&&e.stage>=3))
    .sort((a,b)=>(a[1].due||"9999").localeCompare(b[1].due||"9999")||b[1].misses-a[1].misses);
}
const errorTabs={due:"今日到期",pending:"待复测",again:"反复错",all:"全部错题",cleared:"已攻克"};
function renderErrors() {
  const entries=errorEntries();
  return `<div class="page-head"><h1>错题本</h1><p>答错、跳过和猜对的题会自动收录。二刷再错后会重新安排，连续通过三次复测后归为已攻克。</p></div>
  <div class="legend">错因先写清最早出错的那一步，再安排明天重做、后续变式和一周复测。</div>
  <div class="section-heading"><div class="filters">${Object.entries(errorTabs).map(([value,label])=>btn("error-filter",label,`data-filter="${value}" aria-pressed="${errorFilter===value}"`,`button small ${errorFilter===value?"active-filter":""}`)).join("")}</div>
    <div class="actions">${btn("print-errors","打印清单","","button small")}${btn("print-originals","打印含原题","","button small solid")}</div></div>
  ${entries.length?`<div class="mini-nav">${btn("error-set","开始这一组复测",`data-ids="${entries.filter(([,e])=>e.stage<3).slice(0,8).map(([id])=>id).join(",")}"`,"button small solid")} ${btn("add-error","手动加入真题","","button small")}</div>`:`<div class="empty"><p>这组目前没有错题。做一组练习后，结果就会记录在这里。</p>${btn("add-error","手动加入真题","","button small")}</div>`}
  ${entries.map(([id,e])=>{
    const q=byKey.get(id),a=last(id);
    return `<article class="card error-card"><div><h3>${row(q)} ${e.misses>=2?badge("反复错","warn"):""}</h3><p class="muted">${q.module} · ${q.kind} · ${q.difficulty} · 错 ${e.misses} 次</p>
    <p>${e.reason?esc(e.reason)+" · ":""}${esc(e.note||"可以补写错因和下次的检查动作。")}</p></div>
    <div><strong>${e.stage>=3?"已攻克":`复测 ${e.stage}/3`}</strong><p class="muted">${e.stage>=3?"":`下次 ${zhDate(e.due)}`}${a?` · 上次 ${a.choice || "未答"}`:""}</p></div>
    <div class="actions">${btn("question",e.stage?"再练":"重做",`data-id="${id}"`,"button small solid")}
    ${btn("variation","同类变式",`data-id="${id}"`,"button small")}${btn("edit-error","记错因",`data-id="${id}"`,"button small")}</div></article>`;
  }).join("")}`;
}
function renderMocks() {
  return `<div class="page-head"><h1>模考记录</h1><p>每套 25 道，限时 40 分钟。提交后会统计三段分数，并把错题、未答和猜对题加入错题本。</p></div>
  <div class="mocks-grid">${mockYears.map(year=>plan.find(d=>d.mock===year)??{mock:year,title:"备用模考",date:null}).map(d=>{
    const m=state.mocks[d.mock];
    return `<article class="card mock-card"><h3>${d.mock} 年真题</h3><p>${d.date?`计划 ${zhDate(d.date)} · ${d.title.split("｜").at(-1)}`:"备用模考 · 未排入日程"}</p>
    <div class="mock-score">${m?`${m.score} / 25`:"待模考"}</div>${m?`<p>前三段 ${m.segments.join(" / ")} · 独立做对 ${m.score-m.guessed}</p>`:""}
    <div class="actions">${btn("mock",state.drafts[d.mock]?"继续作答":m?"再做一套":"开始模考",`data-year="${d.mock}"`,"button small solid")}
    ${m?btn("mock-result","看结果",`data-year="${d.mock}"`,"button small"):""}</div></article>`;
  }).join("")}</div>`;
}

function openModal(content,wide=false) {
  modal.className=wide?"wide":"";
  modal.innerHTML=`<div class="dialog-inner">${content}</div>`;
  if(!modal.open) modal.showModal();
}
function heading(title) {
  return `<div class="dialog-head"><h2>${esc(title)}</h2>${btn("close","关闭","","button small")}</div>`;
}
function closeModal() {
  clearInterval(timer);
  paperRender++;
  modal.close();
}
modal.addEventListener("close",()=>{clearInterval(timer);paperRender++;session=null;});
function getPage(q) {
  return typeof paperPages!=="undefined" ? paperPages[q.year]?.[q.number-1]||1 : 1;
}
async function getPDF(year) {
  if (!pdfModule) pdfModule=import("./pdf-viewer.js").then(lib=>{
    lib.GlobalWorkerOptions.workerSrc=new URL("pdf-worker.js",location.href).href;
    return lib;
  });
  if(!pdfCache.has(year)) {
    pdfCache.set(year,pdfModule.then(lib=>lib.getDocument({url:paperUrl(year),useSystemFonts:true,isEvalSupported:false}).promise).catch(error=>{
      pdfCache.delete(year);throw error;
    }));
  }
  return pdfCache.get(year);
}
function paperShell(year,page) {
  const language=getLanguage();
  return `<div class="paper-pane"><div class="tools paper-tools">
    ${[["both","中英对照"],["zh","中文"],["en","英文原卷"]].map(([mode,label])=>btn("paper-language",label,`data-language="${mode}" aria-pressed="${mode===language}"`,`button small ${mode===language?"active-filter":""}`)).join("")}
  </div><div class="tools paper-tools" id="paper-navigation">
    ${language==="en"?`${btn("paper-prev","上一页","","button small")}${btn("paper-next","下一页","","button small")}
      ${btn("paper-zoom","放大","","button small")}<span id="page-label" class="muted">第 ${page} 页</span>
      ${link(paperUrl(year)+"#page="+page,"打开原卷","button small ghost")}`:
    `${session.mode==="mock"?`${btn("read-prev","上一题","","button small")}${btn("read-next","下一题","","button small")}
      <label class="field jump-question"><select aria-label="跳到题号" id="read-number">${Array.from({length:25},(_,i)=>`<option value="${i+1}" ${session.number===i+1?"selected":""}>第 ${i+1} 题</option>`).join("")}</select></label>`:""}
      ${link(sourceExam(year)+"#problem-"+(session.number||1),"查看题源","button small ghost")}`}
  </div><div id="paper-stage" class="pdf-stage" aria-label="历年真题原卷"><p class="muted">正在载入真题原卷…</p></div></div>`;
}
async function drawPaper() {
  const current=session;
  if(!current||!$("#paper-stage")) return;
  const request=++paperRender;
  const stage=$("#paper-stage");
  stage.setAttribute("aria-busy","true");
  const language=getLanguage();
  if(language!=="en") {
    const number=current.number||1;
    const select=$("#read-number");
    if(select) select.value=number;
    try {
      const material=await bilingualQuestion(current.year,number,language);
      if(request===paperRender&&stage.isConnected) {
        stage.replaceChildren(material);stage.classList.add("reading-stage");stage.scrollTop=0;
      }
    } catch {
      if(request===paperRender&&stage.isConnected) stage.innerHTML=`<p class="reading-status">双语题源暂时无法打开。你可以重试、打开来源或切换为英文原卷。</p>
      <div class="tools">${btn("read-retry","重试","","button small")}${link(sourceExam(current.year)+"#problem-"+number,"打开双语题源","button small")}</div>`;
    } finally {if(request===paperRender&&stage.isConnected)stage.removeAttribute("aria-busy");}
    return;
  }
  try {
    const doc=await getPDF(current.year);
    if(request!==paperRender||!stage.isConnected) return;
    current.page=Math.max(1,Math.min(current.page,doc.numPages));
    current.pages=doc.numPages;
    $("#page-label").textContent=`第 ${current.page}/${doc.numPages} 页`;
    const page=await doc.getPage(current.page);
    if(request!==paperRender||!stage.isConnected) return;
    const reference=page.getViewport({scale:1});
    const scale=Math.min(1.45,Math.max(280,stage.clientWidth-20) / reference.width)*(current.zoom?1.55:1);
    const density=Math.min(window.devicePixelRatio||1,2);
    const viewport=page.getViewport({scale:scale*density});
    const canvas=document.createElement("canvas");
    canvas.width=Math.ceil(viewport.width);
    canvas.height=Math.ceil(viewport.height);
    canvas.style.width=`${viewport.width/density}px`;
    canvas.style.height=`${viewport.height/density}px`;
    canvas.setAttribute("role","img");
    canvas.setAttribute("aria-label",`${current.year} 年原卷第 ${current.page} 页`);
    await page.render({canvasContext:canvas.getContext("2d"),viewport}).promise;
    if(request!==paperRender||!stage.isConnected) return;
    stage.replaceChildren(canvas);
    const q = current.mode==="question" ? byKey.get(current.ids[current.index]) : null;
    stage.scrollTop=q&&getPage(q)===current.page&&typeof paperPositions!=="undefined" ? (paperPositions[q.year]?.[q.number-1]||0)*scale : 0;
    stage.scrollLeft=0;
  } catch {
    if(request!==paperRender||!stage.isConnected) return;
    stage.innerHTML=`<p>未能在当前浏览器内渲染原卷。可直接在此窗口查看 PDF，或用上方的「打开原卷」。</p><iframe title="真题 PDF" src="${paperUrl(current.year)}#page=${current.page}" style="width:100%;height:85%;border:0"></iframe>`;
  } finally { if(request===paperRender&&stage.isConnected) stage.removeAttribute("aria-busy"); }
}
function record(id,choice,guessed=false) {
  const q=byKey.get(id),correct=q.answer===null?null:q.answer===choice;
  (state.attempts[id]??=[]).push({choice,guessed,correct,at:today()});
  let item=state.errors[id];
  if(correct===false||guessed||!choice) {
    item??={stage:0,misses:0,last:null,note:"",reason:""};
    if(correct===false) item.misses++;
    item.stage=0;
    item.due=nextReview(today(),1);
    item.last=today();
    state.errors[id]=item;
  } else if(correct===true&&item && item.stage<3 && item.last!==today()) {
    item.stage++;
    item.last=today();
    item.due=item.stage===3?null:nextReview(today(),item.stage===1?2:4);
  }
  return {correct,choice,guessed};
}
function markQuestion(id) {
  state.errors[id]??={stage:0,misses:0,last:today(),due:nextReview(today(),1),note:"",reason:""};
  storeState();
  render();
}
function startQuestions(ids,taskId) {
  const all=[...new Set(ids)].filter(id=>byKey.has(id));
  if(!all.length) {notify("当前没有可练的题目。");return;}
  session={mode:"question",ids:all,index:0,taskId,results:[],zoom:false};
  openQuestion();
}
function variantPaperShell(q) {
  const form=variantForms[q.form], page=form.pages[q.number-1];
  const original=variantSource(q);
  return `<div class="paper-pane">
  <div class="tools paper-tools">${link(original,form.pdf?"打开中文原卷对应页":"打开原始样页","button small solid")}
  ${form.extra?link(form.extra,"查看其他题源","button small ghost"):""}</div>
  ${form.pdf?`<div class="legend">第 ${q.number} 题在承办方公布的 PDF 第 ${page} 页。原卷将在另一个标签页打开，可以回到这里提交答案。</div>`:!page?
  `<div class="legend">请在公开整理稿或扫描件中找到第 ${q.number} 题，再回到这里作答。${q.answer?"":"这道题的选项答案仍待核对。"}</div>`:
  `<div id="variant-stage" class="pdf-stage variant-stage" data-offset="${form.cuts[q.number-1]||0}"><img src="${original}" alt="${row(q)} · 公开题卷样页">
  ${form.continuation?.includes(q.number)&&form.images[page]?`<img src="${form.images[page]}" alt="本题选项续页">`:""}</div>`}
  <p class="muted">${link(form.source,"出处")} · ${q.form==="asdan26"||q.form==="tw26"?"当前可确认的阅读版本为中文。":"样页为中英双语。"} </p></div>`;
}
function openQuestion() {
  const q=byKey.get(session.ids[session.index]);
  session.year=q.year;
  session.number=q.number;
  session.page=getPage(q);
  const result=session.results[session.index];
  const review=state.errors[q.key];
  const isLast=session.index===session.ids.length-1;
  openModal(`${heading(row(q))}<div class="practice-grid">${q.form?variantPaperShell(q):paperShell(q.year,session.page)}<div>
    <div class="tools">${badge(q.module)} ${badge(q.kind)} ${badge(q.difficulty,"level-"+q.difficulty)}</div>
    <p class="muted">第 ${session.index+1}/${session.ids.length} 道 · 在原卷找第 ${q.number} 题。</p>
    ${review?`<p class="muted">已错 ${review.misses} 次 · 复测 ${review.stage}/3</p>`:""}
    ${result?`<div class="result-line ${result.correct===false?"wrong":""}"><strong>${result.correct===null?"作答已保存，答案待核对":result.correct?"答对":"已加入错题复测"}</strong><br>本次 ${result.choice||"未答"}${q.answer?" · 正确选项 "+q.answer:""}${result.guessed?" · 已标记猜题":""}</div>
      <div class="actions">${q.form?link(variantForms[q.form].keySource||variantForms[q.form].source,"核对本卷来源","button small"):link(solutionUrl(q.year,q.number),"看单题解析","button small")+link(solutionYear(q.year),"整卷解析","button small ghost")}
      ${btn("mark-question","加入错题",`data-id="${q.key}"`,"button small")}</div>
      <div class="actions" style="margin-top:10px">${isLast?btn("finish-set","完成这一组","","button solid"):btn("question-next","下一道","","button solid")}</div>`
      :`<form id="question-form"><fieldset style="padding:0;border:0;margin:8px 0"><legend>输入答案</legend><div class="option-group">
        ${[..."ABCDE"].map(letter=>`<label><input type="radio" name="choice" value="${letter}" required>${letter}</label>`).join("")}</div></fieldset>
        <label class="check-line"><input type="checkbox" name="guessed">这一题是猜的</label>
        <div class="actions"><button class="button solid" type="submit">${q.answer?"提交判分":"保存作答"}</button>${btn("question-skip","先记为未答")}
        ${btn("mark-question","标记复盘",`data-id="${q.key}"`,"button small")}</div></form>`}
    </div></div>`,true);
  if(!q.form) drawPaper();
  else {
    const pane=$("#variant-stage"), img=pane?.querySelector("img");
    if(img) {
      const scroll=()=>pane.scrollTop=img.clientHeight*Number(pane.dataset.offset)/100;
      if(img.complete) scroll();else img.addEventListener("load",scroll,{once:true});
    }
  }
}
function submitQuestion(choice,guessed=false) {
  if(session.results[session.index]) return;
  session.results[session.index]=record(session.ids[session.index],choice,guessed);
  storeState();render();openQuestion();
}
function finishSet() {
  const done=session.results.filter(r=>r.correct&&!r.guessed).length;
  if(session.taskId&&taskKeys.has(session.taskId)) state.done[session.taskId]=true;
  storeState();render();
  const total=session.results.length;
  const taskId=session.taskId;
  session={mode:"complete"};
  const ungraded=session.results.filter(r=>r.correct===null).length;
  openModal(`${heading("本组已完成")}<p class="result-line">独立做对 <strong>${done} / ${total-ungraded}</strong> 道可判分题。${ungraded?`另有 ${ungraded} 道已保存，答案待核对。`:""}${taskId?"已勾选对应日程任务。":""}</p>
    <div class="actions">${btn("close","返回")}${btn("open-errors","看错题","","button solid")}</div>`);
}
function mockDraft(year) { return state.drafts[year]??={start:0,choices:{},guesses:{}}; }
function startMock(year) {
  if(!mockYears.includes(year)) return;
  session={mode:"mock",year,page:1,number:1,zoom:false};
  openMock();
}
function openMock() {
  clearInterval(timer);
  const year=session.year,draft=mockDraft(year);
  openModal(`${heading(year+" 年整卷模考")}<div class="practice-grid">${paperShell(year,session.page)}
    <div><div class="tools"><span id="mock-time" class="timer">40:00</span>
    ${draft.start?"":btn("timer-start","开始计时","","button small")}</div>
    <p class="muted">A–E 区录入答案，勾选「猜」表示不确定。作答会保存，可关闭后继续。</p>
    <form id="mock-form"><div class="answer-sheet">
    ${Array.from({length:25},(_,i)=>i+1).map(n=>`<label class="answer-row"><span>${n}</span><select class="answer-select" aria-label="第 ${n} 题答案" data-mock-choice="${n}">${options([..."ABCDE"],draft.choices[n],"空")}</select>
      <input type="checkbox" aria-label="第 ${n} 题猜答" title="猜答" data-mock-guess="${n}" ${draft.guesses[n]?"checked":""}></label>`).join("")}
    </div><div class="actions" style="margin-top:9px"><button class="button solid" type="submit">交卷判分</button></div><p id="exam-message" class="muted" role="status"></p></form></div></div>`,true);
  const update=()=>{
    if(!draft.start) return;
    const time=Math.max(0,2400-Math.floor((Date.now()-draft.start)/1000));
    const clock=$("#mock-time");
    if(clock) clock.textContent=`${String(Math.floor(time/60)).padStart(2,"0")}:${String(time%60).padStart(2,"0")}`;
    if(!time&&$("#exam-message")) $("#exam-message").textContent="40 分钟已到，请交卷。";
  };
  update();timer=setInterval(update,500);drawPaper();
}
function submitMock() {
  const year=session.year,draft=mockDraft(year);
  const answered=Object.values(draft.choices).filter(Boolean).length;
  if(answered<25&&!window.confirm(`已作答 ${answered} / 25 题。空题按 0 分并进入错题本。交卷吗？`)) return;
  clearInterval(timer);
  const items=bank.filter(q=>q.year===year).map(q=>({id:q.key,...record(q.key,draft.choices[q.number]||"",Boolean(draft.guesses[q.number]))}));
  const segments=[items.slice(0,15),items.slice(15,20),items.slice(20)].map(group=>group.filter(a=>a.correct).length);
  const score=segments.reduce((sum,n)=>sum+n,0);
  state.mocks[year]={score,segments,guessed:items.filter(a=>a.correct&&a.guessed).length,items,at:today()};
  delete state.drafts[year];
  const day=plan.find(d=>d.mock===year),task=day?.tasks.find(t=>t.label==="整卷");
  if(task) state.done[task.key]=true;
  storeState();render();showMockResult(year);
}
function showMockResult(year) {
  const m=state.mocks[year];
  if(!m) return;
  session={mode:"result"};
  openModal(`${heading(year+" 年模考结果")}<div class="result-line">卷面 <strong>${m.score}/25</strong> · 独立做对 <strong>${m.score-m.guessed}</strong> · 猜对 ${m.guessed} 道</div>
  <p>第 1–15 题 ${m.segments[0]}/15 · 第 16–20 题 ${m.segments[1]}/5 · 第 21–25 题 ${m.segments[2]}/5</p>
  <table class="paper-table"><thead><tr><th>题号</th><th>作答</th><th>正确选项</th><th>结果</th></tr></thead><tbody>
  ${m.items.map((a,i)=>`<tr><td>${i+1}</td><td>${a.choice||"空"}</td><td>${byKey.get(a.id).answer}</td><td>${a.correct?a.guessed?"猜对":"正确":btn("question","重做",`data-id="${a.id}"`,"button small")}</td></tr>`).join("")}</tbody></table>
  <div class="actions" style="margin-top:10px">${link(solutionYear(year),"看整卷解析","button small")}${btn("open-errors","去错题本","","button small solid")}</div>`);
}
function editError(id) {
  const q=byKey.get(id), e=state.errors[id];
  if(!q||!e) return;
  openModal(`${heading(row(q)+" · 错因")}<form id="note-form" class="dialog-stack" data-id="${id}">
  <label class="field">主要错因<select name="reason">${options(["知识点","审题","计算","方法或超时","猜对或不确定"],e.reason,"请选择")}</select></label>
  <label class="field">当时卡在哪一步？下次先做什么？<textarea name="note" maxlength="500" placeholder="例如：看到直径先除以 2，再代入面积公式。">${esc(e.note)}</textarea></label>
  <div class="actions"><button class="button solid" type="submit">保存错因</button></div></form>`);
}
function addError() {
  openModal(`${heading("手动加入错题")}<form id="manual-form" class="dialog-stack">
  <label class="field">年份<select required name="year">${options([...new Set(bank.map(q=>q.year))],"","请选择")}</select></label>
  <label class="field">题号<input name="number" type="number" min="1" max="25" required></label>
  <button class="button solid" type="submit">加入错题本</button></form>`);
}
function variation(id) {
  const q=byKey.get(id);
  const candidates=allQuestions.filter(candidate=>candidate.key!==id&&available(candidate)&&candidate.module===q.module);
  candidates.sort((a,b)=>Number(Boolean(last(a.key)))-Number(Boolean(last(b.key)))||
    Number(b.kind===q.kind)-Number(a.kind===q.kind)||Math.abs(a.rating-q.rating)-Math.abs(b.rating-q.rating));
  startQuestions(candidates.slice(0,3).map(candidate=>candidate.key));
}
function dailyExtra(id) {
  const day=plan.find(d=>d.id===id);
  const priority=preferredModule[dailyLesson[id-1]];
  const todays=new Set(day.tasks.flatMap(task=>qs(task.text)));
  const weak={};
  for(const [key,e] of pending()) {
    const module=byKey.get(key)?.module;
    if(module) weak[module]=(weak[module]||0)+1+e.misses;
  }
  const pool=allQuestions.filter(q=>available(q)&&!todays.has(q.key)&&!last(q.key));
  const score=q=>Number(q.module===priority)*100+(priority?0:weak[q.module]||0)*10-Number(q.difficulty==="挑战")*3;
  pool.sort((a,b)=>score(b)-score(a)||a.rating-b.rating);
  startQuestions(pool.slice(0,4).map(q=>q.key));
}

function printPlan() {
  $("#print-root").innerHTML=weeks.map((week,i)=>`<section>
  <h1>AMC8备考计划</h1><h2>第 ${i+1} 阶段 · ${week.name}　${week.dates}</h2>
  <p class="print-note">${week.goal}　平日 60 分钟，周末和元旦 180 分钟。1 月 16–21 日休息。</p>
  ${i===0?'<p class="print-note"><strong>我每天怎么学？</strong> 打开当天计划，先看图和例题，再独立做题。卡住先标记跳过。到错题本遮住答案重做，完成一项勾一项。</p>':""}
  ${plan.filter(d=>d.week===i).map(d=>`<article class="print-day">
    <h3>${zhDate(d.date)} ${weekday(d.date)}　${d.title}　${minutes(d)} 分钟</h3>
    ${d.tasks.map(t=>`<p class="print-task"><span>${t.rest?"　":state.done[t.key]?"☑":"□"} ${t.minutes}′</span><span><strong>${t.label}</strong>　${t.text}</span></p>`).join("")}
  </article>`).join("")}
  <p class="print-page-footer">正式考试 1/22 周五 17:00–17:40（阿思丹大陆场） · ${link(sources.archive,"历年真题与答案")} · ${link(sources.event,"场次公告")}</p>
  </section>`).join("");
  document.title="AMC8备考计划";
}
function printErrors() {
  const items=errorEntries();
  $("#print-root").innerHTML=`<section><h1>AMC 8 · 错题复测单</h1><p>${today()} · ${errorTabs[errorFilter]} · 共 ${items.length} 道</p>
  <p class="print-note">用题号在原卷中重新做题。每题写下答案和关键步骤，用勾记录复测，最后再对答案。</p>
  <table class="paper-table"><thead><tr><th>题目与模块</th><th>错因与提醒</th><th>下次复测与记录</th></tr></thead>
  <tbody>${items.map(([id,e])=>{
    const q=byKey.get(id),attempt=last(id);
    return `<tr><td>${link(q.form?variantSource(q):paperUrl(q.year)+"#page="+getPage(q),row(q))}<br>${q.module} · ${q.kind}<br>错 ${e.misses} 次</td>
    <td>${esc([e.reason,e.note].filter(Boolean).join(" · ")||"________________________________")}<br><br>关键步骤 _____________________</td>
    <td>${e.stage>=3?"已攻克":e.due}<br>${attempt?`上次：${attempt.choice||"未答"}<br>`:""}□ 第一次　□ 第二次　□ 第三次</td></tr>`;
  }).join("")}</tbody></table>${items.length?"":"<p>该筛选下暂无错题。</p>"}</section>`;
  document.title="AMC 8｜错题复测单";
  window.print();
}
async function questionImages(q) {
  const doc=await getPDF(q.year);
  const first=getPage(q);
  const next=byKey.get(`${q.year}-${q.number+1}`);
  const nextPage=next?getPage(next):first+1;
  const nextTop=next ? paperPositions[q.year][next.number-1] : 0;
  const last=nextPage>first && nextTop>90 ? nextPage : Math.max(first,nextPage-1);
  const images=[];
  for(let number=first;number<=Math.min(last,doc.numPages);number++) {
    const page=await doc.getPage(number);
    const scale=1.45;
    const viewport=page.getViewport({scale});
    const top=number===first ? Math.max(0,paperPositions[q.year][q.number-1]-6) : 36;
    const bottom=next&&number===nextPage ? nextTop-3 : viewport.height/scale-24;
    if(bottom<=top) continue;
    const canvas=document.createElement("canvas");
    canvas.width=Math.round(viewport.width);
    canvas.height=Math.round((bottom-top)*scale);
    await page.render({canvasContext:canvas.getContext("2d"),viewport,transform:[1,0,0,1,0,-top*scale]}).promise;
    images.push(canvas.toDataURL("image/png"));
  }
  return images;
}
async function printOriginals(button) {
  const selected=errorEntries();
  if(!selected.length) {notify("当前筛选下暂无错题。");return;}
  button.disabled=true;
  let missing=0;
  const sheets=[];
  for(const [index,[id,e]] of selected.entries()) {
    button.textContent=`准备 ${index+1}/${selected.length}`;
    const q=byKey.get(id);
    let images=[],bilingual=null;
    if(q.form&&variantForms[q.form].images?.[variantForms[q.form].pages[q.number-1]-1]) images=[variantSource(q)];
    else if(q.form) missing++;
    else {
      if(getLanguage()!=="en") try {bilingual=await bilingualQuestion(q.year,q.number,getLanguage());} catch {}
      if(!bilingual) try {images=await questionImages(q);} catch {missing++;}
    }
    sheets.push(`<section><h1>AMC 8 · 错题重做</h1><h2>${row(q)} · ${q.module}</h2>
      <p class="print-note">${q.kind} · ${q.difficulty} · 已错 ${e.misses} 次 · 第 ${index+1}/${selected.length} 道</p>
      <div class="print-original ${images.length>1?"multi":""}">${bilingual?.outerHTML||images.map((src,i)=>`<img src="${src}" alt="${row(q)} 原题第 ${i+1} 段">`).join("")}
      ${images.length||bilingual?"":`<p>${link(q.form?variantSource(q):paperUrl(q.year)+"#page="+getPage(q),"打开原卷对应页")}</p>`}</div>
      <div class="working-space"><p>本次答案 ______　日期 ______　复测 □ 一刷　□ 二刷　□ 三刷</p><p>我的解法</p></div>
      <p>错因提示　${esc([e.reason,e.note].filter(Boolean).join(" · ")||"________________________________")}</p>
      <p class="print-note">${link(q.form?variantSource(q):paperUrl(q.year)+"#page="+getPage(q),q.form?"本卷题源":"题源：MAA 历年试题，LIVE 排版")}</p></section>`);
  }
  $("#print-root").innerHTML=sheets.join("");
  await Promise.all([...$("#print-root").querySelectorAll("img")].map(img=>img.decode().catch(()=>{})));
  button.disabled=false;
  button.textContent="打印含原题";
  if(missing) notify(`${missing} 道原题未能加载，打印版保留了原卷链接。`);
  document.title="AMC 8｜错题重做练习";
  window.print();
}
window.addEventListener("afterprint",()=>{document.title="AMC8备考计划";});
function readSnapshot() {
  try {
    const raw=new URLSearchParams(location.hash.slice(1)).get("progress");
    if(!raw||raw.length>800) return null;
    const obj=JSON.parse(atob(raw));
    return Number.isInteger(obj.count)&&obj.count>=0&&obj.count<=27&&Number.isInteger(obj.tasks)&&obj.tasks>=0&&obj.tasks<=113&&Number.isInteger(obj.errors)&&obj.errors>=0&&obj.errors<=allQuestions.length&&(obj.best===null||Number.isInteger(obj.best)&&obj.best>=0&&obj.best<=25)?obj:null;
  } catch { return null; }
}
function share() {
  const url=location.href.split(/[?#]/)[0];
  const scores=Object.values(state.mocks).map(m=>m.score);
  const summary={count:plan.filter(isDone).length,tasks:activeTasks.filter(t=>state.done[t.key]).length,errors:pending().length,best:scores.length?Math.max(...scores):null};
  openModal(`${heading("分享备考计划")}<div class="dialog-stack">
    <label class="field">计划链接<input id="share-url" readonly value="${esc(url)}"></label>
    ${btn("copy-url","复制计划链接","","button solid")}
    <label class="field">进度快照链接<input id="share-progress" readonly value="${esc(url+"#progress="+encodeURIComponent(btoa(JSON.stringify(summary))))}"></label>
    ${btn("copy-progress","复制进度快照")}
    <p class="muted">快照只含完成数、待复测数和最高模考分。实际记录留在当前浏览器。换设备继续练习时，请导出再导入备份。</p></div>`);
}
async function copy(selector) {
  const field=$(selector);
  if(!field) return;
  try {await navigator.clipboard.writeText(field.value);notify("链接已复制。");}
  catch {field.focus();field.select();if(document.execCommand("copy")) notify("链接已复制。");}
}
function exportState() {
  const url=URL.createObjectURL(new Blob([JSON.stringify({format:key,data:state},null,2)],{type:"application/json"}));
  const a=document.createElement("a");a.href=url;a.download=`AMC8-进度备份-${today()}.json`;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function importState(file) {
  try {
    if(file.size>3000000) throw Error();
    const parsed=JSON.parse(await file.text());
    const data=parsed.data;
    if(parsed.format!==key||!data||!Object.keys(fresh()).every(k=>data[k]&&typeof data[k]==="object"&&!Array.isArray(data[k]))) throw Error();
    const validChoice=v=>["","A","B","C","D","E"].includes(v);
    const validDate=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v);
    const validAttempt=a=>a&&validChoice(a.choice)&&(typeof a.correct==="boolean"||a.correct===null)&&typeof a.guessed==="boolean";
    for(const [k,e] of Object.entries(data.errors)) if(!byKey.has(k)||!e||!Number.isInteger(e.stage)||e.stage<0||e.stage>3||!Number.isInteger(e.misses)||e.misses<0||e.stage<3&&!validDate(e.due)||typeof e.reason!=="string"||typeof e.note!=="string") throw Error();
    for(const [k,attempts] of Object.entries(data.attempts)) if(!byKey.has(k)||!Array.isArray(attempts)||!attempts.every(validAttempt)) throw Error();
    for(const [year,m] of Object.entries(data.mocks)) if(!mockYears.includes(Number(year))||!m||!Number.isInteger(m.score)||!Number.isInteger(m.guessed)||!Array.isArray(m.segments)||m.segments.length!==3||!m.segments.every(Number.isInteger)||!Array.isArray(m.items)||m.items.length!==25||!m.items.every(a=>validAttempt(a)&&byKey.has(a.id))) throw Error();
    for(const [year,d] of Object.entries(data.drafts)) if(!mockYears.includes(Number(year))||!d||!Number.isFinite(d.start)||!d.choices||!Object.values(d.choices).every(validChoice)||!d.guesses||!Object.values(d.guesses).every(v=>typeof v==="boolean")) throw Error();
    if(!window.confirm("用备份替换当前浏览器里的进度、成绩和错题吗？")) return;
    state=Object.fromEntries(Object.keys(fresh()).map(k=>[k,data[k]]));storeState();render();notify("备份已导入。");
  } catch {notify("无法读取这份备份。请选择从本网站导出的 JSON 文件。");}
}
function goDay(id,scroll=false) {
  if(!plan.some(day=>day.id===id)) return;
  selected=id;render();
  if(scroll) $("#planner").scrollIntoView({block:"start",behavior:"smooth"});
}
document.addEventListener("click",event=>{
  const el=event.target.closest("button[data-action],button[data-view]");
  if(!el) return;
  if(el.dataset.view) {nav(el.dataset.view);return;}
  const {action,id,year,taskId,week,filter,ids}=el.dataset;
  const group=()=>String(ids||"").split(",").filter(Boolean);
  switch(action) {
    case "today":if(isBreak(today())) notify("1 月 16–21 日没有学习任务。");else goDay(nextDay().id,true);break;
    case "week":goDay(plan.find(d=>d.week===Number(week)).id);$("[data-week='"+week+"']")?.focus({preventScroll:true});break;
    case "day":goDay(Number(id));$("[data-action='day'][data-id='"+id+"']")?.focus({preventScroll:true});break;
    case "flag":state.flags[id]=!state.flags[id];storeState();render();break;
    case "practice-task":startQuestions(group(),taskId);break;
    case "question":startQuestions([id]);break;
    case "bank-set":case "error-set":startQuestions(group());break;
    case "daily-queue":if(due().length) startQuestions(due().slice(0,5).map(([k])=>k));else{errorFilter="pending";nav("errors");}break;
    case "daily-extra":dailyExtra(Number(id));break;
    case "question-skip":submitQuestion("");break;
    case "question-next":session.index++;openQuestion();break;
    case "finish-set":finishSet();break;
    case "mark-question":markQuestion(id);notify("已标记，明天可以复测。");break;
    case "variation":variation(id);break;
    case "error-filter":errorFilter=filter;render();break;
    case "edit-error":editError(id);break;
    case "add-error":addError();break;
    case "open-errors":closeModal();errorFilter="pending";nav("errors");break;
    case "close":closeModal();break;
    case "mock":startMock(Number(year));break;
    case "mock-result":showMockResult(Number(year));break;
    case "timer-start":mockDraft(session.year).start=Date.now();storeState();openMock();break;
    case "paper-prev":if(session.page>1){session.page--;drawPaper();}break;
    case "paper-next":if(session.page<(session.pages||100)){session.page++;drawPaper();}break;
    case "paper-zoom":session.zoom=!session.zoom;el.textContent=session.zoom?"适应宽度":"放大";drawPaper();break;
    case "paper-language":
      setLanguage(el.dataset.language);
      if(session.mode==="mock") session.page=getPage(byKey.get(`${session.year}-${session.number||1}`));
      if(session.mode==="mock") openMock();else openQuestion();
      break;
    case "read-prev":case "read-next":
      session.number=Math.min(25,Math.max(1,session.number+(action==="read-next"?1:-1)));
      drawPaper();break;
    case "read-retry":drawPaper();break;
    case "more":limit+=21;render();break;
    case "print-plan":printPlan();window.print();break;
    case "print-errors":printErrors();break;
    case "print-originals":printOriginals(el);break;
    case "share":share();break;
    case "copy-url":copy("#share-url");break;
    case "copy-progress":copy("#share-progress");break;
    case "dismiss-snapshot":snapshot=null;history.replaceState(null,"",location.href.split("#")[0]);render();break;
    case "export":exportState();break;
    case "import":$("#import-file").click();break;
  }
});
document.addEventListener("change",event=>{
  const el=event.target;
  if(el.dataset.task) {
    const taskId=el.dataset.task;
    const lesson=$(".lesson")?.open;
    state.done[taskId]=el.checked;storeState();render();
    if($(".lesson")) $(".lesson").open=lesson;
    $("[data-task='"+taskId+"']")?.focus({preventScroll:true});
  }
  if(el.dataset.filter) {
    filters[el.dataset.filter]=el.value;
    if(el.dataset.filter==="module") filters.kind="";
    limit=21;render();$("[data-filter='"+el.dataset.filter+"']")?.focus({preventScroll:true});
  }
  if(el.id==="unlock") {filters.unlocked=el.checked;limit=21;render();$("#unlock")?.focus({preventScroll:true});}
  if(el.id==="read-number") {session.number=Number(el.value);drawPaper();}
  if(el.dataset.mockChoice) {mockDraft(session.year).choices[el.dataset.mockChoice]=el.value;storeState();}
  if(el.dataset.mockGuess) {mockDraft(session.year).guesses[el.dataset.mockGuess]=el.checked;storeState();}
  if(el.id==="import-file"&&el.files[0]) {importState(el.files[0]);el.value="";}
});
document.addEventListener("submit",event=>{
  const form=event.target;
  event.preventDefault();
  const data=new FormData(form);
  if(form.id==="question-form"&&data.get("choice")) submitQuestion(data.get("choice"),data.has("guessed"));
  if(form.id==="mock-form") submitMock();
  if(form.id==="note-form") {
    const e=state.errors[form.dataset.id];e.reason=data.get("reason");e.note=data.get("note").trim();
    storeState();closeModal();render();notify("错因已保存。");
  }
  if(form.id==="manual-form") {
    const id=`${data.get("year")}-${Number(data.get("number"))}`;
    if(byKey.has(id)) {markQuestion(id);closeModal();errorFilter="pending";render();notify("已加入错题本。");}
  }
});
window.addEventListener("storage",event=>{if(event.key===key){state=load();render();}});
if(new URLSearchParams(location.search).get("print")==="plan") printPlan();
render();
