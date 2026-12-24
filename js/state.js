// #region Состояние и сохранение
let state=null,saveErrShown=false;
function load(){
for(const k of [KEY,...LEGACY_KEYS]){
try{const raw=localStorage.getItem(k);if(!raw)continue;const p=JSON.parse(raw);
if(p&&typeof p==='object'&&(Array.isArray(p.modules)||p.course)){state=normalize(p);if(k!==KEY)save();return}
}catch{/* повреждённый ключ пропускаем */}
}
state=seed();save();
}
function save(){
pruneFavorites();
try{localStorage.setItem(KEY,JSON.stringify(state));saveErrShown=false;GH.dirty=true;GH.push();return true}
catch(e){if(!saveErrShown){toast('Не удалось сохранить: хранилище переполнено. Уменьшите изображения или выгрузите данные.',{type:'error',duration:8000});saveErrShown=true}return false}
}
const saveSoon=debounce(()=>{if(save()){const a=$('.autosave');if(a){a.classList.remove('pulse');void a.offsetWidth;a.classList.add('pulse')}}},400);
const ui={months:{side:curMonth()},weekAnchor:null,expanded:new Set(),viewExpanded:new Set(),focusSel:null,
secOpen:new Set(),scrollSel:null,chart:{scope:'course',mid:'',did:''},
inboxSort:null,favExpand:new Set(),overdueOpen:false,planDraft:null,edOpen:{info:false,profile:false},achOpen:false,compOpen:false,calScrollMem:null,homeActiveOpen:false,homeDoneOpen:false,tagInputOpen:null};
const findM=id=>state.modules.find(m=>m.id===id);
const findD=(m,id)=>m?m.disciplines.find(d=>d.id===id):null;
const findI=(d,id)=>d?d.items.find(i=>i.id===id):null;
const allItems=m=>m.disciplines.flatMap(d=>d.items.map(i=>({i,d})));
function mutate(fn,undoMsg){
const snap=undoMsg?JSON.stringify(state):null;
fn();save();render();
if(undoMsg)toast(undoMsg,{type:'info',duration:7000,action:{label:'Отменить',fn(){
try{state=JSON.parse(snap);save();render();toast('Восстановлено',{type:'success'})}
catch{toast('Не удалось восстановить данные',{type:'error'})}
}}});
}
// #endregion
// #region Оценивание
function letterOf(g){return g<2?'F':g<3?'D':g<4?'C':g<=4.5?'B':'A'}
function calcGrade(criteria,scores){
if(!criteria||!criteria.length)return null;
const sc=scores||{};
if(!criteria.every(c=>+sc[c.id]>=1&&+sc[c.id]<=5))return null;
const sum=criteria.reduce((a,c)=>a+ +sc[c.id],0);
const pct=sum/(criteria.length*5)*100;
const g=Math.round((1+pct/25)*10)/10;
return{pct:Math.round(pct),g,letter:letterOf(g)};
}
function moduleInfo(m){
const items=allItems(m);
const topics=items.filter(x=>x.i.type==='topic'),tasks=items.filter(x=>x.i.type==='task');
const tDone=topics.filter(x=>x.i.read).length;
const grades=tasks.map(x=>calcGrade(x.i.criteria,x.i.scores)).filter(Boolean);
const p=m.project,pg=p.enabled?calcGrade(p.criteria,p.scores):null;
const done=p.enabled?!!pg:(tasks.length?grades.length===tasks.length:(topics.length?tDone===topics.length:false));
const denom=topics.length||tasks.length;
const progress=denom?(topics.length?tDone:grades.length)/denom:(p.enabled&&pg?1:0);
let mg=null;
if(done){const arr=[...grades.map(g=>g.g),...(pg?[pg.g]:[])];if(arr.length)mg=Math.round(arr.reduce((a,b)=>a+b,0)/arr.length*10)/10}
return{topics,tasks,tDone,grades,pg,done,progress,mg,letter:mg?letterOf(mg):null};
}
function collectGrades(){
const out=[];
state.modules.forEach(m=>{
m.disciplines.forEach(d=>d.items.forEach(i=>{
if(i.type!=='task')return;
const g=calcGrade(i.criteria,i.scores);
if(g)out.push(g);
}));
if(m.project.enabled){
const pg=calcGrade(m.project.criteria,m.project.scores);
if(pg)out.push(pg);
}
});
return out;
}
function gpa(){
const gs=collectGrades();
if(!gs.length)return null;
const tenths=gs.reduce((a,x)=>a+Math.round(x.g*10),0);
return Math.round(tenths/gs.length)/10;
}
function itemDone(i){return i.type==='topic'?i.read:!!calcGrade(i.criteria,i.scores)}
// Серия (streak/bestStreak) считается автоматически по сессиям — единые определения в «Расширениях платформы»
// #endregion

const LEVELS=['Начальный','Базовый','Средний','Продвинутый','Экспертный'];
const LEVEL_IC=['sprout','leaf','tree-pine','mountain','crown'];
// levelOf/compStats/eduLevel — единые определения в регионе «Расширения платформы»
// #region Иконки и изображения по умолчанию
function lucideHas(name){try{return !!(window.lucide&&window.lucide.icons&&window.lucide.icons[pascal(name)])}catch{return false}}
function icons(){
try{
if(!window.lucide)return;
document.querySelectorAll('i[data-lucide]').forEach(el=>{
const n=el.getAttribute('data-lucide');
if(!lucideHas(n))el.setAttribute('data-lucide',lucideHas('shapes')?'shapes':'circle');
});
window.lucide.createIcons({nameAttr:'data-lucide'});
}catch{/* библиотека недоступна — остаются мягкие плейсхолдеры */}
}
