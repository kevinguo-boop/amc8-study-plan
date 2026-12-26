const sourceRoot = "https://live.poshenloh.com";
const sourceExam = (year, locale="zh") => `${sourceRoot}${locale==="zh"?"/zh":""}/past-contests/amc8/${year}`;
const examCache = new Map();
const languageKey = "amc8-reader-language";
let preferredLanguage;
function getLanguage() {
  if(preferredLanguage) return preferredLanguage;
  try {return ["both","zh","en"].includes(localStorage.getItem(languageKey))?localStorage.getItem(languageKey):"both";}
  catch {return "both";}
}
function setLanguage(language) {
  preferredLanguage=language;
  try {localStorage.setItem(languageKey,language);} catch {}
}
function examDocument(year,locale) {
  const url=sourceExam(year,locale);
  if(!examCache.has(url)) examCache.set(url,fetch(url,{credentials:"omit",signal:AbortSignal.timeout?.(12000)})
    .then(response=>{if(!response.ok) throw Error("Question source unavailable");return response.text();})
    .then(html=>{
      const doc=new DOMParser().parseFromString(html,"text/html");
      const questions=[...doc.querySelectorAll('[class*="Exam_examQuestionContainer"]')];
      if(questions.length!==25) throw Error("Incomplete source");
      return {url,questions};
    }).catch(error=>{examCache.delete(url);throw error;}));
  return examCache.get(url);
}
const textTags=new Set("div p br ul ol li table thead tbody tfoot tr th td strong em b i u span sup sub small figure figcaption blockquote dl dt dd".split(" "));
const mathTags=new Set("math semantics mrow mi mn mo mtext mfrac msqrt mroot msup msub msubsup munder mover munderover mtable mtr mtd mstyle mspace mpadded mphantom menclose mfenced".split(" "));
const allowedMathAttributes = ["display","displaystyle","scriptlevel","rowspacing","columnspacing","columnalign","mathvariant","stretchy","accent","lspace","rspace","linebreak","height","width","linethickness"];
const mathNamespace="http://www.w3.org/1998/Math/MathML";
function sourceNode(node,url) {
  if(node.nodeType===3) return document.createTextNode(node.textContent);
  if(node.nodeType!==1) return null;
  const tag=node.localName.toLowerCase();
  if(node.hasAttribute("hidden")||node.matches('[class*="Exam_hidden"]')) return null;
  if(["script","style","iframe","object","embed","annotation","annotation-xml","button","input"].includes(tag)) return null;
  if(node.classList?.contains("katex")||node.classList?.contains("katex-display")){
    const math=node.querySelector("math");
    return math?sourceNode(math,url):null;
  }
  if(tag==="img"){
    const raw=node.getAttribute("src")||node.getAttribute("data-src");
    if(!raw)return null;
    const src=new URL(raw,url);
    if(src.protocol!=="https:" || src.origin!==sourceRoot || !/^(\/_next\/image|\/images\/)/.test(src.pathname)) return null;
    const img=document.createElement("img");
    img.src=src.href;img.alt=node.getAttribute("alt")||"原题配图";img.loading="lazy";
    return img;
  }
  const isMath=node.namespaceURI===mathNamespace&&mathTags.has(tag);
  const out=isMath?document.createElementNS(mathNamespace,tag):textTags.has(tag)?document.createElement(tag):document.createDocumentFragment();
  if(isMath) for(const name of allowedMathAttributes) if(node.hasAttribute(name)) out.setAttribute(name,node.getAttribute(name));
  if(tag==="td"||tag==="th") {
    for(const name of ["colspan","rowspan"]) {
      const n=Number(node.getAttribute(name));
      if(Number.isInteger(n)&&n>0&&n<=20) out.setAttribute(name,String(n));
    }
  }
  for(const child of node.childNodes){const rendered=sourceNode(child,url);if(rendered)out.append(rendered);}
  return out;
}
function questionParts(source,number) {
  const question=source.questions[number-1];
  const stem=[...question.children].find(node=>String(node.className).includes("Exam_examQuestionText"));
  const english=stem?.querySelector('[class*="Exam_examQuestionEnglishText"]')??question.querySelector('[class*="Exam_examQuestionEnglishText"]');
  const choices=[...question.querySelectorAll('[class*="Exam_examQuestionChoiceRow"]')]
    .map(row=>row.querySelector('[class*="Exam_examQuestionText"]')).filter(Boolean);
  if(!stem||choices.length!==5) throw Error("Incomplete question");
  return {stem,english,choices};
}
async function readQuestion(year,number,language) {
  const source=await examDocument(year,language==="en"?"en":"zh");
  const parts=questionParts(source,number);
  const translatedOptions=language==="both"&&parts.choices.some(choice=>/\p{Script=Han}/u.test(choice.textContent));
  const en=language==="both"&&(!parts.english||translatedOptions)?await examDocument(year,"en"):null;
  const original=en?questionParts(en,number):null;
  const block=document.createElement("article");
  block.className="reading-question";
  const render=(node,label,lang,url)=>{
    const section=document.createElement("section");section.lang=lang;
    const heading=document.createElement("h3");heading.textContent=label;
    const content=sourceNode(node,url);
    if(content)section.append(heading,content);
    block.append(section);
  };
  if(language==="en") {
    render(parts.stem,"English","en",source.url);
  } else {
    const china=parts.stem.cloneNode(true);
    china.querySelectorAll('[class*="Exam_examQuestionEnglishText"]').forEach(node=>node.remove());
    render(china,"中文题干","zh-CN",source.url);
  }
  if(language==="both") {
    render(parts.english??original.stem,"English","en",parts.english?source.url:en.url);
  }
  const choices=document.createElement("ol");
  choices.className="reading-choices";
  choices.setAttribute("role","list");
  choices.setAttribute("aria-label","A–E 选项");
  parts.choices.forEach((choice,i)=>{
    const item=document.createElement("li");
    const letter=document.createElement("span");
    letter.className="choice-letter";
    letter.textContent="ABCDE"[i]+".";
    const content=document.createElement("div");
    content.className="choice-content";
    content.lang=language==="en"?"en":"zh-CN";
    content.append(sourceNode(choice,source.url));
    const originalChoice=translatedOptions?original.choices[i]:null;
    if(originalChoice&&originalChoice.textContent.trim()!==choice.textContent.trim()) {
      const english=document.createElement("div");
      english.lang="en";
      english.append(sourceNode(originalChoice,en.url));
      content.append(english);
    }
    item.append(letter,content);
    choices.append(item);
  });
  block.append(choices);
  return block;
}
