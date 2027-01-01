"use strict";
const $ = (selector, base = document) => base.querySelector(selector);
const screen = $("#screen");
const modal = $("#dialog");
const allQuestions = [...bank,...alternateBank];
const byKey = new Map([...allQuestions,...fourthWeekQuestions].map(q => [q.key, q]));
const activeTasks = plan.flatMap(day => day.tasks.filter(task => !task.rest));
const mockYears = [2023,2020,2022,2024,2025,2026];
const mockSeconds = 40*60;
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
const fresh = () => ({done:{},flags:{},attempts:{},errors:{},mocks:{},mockHistory:{},drafts:{},restored:{},questionDrafts:{},dailyExtras:{}});
function load() {
  try { return {...fresh(),...JSON.parse(localStorage.getItem(key))}; }
  catch { return fresh(); }
}
let state = load();
let snapshot = readSnapshot();
let view = "plan";
let fourthWeekTopic = new URLSearchParams(location.search).get("week")==="4"?fourthWeek[0].id:null;
let selected = (plan.find(day => day.date === today()) ?? (today() > plan.at(-1).date ? plan.at(-1) : plan[0])).id;
const filters = {module:"",kind:"",difficulty:"",year:"",form:"",status:"",unlocked:false};
let limit = 21;
let errorFilter = "due";
let historyMode = "day";
let historyFilter = "";
let session = null;
let timer = null;
let toastTimer = null;
let paperRender = 0;
let pdfModule;
const pdfCache = new Map();
const esc = value => String(value ?? "").replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const zhDate = date => date ? date.slice(5).replace("-", "/") : "—";
const isDay = value => typeof value==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(value);
function mockResults(data,year) {
  const results=data.mockHistory[year]??[],latest=data.mocks[year];
  return latest&&JSON.stringify(results.at(-1))!==JSON.stringify(latest)?[...results,latest]:results;
}
const weekday = date => "周" + "日一二三四五六"[new Date(date+"T00:00:00Z").getUTCDay()];
const minutes = day => day.tasks.reduce((sum,task)=>sum+task.minutes,0);
const link = (url,title,cls="") => `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)}</a>`;
const btn = (action,title,data="",cls="button") => `<button class="${cls}" type="button" data-action="${action}" ${data}>${title}</button>`;
const badge = (s,cls="") => `<span class="badge ${cls}">${esc(s)}</span>`;
const paperName = (year,form) => `${year} 年 ${form?variantForms[form].label:"标准卷"}`;
const row = q => `${q.week4?"第四周自编练习":paperName(q.year,q.form)} · 第 ${q.number} 题`;
const paperUrl = year => `https://live.poshenloh.com/images/past-contests/pdf/amc8-${year}-exam.pdf`;
const paperQuestionUrl = q => paperUrl(q.year)+"#page="+getPage(q);
function storeState() {
  try { localStorage.setItem(key,JSON.stringify(state));return true; }
  catch { notify("浏览器无法保存。请用「作答记录」里的「导出备份」保留记录。");return false; }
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
const dailyPracticeTasks = day => tasksFor(day).map(task=>({key:task.key,ids:qs(task.text)})).filter(task=>task.ids.length);
const restoredDailyIds = () => Object.keys(state.restored).filter(id=>!byKey.get(id)?.week4);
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
  $("#snapshot").innerHTML=snapshot ? `<div class="legend">分享的进度快照 · 已完成 ${Math.min(snapshot.count,plan.length)}/${plan.length} 天 · 待复测 ${snapshot.errors} 题 ${snapshot.best===null?"":`· 最高模考 ${snapshot.best}/25`} ${btn("dismiss-snapshot","关闭","","text-button")}</div>` : "";
  screen.innerHTML={plan:renderPlan,bank:renderBank,errors:renderErrors,mocks:renderMocks,history:renderHistory}[view]();
  drawLessonDiagrams();
}
function renderWeekTabs(activeWeek) {
  return `<div class="week-grid">${weeks.map((_,index)=>`<button type="button" data-action="week" data-week="${index}" aria-pressed="${activeWeek===index}">第 ${index+1} 周</button>`).join("")}
    <button type="button" data-action="week-four" aria-pressed="${activeWeek===null}">第 4 周</button></div>`;
}
function renderPlan() {
  const day=plan.find(d=>d.id===selected)??plan[0], week=weeks[day.week], days=plan.filter(d=>d.week===day.week);
  const completed=plan.filter(isDone).length;
  return `<section class="hero" aria-labelledby="hero-title"><div class="hero-copy">
    <div class="eyebrow">2026 年 12 月 27 日至 2027 年 1 月 15 日</div>
    <h1 id="hero-title">AMC8备考计划</h1>
    <p class="sub">20 天 · 共 32 小时 · 平日 1 小时，周末和元旦 3 小时</p>
    <div class="actions">${btn("today","今日计划","","button solid")}${btn("print-plan","打印计划")}</div>
  </div><div class="hero-data"><div class="eyebrow">计划完成度</div>
    <div class="progress-num">${completed}<span> / ${plan.length} 天</span></div>
    <div class="progress-track" aria-label="计划已完成 ${completed} 天，共 ${plan.length} 天" role="progressbar" aria-valuemin="0" aria-valuemax="${plan.length}" aria-valuenow="${completed}"><span style="width:${completed/plan.length*100}%"></span></div></div></section>
  ${renderGuide()}
  ${fourthWeekTopic!==null?renderFourthWeek():`<section id="planner" class="section"><div class="section-heading"><div><h2>${week.name}</h2><p>${week.goal}</p></div></div>
  <div class="planner"><aside class="card rail" aria-label="选择学习日期">
    <div class="week-label">${week.dates}</div>${renderWeekTabs(day.week)}
    <div class="day-list">${days.map(d=>{
      const status=isDone(d)?"已完成":tasksFor(d).some(task=>state.done[task.key])?"进行中":"";
      return `<button type="button" class="day-nav ${isDone(d)?"done":""}" data-action="day" data-id="${d.id}" aria-label="${zhDate(d.date)} ${weekday(d.date)} ${d.title}${status?"，"+status:""}" ${d.id===selected?'aria-current="date"':""}>
        <span class="date">${zhDate(d.date)}</span><span class="title">${d.title}</span>
        <span class="state">${status||(d.mock?"模考":"·")}</span></button>`;
    }).join("")}</div><div class="exam"><strong>正式考试 · 1/22 周五</strong><p>17:00–17:40（阿思丹大陆场）</p></div>
  </aside>${renderDay(day)}</div></section>`}
  <details class="card section expand"><summary>真题来源与复测规则</summary><div class="lesson-content">
    <p><strong>错题优先级</strong>　先练前 20 题里会做却丢分的题，再补反复出现的知识缺口。复测计划按次日、约第 3 天和第 7 天安排；再错会回到次日。</p>
    <p>${link(sources.event,"阿思丹场次公告")}　${link(sources.sample,"MAA 官方样卷")}　${link("https://live.poshenloh.com/past-contests/amc8","LIVE 历年真题")}　${link(sources.archive,"历年题卷与答案")}</p>
  </div></details>`;
}
function renderGuide() {
  return `<section class="section card guide" aria-labelledby="guide-title">
    <h2 id="guide-title">总计划</h2>
    <p class="guide-close">第一阶段找弱点，第二阶段补知识，第三阶段练整卷和跳题。周末和 1 月 1 日分段学，中间休息。<strong>1 月 16–21 日不安排任务。</strong></p>
    ${isBreak(today())?'<p class="legend">今天在休息日内，没有学习任务。</p>':today()<plan[0].date?'<p class="legend">计划从 12 月 27 日开始。现在可以先熟悉网页和答题按钮。</p>':""}
  </section>`;
}
function renderDay(day) {
  const lessonKey=dailyLesson[day.id-1];
  const [name,body,example,check,answer]=lessons[lessonKey];
  const lesson=knowledge[lessonKey];
  const done=isDone(day);
  const mock=state.mocks[day.mock];
  const draft=state.drafts[day.mock];
  const hasPractice=!day.mock||dailyPracticeTasks(day).length||restoredDailyIds().length;
  return `<article id="day-detail" class="card day-card">
  <div class="day-top"><div><div class="eyebrow">${zhDate(day.date)} · ${weekday(day.date)} · ${day.type}</div><h2>${day.title}</h2><p>${day.goal}</p></div>
  <div class="day-time">${minutes(day)===180?"3 小时":"1 小时"}</div></div>
  <div class="day-options">
  ${day.mock?btn("mock",draft?`继续 ${day.mock} 模考`:mock?`再做 ${day.mock} 模考`:`开始 ${day.mock} 真题`,`data-year="${day.mock}"`,"button small solid"):""}
  ${mock?btn("mock-result",`查看模考结果（${mock.score}/25）`,`data-year="${day.mock}"`,"button small"):""}
  ${hasPractice?btn("daily-practice","今日练习",`data-id="${day.id}"`,day.mock?"button small":"button small solid"):""}
  ${btn("done-day",done?"当天已完成":"标记当天完成",`data-id="${day.id}" aria-pressed="${done}"`,`button small ${done?"active-filter":""}`)}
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
  <div class="section-divider actions">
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
    ${btn("variation","同类变式",`data-id="${id}"`,"button small")}${btn("edit-error","记错因",`data-id="${id}"`,"button small")}
    ${btn("restore-error",q.week4?"恢复到第四周练习":"恢复到每日练习",`data-id="${id}"`,"button small ghost")}</div></article>`;
  }).join("")}`;
}
function attemptOutcome(attempt) {
  if(!attempt.choice) return "未答";
  const guessed=attempt.guessed?"（猜）":"";
  if(attempt.correct===null) return "待核对"+guessed;
  return attempt.correct?(attempt.guessed?"猜对":"答对"):"答错"+guessed;
}
const recordedDay = attempt => isDay(attempt.at)?attempt.at:"";
const newestFirst = (a,b) => recordedDay(b.attempt).localeCompare(recordedDay(a.attempt))||(b.attempt.savedAt||0)-(a.attempt.savedAt||0);
function groupHistory(records,exams,byPaper) {
  const groups=new Map();
  function groupFor(attempt,year,form="") {
    const date=recordedDay(attempt);
    const id=byPaper?`${year}-${form||"standard"}`:date||"undated";
    if(!groups.has(id)) groups.set(id,{id,label:byPaper?(year?paperName(year,form):"第四周自编练习"):date||"日期未记录",year,form,date,records:[],exams:[]});
    return groups.get(id);
  }
  for(const record of records) groupFor(record.attempt,record.q.year??0,record.q.form).records.push(record);
  for(const exam of exams) groupFor(exam.attempt,exam.year).exams.push(exam);
  return [...groups.values()].sort((a,b)=>byPaper?b.year-a.year||a.form.localeCompare(b.form):b.date.localeCompare(a.date));
}
function renderHistoryGroup(group,byPaper) {
  const {records,exams,id,label}=group;
  records.sort((a,b)=>(byPaper?a.q.number-b.q.number:0)||newestFirst(a,b));
  exams.sort(newestFirst);
  const drafts=records.filter(record=>record.index===null).length;
  const correct=records.filter(record=>record.index!==null&&record.attempt.correct).length;
  return `<section class="history-group" aria-labelledby="history-${id}">
    <h2 id="history-${id}">${label}</h2>
    ${exams.length?`<div class="actions history-exams">${exams.map(({year,attempt,index})=>btn("mock-result",`模考 · ${byPaper?recordedDay(attempt)||"日期未记录":paperName(year)} · 第 ${index+1} 次 · ${attempt.score}/25`,`data-year="${year}" data-index="${index}"`,"button small")).join("")}</div>`:""}
    ${records.length?`<p class="status-line">已提交 ${records.length-drafts} 次 · 答对 ${correct} 次 · 待提交 ${drafts} 题</p>
      <div class="card history-results"><table class="paper-table" aria-labelledby="history-${id}">
      <thead><tr><th scope="col">真题</th>${byPaper?'<th scope="col">作答日期</th>':""}<th scope="col">作答</th><th scope="col">结果</th><th scope="col">查看</th></tr></thead>
      <tbody>${records.map(({q,attempt,index})=>`<tr><th scope="row">${row(q)}</th>
        ${byPaper?`<td class="history-date">${recordedDay(attempt)||"未记录"}</td>`:""}
        <td>${esc(attempt.choice||"—")}</td><td>${index===null?`待提交${attempt.guessed?"（猜）":""}`:attemptOutcome(attempt)}</td>
        <td>${index===null?btn("question","继续作答",`data-id="${q.key}"`,"button small"):btn("history-result","看结果",`data-id="${q.key}" data-index="${index}"`,"button small")}</td></tr>`).join("")}</tbody>
      </table></div>`:""}
  </section>`;
}
function renderHistory() {
  const records=[...byKey.values()].flatMap(q=>{
    const entries=(state.attempts[q.key]??[]).map((attempt,index)=>({q,attempt,index}));
    const draft=state.questionDrafts[q.key];
    if(draft) entries.push({q,attempt:draft,index:null});
    return entries;
  });
  const exams=mockYears.flatMap(year=>mockResults(state,year).map((attempt,index)=>({year,attempt,index})));
  const byPaper=historyMode==="paper";
  const groups=groupHistory(records,exams,byPaper);
  const active=groups.some(group=>group.id===historyFilter)?historyFilter:"";
  const visible=active?groups.filter(group=>group.id===active):groups;
  return `<div class="page-head"><h1>作答记录</h1><p>回看做过的题、选项和判分。还没提交的题显示为「待提交」。</p></div>
  <div class="card info-panel history-tools">
    <div class="history-controls">
      <div class="actions" role="group" aria-label="作答记录排序方式">${[["day","按作答日期"],["paper","按试卷"]].map(([mode,label])=>btn("history-mode",label,`data-mode="${mode}" aria-pressed="${historyMode===mode}"`,`button small ${historyMode===mode?"active-filter":""}`)).join("")}</div>
      ${groups.length?`<label class="field">${byPaper?"试卷":"作答日期"}<select id="history-filter"><option value="">${byPaper?"全部试卷":"全部日期"}</option>${groups.map(({id,label})=>`<option value="${id}" ${id===active?"selected":""}>${label}</option>`).join("")}</select></label>`:""}
    </div>
    <div class="actions">${btn("export","导出备份","","button small")}${btn("import","导入备份","","button small")}</div>
  </div>
  ${visible.length?visible.map(group=>renderHistoryGroup(group,byPaper)).join(""):`<div class="empty">这个浏览器还没有作答记录。如果以前用过其他浏览器或设备，请在那里打开本网页，导出备份后再到这里导入。</div>`}
  <p class="muted history-note">记录保存在当前浏览器。换设备前请导出备份。</p>`;
}
function showHistoryResult(id,index) {
  const q=byKey.get(id),attempt=state.attempts[id]?.[index];
  if(!q||!attempt) return;
  openModal(`${heading(row(q))}
    <p class="submission">${isDay(attempt.at)?attempt.at+" · ":""}本次作答 ${esc(attempt.choice||"未答")} · ${attemptOutcome(attempt)}</p>
    ${questionFeedback(q,null)}
    <div class="actions">${btn("question","再练一次",`data-id="${q.key}"`,"button small")}</div>`);
}
function renderMocks() {
  return `<div class="page-head"><h1>模考记录</h1><p>每次交卷都会保存总分、分段得分和逐题结果。</p></div>
  <div class="mocks-grid">${mockYears.map(year=>plan.find(d=>d.mock===year)??{mock:year,title:"备用模考",date:null}).map(d=>{
    const m=state.mocks[d.mock];
    const draft=state.drafts[d.mock];
    const answered=Object.values(draft?.choices??{}).filter(Boolean).length;
    const results=mockResults(state,d.mock);
    return `<article class="card mock-card"><h3>${d.mock} 年真题</h3><p>${d.date?`计划 ${zhDate(d.date)} · ${d.title.split("｜").at(-1)}`:"备用模考 · 未排入日程"}</p>
    <div class="mock-score">${m?`${m.score} / 25`:"待模考"}</div>${m?`<p>最近一次 · ${m.segments.join(" / ")} · 独立做对 ${m.score-m.guessed}</p>`:""}
    ${draft?`<p>待交卷 · 已填 ${answered} / 25 题</p>`:""}
    <div class="actions">${btn("mock",draft?"继续作答":m?"再做一套":"开始模考",`data-year="${d.mock}"`,"button small solid")}</div>
    ${results.map((attempt,index)=>btn("mock-result",`第 ${index+1} 次 · ${isDay(attempt.at)?attempt.at+" · ":""}${attempt.score}/25`,`data-year="${d.mock}" data-index="${index}"`,"button small")).reverse().join("")}</article>`;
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
function paperShell() {
  const language=getLanguage();
  const mockNavigation=session.mode==="mock"?`<div class="tools paper-tools">
    ${btn("read-prev","上一题",'id="read-prev"',"button small")}${btn("read-next","下一题",'id="read-next"',"button small")}
    <label class="field jump-question"><select aria-label="跳到题号" id="read-number">${Array.from({length:25},(_,i)=>`<option value="${i+1}">第 ${i+1} 题</option>`).join("")}</select></label>
  </div><h3 id="paper-question-label" class="paper-question-label" aria-live="polite"></h3>`:"";
  return `<div class="paper-pane"><div class="tools paper-tools">
    ${[["both","中英对照"],["zh","中文"],["en","英文原题"]].map(([mode,label])=>btn("paper-language",label,`data-language="${mode}" aria-pressed="${mode===language}"`,`button small ${mode===language?"active-filter":""}`)).join("")}
    <a id="paper-pdf" class="button small ghost" target="_blank" rel="noopener noreferrer">英文整卷 PDF ↗</a>
  </div>${mockNavigation}<div id="paper-stage" class="pdf-stage reading-stage" aria-label="真题题面"></div></div>`;
}
async function drawPaper(language=getLanguage()) {
  const stage=$("#paper-stage");
  if(!session||!stage) return;
  const q=byKey.get(`${session.year}-${session.number}`);
  if(!q) return;
  const request=++paperRender;
  const isCurrent=()=>request===paperRender&&stage.isConnected;
  $("#paper-pdf").href=paperQuestionUrl(q);
  const select=$("#read-number");
  if(select) {
    select.value=q.number;
    $("#paper-question-label").textContent=row(q);
    $("#read-prev").disabled=q.number===1;
    $("#read-next").disabled=q.number===25;
  }
  stage.setAttribute("aria-busy","true");
  stage.innerHTML='<p class="reading-status" role="status">正在载入题面…</p>';
  stage.scrollTop=0;
  try {
    const material=await readQuestion(q.year,q.number,language);
    if(isCurrent()) stage.replaceChildren(material);
  } catch {
    if(!isCurrent()) return;
    const label={both:"双语",zh:"中文",en:"英文"}[language];
    stage.innerHTML=`<p class="reading-status" role="status">${label}题面暂时无法载入。可重试，或打开英文 PDF 后回到这里作答。</p>
      <div class="tools reading-status">${btn("read-retry","重试","","button small")}
      ${link(sourceExam(q.year,language==="en"?"en":"zh"),"打开题源网页 ↗","button small")}</div>`;
  } finally {if(isCurrent()) stage.removeAttribute("aria-busy");}
}
function record(id,choice,guessed=false,dailyId) {
  const q=byKey.get(id),correct=q.answer===null?null:q.answer===choice;
  delete state.restored[id];
  const attempt={choice,guessed,correct,at:today(),entryId:crypto.randomUUID(),savedAt:Date.now()};
  if(dailyId!==undefined) attempt.dailyId=dailyId;
  (state.attempts[id]??=[]).push(attempt);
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
  delete state.restored[id];
  state.errors[id]??={stage:0,misses:0,last:today(),due:nextReview(today(),1),note:"",reason:""};
  storeState();
  render();
}
function restoreError(id) {
  if(!state.errors[id]||!byKey.has(id)) return;
  delete state.errors[id];
  state.restored[id]=true;
  storeState();
  render();
  notify(byKey.get(id).week4?"已移出错题本。可返回第四周的原专题继续练习。":"已移出错题本。下次点「今日练习」即可继续练习。");
}
function startQuestions(ids,{day,scheduledTasks=[]}={}) {
  const all=[...new Set(ids)].filter(id=>byKey.has(id));
  if(!all.length) {notify("当前没有可练的题目。");return;}
  const results=day?all.map(id=>{
    if(state.restored[id]) return null;
    const attempts=state.attempts[id]??[];
    const completedTask=scheduledTasks.some(task=>state.done[task.key]&&task.ids.includes(id));
    const previous=attempts.findLast(attempt=>attempt.dailyId===day.id)
      ??(day.date?attempts.findLast(attempt=>attempt.dailyId===undefined&&attempt.at===day.date&&attempt.choice):null)
      ??(day.date&&completedTask?attempts.at(-1):null);
    return previous?{...previous,saved:true}:null;
  }):[];
  session={mode:"question",ids:all,index:Math.max(0,results.findIndex(result=>!result)),scheduledTasks,daily:view==="plan",dailyId:day?.id,results};
  openQuestion();
}
function goQuestion(index) {
  if(session?.mode!=="question"||index<0||index>=session.ids.length) return;
  session.index=index;
  openQuestion();
  modal.scrollTop=0;
  const title=$(".dialog-head h2",modal);
  title.tabIndex=-1;
  title.focus({preventScroll:true});
}
function variantPaperShell(q) {
  const form=variantForms[q.form], page=form.pages[q.number-1];
  const original=variantSource(q);
  const questionImage=variantQuestionImage(q);
  const bilingualSample=page&&(q.form==="cn25"||q.form==="cn26");
  const originalLabel=form.pdf?"打开中文原卷对应页":bilingualSample?"打开中英双语样页":!page&&q.form==="asdan26"?"打开中英双语扫描件":page?"打开原始样页":"打开题面整理稿";
  const preview=`<img src="${original}" alt="${row(q)} · 公开题卷样页">`;
  return `<div class="paper-pane">
  <div class="tools paper-tools">${link(original,originalLabel+" ↗","button small solid")}
  ${page&&q.form==="asdan26"?link(form.extra,"中英双语扫描件 ↗","button small ghost"):""}</div>
  ${questionImage?`<div class="variant-question" tabindex="0" aria-label="可滚动查看中文原题">
    <img src="${questionImage}" alt="${row(q)} · 承办方的中文原题，含 A–E 选项">
  </div>`:form.pdf?`<div class="legend">第 ${q.number} 题在承办方公布的 PDF 第 ${page} 页。</div>`:!page?
  `<div class="legend">请在公开整理稿或扫描件中找到第 ${q.number} 题，再回到这里作答。${q.answer?"":"这道题的选项答案仍待核对。"}</div>`:
  `<div id="variant-stage" class="pdf-stage variant-stage" data-offset="${form.cuts[q.number-1]||0}">${q.form==="cn25"?`<div class="variant-spread" data-column="${q.number<=3?"left":"right"}">${preview}</div>`:preview}
  ${form.continuation?.includes(q.number)&&form.images[page]?`<img src="${form.images[page]}" alt="本题选项续页">`:""}</div>`}
  </div>`;
}
function solutionText(q) {
  if(q.week4) return `<p class="solution-text">${esc(q.solution)}</p>`;
  const solutions=q.form?regionalSolutions[q.form]:standardSolutions[q.year];
  const text=solutions?.[q.number-1]||"这道题的解法待核对。";
  return `<p class="solution-text">${esc(text)}</p>`;
}
function questionFeedback(q,result) {
  const form=q.form?variantForms[q.form]:null;
  const feedback=result?(result.correct===null?"本次作答已保存":result.correct&&!result.guessed?"答对":"已加入错题复测"):"";
  return `<div class="feedback">
    <details><summary>答案</summary><div class="feedback-content">
      <p class="result-line ${result?.correct===false?"wrong":""}">
        <strong>${q.answer?"正确选项 "+q.answer:"答案待核对"}</strong>${feedback?" · "+feedback:""}</p>
      ${form?.keySource?link(form.keySource,"查看本卷答案来源 ↗","button small ghost"):""}
    </div></details>
    <details><summary>解析</summary><div class="feedback-content">${solutionText(q)}</div></details>
  </div>`;
}
function openQuestion() {
  const q=byKey.get(session.ids[session.index]);
  session.year=q.year;
  session.number=q.number;
  const {daily,index,ids,results}=session;
  const extra=state.dailyExtras[session.dailyId]?.includes(q.key);
  const result=results[index];
  const draft=state.questionDrafts[q.key];
  const review=state.errors[q.key];
  const isLast=index===ids.length-1;
  const complete=ids.every((_,i)=>results[i]);
  const dailyNavigation=daily?`<nav class="actions" style="margin-top:10px" aria-label="习题导航">
    ${btn("question-prev","上一题",index===0?"disabled":"")}
    ${btn("question-next","下一题",isLast?"disabled":"")}
    ${complete?btn("finish-set","完成这一组","","button solid"):isLast&&result?btn("finish-set","返回未完成题","","button small"):""}
  </nav>`:"";
  openModal(`${heading(row(q))}<div class="practice-grid"><div class="practice-material">
    ${q.week4?fourthWeekQuestionText(q):q.form?variantPaperShell(q):paperShell()}${questionFeedback(q,result)}
    </div><div>
    <div class="tools">${badge(q.module)} ${badge(q.kind)} ${badge(q.difficulty,"level-"+q.difficulty)}</div>
    <p class="muted">${extra?"同主题加练 · ":""}本组第 ${session.index+1} / ${session.ids.length} 道</p>
    ${review&&!result?`<p class="muted">复测 ${review.stage}/3</p>`:""}
    ${result?`<p class="submission" role="status">${result.saved?"已保存":"已判分，请导出备份"} · ${result.choice?"本次作答 "+result.choice:"本题未作答"}${result.guessed?" · 已标记猜题":""}</p>
      ${daily?"":`<div class="actions">${btn("mark-question","加入错题",`data-id="${q.key}"`,"button small")}</div>
      <div class="actions" style="margin-top:10px">${isLast?btn("finish-set","完成这一组","","button solid"):btn("question-next","下一道","","button solid")}</div>`}`
      :`<form id="question-form"><fieldset style="padding:0;border:0;margin:8px 0"><legend>选择 A–E 中的一项</legend><div class="option-group">
        ${[..."ABCDE"].map(letter=>`<label><input type="radio" name="choice" value="${letter}" required${draft?.choice===letter?" checked":""}>${letter}</label>`).join("")}</div></fieldset>
        <label class="check-line"><input type="checkbox" name="guessed" ${draft?.guessed?"checked":""}>这一题是猜的</label>
        <div class="actions"><button class="button solid" type="submit">提交作答</button>${daily?"":btn("question-skip","先记为未答")+btn("mark-question","标记复盘",`data-id="${q.key}"`,"button small")}</div>
        <p id="draft-status" class="muted" role="status">${draft?"待提交。点「提交作答」后判分。":""}</p></form>`}
    ${dailyNavigation}</div></div>`,true);
  if(!q.week4&&!q.form) drawPaper();
  else if(q.form) {
    const pane=$("#variant-stage"), img=pane?.querySelector("img");
    if(img) {
      const scroll=()=>pane.scrollTop=img.clientHeight*Number(pane.dataset.offset)/100;
      if(img.complete) scroll();else img.addEventListener("load",scroll,{once:true});
    }
  }
}
function submitQuestion(choice,guessed=false) {
  if(session.results[session.index]) return;
  const id=session.ids[session.index];
  const result=record(id,choice,guessed,session.dailyId);
  delete state.questionDrafts[id];
  session.results[session.index]=result;
  markPracticeTasks();
  result.saved=storeState();
  render();openQuestion();
}
function markPracticeTasks() {
  const {scheduledTasks,ids,results}=session;
  for(const task of scheduledTasks) if(task.ids.every(id=>results[ids.indexOf(id)])) state.done[task.key]=true;
}
function saveQuestionDraft(form) {
  if(session?.mode!=="question") return;
  const choice=form.elements.choice.value;
  const guessed=form.elements.guessed.checked;
  const id=session.ids[session.index];
  if(choice||guessed) state.questionDrafts[id]={choice,guessed,at:today(),savedAt:Date.now()};
  else delete state.questionDrafts[id];
  const saved=storeState();
  $("#draft-status",form).textContent=choice||guessed?(saved?"草稿已保存。提交后判分。":"草稿暂存在本页，请导出备份。"):"";
  if(view==="history") render();
}
function finishSet() {
  if(session?.mode!=="question") return;
  const {results,ids}=session;
  const missing=ids.findIndex((_,i)=>!results[i]);
  if(missing>=0) {goQuestion(missing);return;}
  const done=results.filter(r=>r.correct&&!r.guessed).length;
  const ungraded=results.filter(r=>r.correct===null).length;
  markPracticeTasks();
  storeState();render();
  session={mode:"complete"};
  openModal(`${heading("本组已完成")}<p class="result-line">独立做对 <strong>${done} / ${results.length-ungraded}</strong> 道可判分题。${ungraded?`另有 ${ungraded} 道已保存，答案待核对。`:""}</p>
    <div class="actions">${btn("close","返回")}${btn("history-open","看作答记录","","button solid")}${btn("open-errors","看错题","","button small")}</div>`);
}
function mockDraft(year) { return state.drafts[year]??={start:0,choices:{},guesses:{}}; }
function updateMockClock() {
  const clock=$("#mock-time");
  if(session?.mode!=="mock"||!clock) return;
  const start=state.drafts[session.year]?.start||0;
  const elapsed=start?Math.max(0,Math.floor((Date.now()-start)/1000)):0;
  const time=Math.max(0,mockSeconds-elapsed);
  clock.textContent=`${String(Math.floor(time/60)).padStart(2,"0")}:${String(time%60).padStart(2,"0")}`;
  $("#mock-start").hidden=Boolean(start);
  const message=$("#exam-message");
  const status=time===0?"40 分钟已到，请交卷。":"";
  if(message.textContent!==status) message.textContent=status;
}
function setMockClock(start) {
  if(session?.mode!=="mock") return;
  mockDraft(session.year).start=start;
  storeState();
  updateMockClock();
}
function startMock(year) {
  if(!mockYears.includes(year)) return;
  session={mode:"mock",year,number:1};
  openMock();
}
function openMock() {
  clearInterval(timer);
  const year=session.year,draft=mockDraft(year);
  openModal(`${heading(year+" 年标准卷模考")}<div class="practice-grid">${paperShell()}
    <div><div class="tools"><span id="mock-time" class="timer" role="timer" aria-label="模考剩余时间">40:00</span>
    ${btn("timer-start","开始计时",'id="mock-start"',"button small")}
    ${btn("timer-reset","复原计时",'id="mock-reset" title="恢复 40 分钟，等待开始计时"',"button small ghost")}</div>
    <p class="muted">A–E 区录入答案，勾选「猜」表示不确定。作答会保存，可关闭后继续。</p>
    <form id="mock-form"><div class="answer-sheet">
    ${Array.from({length:25},(_,i)=>i+1).map(n=>`<label class="answer-row"><span>${n}</span><select class="answer-select" aria-label="${row(byKey.get(`${year}-${n}`))}作答" data-mock-choice="${n}">${options([..."ABCDE"],draft.choices[n],"空")}</select>
      <input type="checkbox" aria-label="${row(byKey.get(`${year}-${n}`))}猜答" title="猜答" data-mock-guess="${n}" ${draft.guesses[n]?"checked":""}></label>`).join("")}
    </div><div class="actions" style="margin-top:9px"><button class="button solid" type="submit">交卷判分</button></div><p id="exam-message" class="muted" role="status"></p></form></div></div>`,true);
  updateMockClock();timer=setInterval(updateMockClock,500);drawPaper();
}
function submitMock() {
  const year=session.year,draft=mockDraft(year);
  const answered=Object.values(draft.choices).filter(Boolean).length;
  if(answered<25&&!window.confirm(`已作答 ${answered} / 25 题。空题按 0 分并进入错题本。交卷吗？`)) return;
  clearInterval(timer);
  const items=bank.filter(q=>q.year===year).map(q=>({id:q.key,...record(q.key,draft.choices[q.number]||"",Boolean(draft.guesses[q.number]))}));
  const segments=[items.slice(0,15),items.slice(15,20),items.slice(20)].map(group=>group.filter(a=>a.correct).length);
  const score=segments.reduce((sum,n)=>sum+n,0);
  const result={score,segments,guessed:items.filter(a=>a.correct&&a.guessed).length,items,at:today(),entryId:crypto.randomUUID(),savedAt:Date.now()};
  state.mockHistory[year]=[...mockResults(state,year),result];
  state.mocks[year]=result;
  delete state.drafts[year];
  const day=plan.find(d=>d.mock===year),task=day?.tasks.find(t=>t.label==="整卷");
  if(task) state.done[task.key]=true;
  const saved=storeState();render();showMockResult(year,undefined,saved);
}
function showMockResult(year,index,saved=true) {
  const m=index===undefined?state.mocks[year]:mockResults(state,year)[index];
  if(!m) return;
  session={mode:"result"};
  openModal(`${heading(year+" 年模考结果")}<div class="result-line">卷面 <strong>${m.score}/25</strong> · 独立做对 <strong>${m.score-m.guessed}</strong> · 猜对 ${m.guessed} 道</div>
  <p class="submission">${isDay(m.at)?m.at+" · ":""}${saved?"成绩已保存，可在「模考记录」回看。":"已判分，请导出备份保留成绩。"}</p>
  <p>第 1–15 题 ${m.segments[0]}/15 · 第 16–20 题 ${m.segments[1]}/5 · 第 21–25 题 ${m.segments[2]}/5</p>
  <div class="feedback">
    <details open><summary>正确答案与逐题判分</summary><div class="feedback-content">
      <table class="paper-table"><thead><tr><th>真题</th><th>我的作答</th><th>正确选项</th><th>结果</th></tr></thead><tbody>
      ${m.items.map(a=>`<tr><td>${row(byKey.get(a.id))}</td><td>${a.choice||"空"}</td><td>${byKey.get(a.id).answer}</td><td>${a.correct?a.guessed?"猜对":"正确":btn("question","重做",`data-id="${a.id}"`,"button small")}</td></tr>`).join("")}</tbody></table>
    </div></details>
    <details><summary>整卷解析</summary><div class="feedback-content mock-solutions">
      ${m.items.map(a=>{
        const q=byKey.get(a.id);
        return `<details><summary>第 ${q.number} 题</summary><div class="feedback-content">${solutionText(q)}</div></details>`;
      }).join("")}
    </div></details>
  </div><div class="actions">${btn("mock-history-open","看模考记录","","button small solid")}${btn("open-errors","去错题本","","button small")}${btn("export","导出备份","","button small")}</div>`);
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
function startDailyPractice(id) {
  const day=plan.find(d=>d.id===id);
  if(!day) return;
  const scheduledTasks=dailyPracticeTasks(day);
  const assigned=scheduledTasks.flatMap(task=>task.ids);
  const restored=restoredDailyIds();
  const completed=Object.keys(state.attempts).filter(key=>state.attempts[key].some(attempt=>attempt.dailyId===id));
  if(!day.mock&&!Object.hasOwn(state.dailyExtras,id)) {
    const priorDayCompleted=day.date<today()&&scheduledTasks.length&&scheduledTasks.every(task=>state.done[task.key]);
    state.dailyExtras[id]=isDone(day)||priorDayCompleted?[]:pickDailyExtras(day,new Set([...assigned,...restored,...completed]));
    storeState();
  }
  const extras=state.dailyExtras[id]??[];
  startQuestions([...assigned,...restored,...completed.filter(key=>!extras.includes(key)),...extras],{day,scheduledTasks});
}
function pickDailyExtras(day,assigned) {
  const priority=preferredModule[dailyLesson[day.id-1]];
  const weak={};
  for(const [key,e] of pending()) {
    const q=byKey.get(key);
    const module=q?.week4?null:q?.module;
    if(module) weak[module]=(weak[module]||0)+1+e.misses;
  }
  const pool=allQuestions.filter(q=>available(q)&&!assigned.has(q.key)&&!last(q.key));
  const score=q=>Number(q.module===priority)*100+(priority?0:weak[q.module]||0)*10-Number(q.difficulty==="挑战")*3;
  pool.sort((a,b)=>score(b)-score(a)||a.rating-b.rating);
  return pool.slice(0,4).map(q=>q.key);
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
    const title=q.week4?row(q):link(q.form?variantSource(q):paperUrl(q.year)+"#page="+getPage(q),row(q));
    return `<tr><td>${title}<br>${q.module} · ${q.kind}<br>错 ${e.misses} 次</td>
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
    let images=[],material="";
    if(q.week4) material=fourthWeekQuestionText(q);
    else {
      const variantImage=variantQuestionImage(q);
      if(variantImage) images=[variantImage];
      else if(q.form&&variantForms[q.form].images?.[variantForms[q.form].pages[q.number-1]-1]) images=[variantSource(q)];
      else if(q.form) missing++;
      else {
        try {material=(await readQuestion(q.year,q.number,getLanguage())).outerHTML;} catch {}
        if(!material) try {images=await questionImages(q);} catch {missing++;}
      }
    }
    sheets.push(`<section><h1>AMC 8 · 错题重做</h1><h2>${row(q)} · ${q.module}</h2>
      <p class="print-note">${q.kind} · ${q.difficulty} · 已错 ${e.misses} 次 · 第 ${index+1}/${selected.length} 道</p>
      <div class="print-original ${images.length>1?"multi":""}">${material||images.map((src,i)=>`<img src="${src}" alt="${row(q)} 原题第 ${i+1} 段">`).join("")}
      ${images.length||material?"":`<p>${link(q.form?variantSource(q):paperQuestionUrl(q),"打开原卷对应页")}</p>`}</div>
      <div class="working-space"><p>本次答案 ______　日期 ______　复测 □ 一刷　□ 二刷　□ 三刷</p><p>我的解法</p></div>
      <p>错因提示　${esc([e.reason,e.note].filter(Boolean).join(" · ")||"________________________________")}</p>
      <p class="print-note">${q.week4?"题源：第四周自编练习":link(q.form?variantSource(q):paperQuestionUrl(q),q.form?"本卷题源":"题源：MAA 历年试题，LIVE 排版")}</p></section>`);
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
  const scores=mockYears.flatMap(year=>mockResults(state,year).map(m=>m.score));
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
function mergeRecords(current,incoming,recordKey) {
  const merged=[...current],counts=new Map();
  for(const entry of current) {
    const id=recordKey(entry);
    counts.set(id,(counts.get(id)??0)+1);
  }
  for(const entry of incoming) {
    const id=recordKey(entry),remaining=counts.get(id)??0;
    if(remaining) counts.set(id,remaining-1);
    else merged.push(entry);
  }
  const day=entry=>isDay(entry.at)?entry.at:"";
  return merged.sort((a,b)=>day(a).localeCompare(day(b))||(a.savedAt||0)-(b.savedAt||0));
}
function mergeBackup(incoming) {
  const combined={
    done:{...incoming.done,...state.done},flags:{...incoming.flags,...state.flags},
    attempts:{...state.attempts},errors:{...state.errors},
    mocks:{},mockHistory:{},drafts:{...incoming.drafts,...state.drafts},
    restored:{...incoming.restored,...state.restored},questionDrafts:{...incoming.questionDrafts,...state.questionDrafts},dailyExtras:{...state.dailyExtras}
  };
  for(const [id,attempts] of Object.entries(incoming.attempts)) {
    combined.attempts[id]=mergeRecords(state.attempts[id]??[],attempts,entry=>entry.entryId??JSON.stringify([entry.at,entry.choice,entry.guessed,entry.correct]));
  }
  for(const [id,error] of Object.entries(incoming.errors)) {
    const current=state.errors[id];
    if(!current) {combined.errors[id]=error;continue;}
    const newer=error.last>current.last?error:current;
    combined.errors[id]={...newer,misses:Math.max(error.misses,current.misses),reason:newer.reason||current.reason||error.reason,note:newer.note||current.note||error.note};
  }
  for(const id of Object.keys(combined.errors)) delete combined.restored[id];
  for(const [id,draft] of Object.entries(combined.questionDrafts)) {
    const other=incoming.questionDrafts[id];
    if(other&&newestFirst({attempt:other},{attempt:draft})<0) combined.questionDrafts[id]=other;
  }
  for(const [day,ids] of Object.entries(incoming.dailyExtras)) {
    combined.dailyExtras[day]=[...new Set([...(combined.dailyExtras[day]??[]),...ids])];
  }
  for(const year of mockYears) {
    const results=mergeRecords(mockResults(state,year),mockResults(incoming,year),entry=>entry.entryId??JSON.stringify([entry.at,entry.items.map(item=>[item.id,item.choice,item.guessed])]));
    if(!results.length) continue;
    combined.mockHistory[year]=results;
    combined.mocks[year]=results.at(-1);
  }
  return combined;
}
async function importState(file) {
  try {
    if(file.size>3000000) throw Error();
    const parsed=JSON.parse(await file.text());
    const data={...fresh(),...parsed.data};
    if(parsed.format!==key||!parsed.data||!Object.keys(fresh()).every(k=>data[k]&&typeof data[k]==="object"&&!Array.isArray(data[k]))) throw Error();
    const validChoice=v=>["","A","B","C","D","E"].includes(v);
    const validAttempt=a=>a&&validChoice(a.choice)&&(typeof a.correct==="boolean"||a.correct===null)&&typeof a.guessed==="boolean";
    const validMock=(year,m)=>mockYears.includes(Number(year))&&m&&Number.isInteger(m.score)&&Number.isInteger(m.guessed)&&Array.isArray(m.segments)&&m.segments.length===3&&m.segments.every(Number.isInteger)&&Array.isArray(m.items)&&m.items.length===25&&m.items.every(a=>validAttempt(a)&&byKey.get(a.id)?.year===Number(year));
    for(const [k,e] of Object.entries(data.errors)) if(!byKey.has(k)||!e||!Number.isInteger(e.stage)||e.stage<0||e.stage>3||!Number.isInteger(e.misses)||e.misses<0||e.stage<3&&!isDay(e.due)||typeof e.reason!=="string"||typeof e.note!=="string") throw Error();
    for(const [id,queued] of Object.entries(data.restored)) if(!byKey.has(id)||queued!==true||Object.hasOwn(data.errors,id)) throw Error();
    for(const [k,attempts] of Object.entries(data.attempts)) if(!byKey.has(k)||!Array.isArray(attempts)||!attempts.every(validAttempt)) throw Error();
    for(const [id,draft] of Object.entries(data.questionDrafts)) if(!byKey.has(id)||!draft||!validChoice(draft.choice)||typeof draft.guessed!=="boolean"||!(draft.choice||draft.guessed)||!isDay(draft.at)) throw Error();
    for(const [day,ids] of Object.entries(data.dailyExtras)) if(!plan.some(d=>String(d.id)===day)||!Array.isArray(ids)||!ids.every(id=>byKey.has(id))) throw Error();
    for(const [year,m] of Object.entries(data.mocks)) if(!validMock(year,m)) throw Error();
    for(const [year,results] of Object.entries(data.mockHistory)) if(!Array.isArray(results)||!results.every(m=>validMock(year,m))) throw Error();
    for(const [year,d] of Object.entries(data.drafts)) if(!mockYears.includes(Number(year))||!d||!Number.isFinite(d.start)||!d.choices||!Object.values(d.choices).every(validChoice)||!d.guesses||!Object.values(d.guesses).every(v=>typeof v==="boolean")) throw Error();
    if(!window.confirm("将这份备份合并到此浏览器？已有作答记录和模考成绩会保留。")) return;
    state=mergeBackup(data);
    const saved=storeState();render();
    if(saved) notify("备份已合并。可在「作答记录」和「模考记录」查看。");
  } catch {notify("无法读取这份备份。请选择从本网站导出的 JSON 文件。");}
}
function goDay(id,scroll=false) {
  if(!plan.some(day=>day.id===id)) return;
  fourthWeekTopic=null;selected=id;render();
  if(scroll) $("#planner").scrollIntoView({block:"start",behavior:"smooth"});
}
document.addEventListener("click",event=>{
  const el=event.target.closest("button[data-action],button[data-view]");
  if(!el) return;
  if(el.dataset.view) {nav(el.dataset.view);return;}
  const {action,id,year,week,filter,ids,index}=el.dataset;
  const group=()=>String(ids||"").split(",").filter(Boolean);
  switch(action) {
    case "today":if(isBreak(today())) notify("1 月 16–21 日没有学习任务。");else goDay(nextDay().id,true);break;
    case "week":goDay(plan.find(d=>d.week===Number(week)).id);$("[data-week='"+week+"']")?.focus({preventScroll:true});break;
    case "week-four":
      fourthWeekTopic??=fourthWeek[0].id;render();
      $("[data-action='week-four']")?.focus({preventScroll:true});break;
    case "week-four-topic":
      fourthWeekTopic=id;render();
      $("[data-action='week-four-topic'][aria-current]")?.focus({preventScroll:true});break;
    case "week-four-video":playFourthWeekVideo(Number(index));break;
    case "week-four-practice": {
      const topic=fourthWeek.find(item=>item.id===id);
      if(!topic) break;
      const key=fourthWeekKey(topic),ids=fourthWeekIds(topic);
      startQuestions(ids,{day:{id:key},scheduledTasks:[{key,ids}]});break;
    }
    case "week-four-done": {
      const topic=fourthWeek.find(item=>item.id===id);
      if(!topic) break;
      const key=fourthWeekKey(topic);
      state.done[key]=!state.done[key];storeState();render();
      $("[data-action='week-four-done']")?.focus({preventScroll:true});break;
    }
    case "day":goDay(Number(id));$("[data-action='day'][data-id='"+id+"']")?.focus({preventScroll:true});break;
    case "done-day": {
      const day=plan.find(d=>d.id===Number(id));
      if(!day) break;
      const done=!isDone(day);
      const lesson=$(".lesson")?.open;
      for(const task of tasksFor(day)) state.done[task.key]=done;
      storeState();render();
      if($(".lesson")) $(".lesson").open=lesson;
      $("[data-action='done-day']")?.focus({preventScroll:true});
      break;
    }
    case "daily-practice":startDailyPractice(Number(id));break;
    case "question":startQuestions([id]);break;
    case "history-result":showHistoryResult(id,Number(index));break;
    case "history-open":closeModal();historyFilter="";nav("history");break;
    case "history-mode": {
      const {mode}=el.dataset;
      if(historyMode===mode) break;
      historyMode=mode;historyFilter="";render();
      $(`[data-action="history-mode"][data-mode="${mode}"]`)?.focus({preventScroll:true});
      break;
    }
    case "bank-set":case "error-set":startQuestions(group());break;
    case "question-skip":submitQuestion("");break;
    case "question-prev":goQuestion(session.index-1);break;
    case "question-next":goQuestion(session.index+1);break;
    case "finish-set":finishSet();break;
    case "mark-question":markQuestion(id);notify("已标记，明天可以复测。");break;
    case "variation":variation(id);break;
    case "error-filter":errorFilter=filter;render();break;
    case "edit-error":editError(id);break;
    case "restore-error":restoreError(id);break;
    case "add-error":addError();break;
    case "open-errors":closeModal();errorFilter="pending";nav("errors");break;
    case "close":closeModal();break;
    case "mock":startMock(Number(year));break;
    case "mock-result":showMockResult(Number(year),index===undefined?undefined:Number(index));break;
    case "mock-history-open":closeModal();nav("mocks");break;
    case "timer-start":setMockClock(Date.now());$("#mock-reset")?.focus();break;
    case "timer-reset":setMockClock(0);break;
    case "paper-language": {
      if(el.getAttribute("aria-pressed")==="true") break;
      const language=el.dataset.language;
      setLanguage(language);
      for(const button of modal.querySelectorAll("[data-language]")) {
        button.setAttribute("aria-pressed",String(button===el));
        button.classList.toggle("active-filter",button===el);
      }
      drawPaper(language);break;
    }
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
  if(el.id==="history-filter") {historyFilter=el.value;render();$("#history-filter")?.focus();return;}
  if(el.form?.id==="question-form"&&(el.name==="choice"||el.name==="guessed")) saveQuestionDraft(el.form);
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
