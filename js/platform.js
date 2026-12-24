// #region Расширения платформы
let sessMilestone=0,sessTick=null;
function ensureV4(){
if(!state)return;
const p=state.profile;state.profile=(p&&typeof p==='object')?p:{};
['name','avatar','specialization','bio'].forEach(k=>{if(typeof state.profile[k]!=='string')state.profile[k]=''});
if(!COLORS[state.profile.avatarColor])state.profile.avatarColor='yellow';
['competencies','inbox','favorites','sessions','plan'].forEach(k=>{if(!Array.isArray(state[k]))state[k]=[]});
if(!state.achievements||typeof state.achievements!=='object'||Array.isArray(state.achievements))state.achievements={};
if(state.activeSession&&!(+state.activeSession.startedAt>0))state.activeSession=null;
const cids=new Set(state.competencies.map(c=>c.id));
state.events.forEach(e=>{if(!Array.isArray(e.links))e.links=[];if(typeof e.allDay!=='boolean')e.allDay=false;if(e.sourceItemId===undefined)e.sourceItemId=null});
state.modules.forEach(m=>{
if(!Array.isArray(m.compTags))m.compTags=[];m.compTags=m.compTags.filter(id=>cids.has(id));
if(!Array.isArray(m.project.compIds))m.project.compIds=[];m.project.compIds=m.project.compIds.filter(id=>cids.has(id)).slice(0,6);
m.disciplines.forEach(d=>{
if(!Array.isArray(d.sections))d.sections=[];
if(!Array.isArray(d.layout))d.layout=[];
const ids=new Set(d.items.map(i=>i.id)),seenS=new Set();
d.sections=d.sections.filter(s=>s&&typeof s==='object'&&!seenS.has(s.id)&&seenS.add(s.id));
const inSec=new Set();
d.sections.forEach(s=>{if(typeof s.name!=='string')s.name='Раздел';if(!Array.isArray(s.items))s.items=[];s.items=s.items.filter(id=>ids.has(id)&&!inSec.has(id)&&inSec.add(id))});
const seenL=new Set();
d.layout=d.layout.filter(n=>{if(!n||typeof n!=='object')return false;const ok=n.kind==='section'?d.sections.some(s=>s.id===n.id):(n.kind==='item'&&ids.has(n.id)&&!inSec.has(n.id));const k=n.kind+':'+n.id;return ok&&!seenL.has(k)&&seenL.add(k)});
d.sections.forEach(s=>{if(!d.layout.some(n=>n.kind==='section'&&n.id===s.id))d.layout.push({kind:'section',id:s.id})});
d.items.forEach(i=>{if(!inSec.has(i.id)&&!d.layout.some(n=>n.kind==='item'&&n.id===i.id))d.layout.push({kind:'item',id:i.id})});
const owner={};d.sections.forEach(s=>s.items.forEach(id=>owner[id]=s.id));
d.items.forEach(i=>{if(!Array.isArray(i.compIds))i.compIds=[];i.compIds=i.compIds.filter(id=>cids.has(id)).slice(0,3);i.sectionId=owner[i.id]||null;if(i.repeatDays===undefined)i.repeatDays=null;if(i.repeatEventId===undefined)i.repeatEventId=null});
});});
state.favorites=state.favorites.filter(f=>f&&f.key&&favTarget(f.key));
const evIds=new Set(state.events.map(e=>e.id));
state.modules.forEach(m=>m.disciplines.forEach(d=>d.items.forEach(i=>{if(i.repeatEventId&&!evIds.has(i.repeatEventId))i.repeatEventId=null})));
checkAchievements(true);
}
function levelOf(p){return p<25?0:p<50?1:p<75?2:p<90?3:4}
function compStats(){
const map=new Map(state.competencies.map(c=>[c.id,{c,earned:0,max:0,topics:0,topicsDone:0,tasks:0,tasksDone:0,projects:0,projectsDone:0}]));
const add=(ids,w,done,kind)=>{(ids||[]).forEach(id=>{const s=map.get(id);if(!s)return;s.max+=w;if(done)s.earned+=w;if(kind==='topic'){s.topics++;if(done)s.topicsDone++}else if(kind==='task'){s.tasks++;if(done)s.tasksDone++}else{s.projects++;if(done)s.projectsDone++}})};
state.modules.forEach(m=>{m.disciplines.forEach(d=>d.items.forEach(i=>add(i.compIds,1,itemDone(i),i.type)));if(m.project.enabled)add(m.project.compIds,3,!!calcGrade(m.project.criteria,m.project.scores),'project')});
return[...map.values()].map(s=>{const pct=s.max?Math.round(s.earned/s.max*100):0;return Object.assign({},s,{pct,level:levelOf(pct)})});
}
function eduLevel(){const s=compStats();if(!s.length)return null;const pct=Math.round(s.reduce((a,x)=>a+x.pct,0)/s.length);return{pct,level:levelOf(pct),n:s.length}}
function discsDoneCount(){return state.modules.reduce((a,m)=>a+m.disciplines.filter(d=>d.items.length&&d.items.every(itemDone)).length,0)}
function totalMinutes(){return state.sessions.reduce((a,s)=>a+(+s.minutes||0),0)}
function fmtMins(m){m=Math.round(m);if(m<60)return m+' мин';const h=Math.floor(m/60),mm=m%60;return h+' ч'+(mm?' '+mm+' мин':'')}
// Серия считается автоматически: день засчитывается при ≥1 минуты завершённых сессий (ручные отметки прошлых версий сохраняются)
function activityDays(){const s=new Set(state.studyDays);state.sessions.forEach(x=>{if(x.minutes>=1)s.add(iso(new Date(x.endedAt)))});return s}
function dayMinutes(ds){return state.sessions.reduce((a,s)=>a+(iso(new Date(s.endedAt))===ds?s.minutes:0),0)}
function daySessions(ds){return state.sessions.filter(s=>iso(new Date(s.endedAt))===ds).length}
function streak(){const set=activityDays();let n=0,cur=today();if(!set.has(cur))cur=addD(cur,-1);while(set.has(cur)){n++;cur=addD(cur,-1)}return n}
function bestStreak(){const s=[...activityDays()].sort();let best=0,run=0,prev=null;for(const d of s){run=prev&&diffD(d,prev)===1?run+1:1;best=Math.max(best,run);prev=d}return best}
function readAvatar(file){return new Promise((res,rej)=>{
if(!file||!/^image\//.test(file.type))return rej(new Error('Нужен файл изображения'));
const img=new Image(),url=URL.createObjectURL(file);
img.onload=()=>{const s=128,c=document.createElement('canvas');c.width=c.height=s;const r=Math.max(s/img.width,s/img.height);c.getContext('2d').drawImage(img,(s-img.width*r)/2,(s-img.height*r)/2,img.width*r,img.height*r);URL.revokeObjectURL(url);res(c.toDataURL('image/jpeg',.82))};
img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error('Не удалось прочитать изображение'))};
img.src=url})}
// Аватар-заглушка окрашивается акцентом курса (--course-*), а не цветом модуля/дисциплины
function avatarHtml(size,cls){
const p=state.profile,initials=(p.name||'Студент').trim().split(/\s+/).slice(0,2).map(w=>w[0].toUpperCase()).join('');
return p.avatar?`<img class="avatar ${cls||''}" style="width:${size}px;height:${size}px" src="${p.avatar}" alt="">`:`<span class="avatar avatar-ph ${cls||''}" style="width:${size}px;height:${size}px;font-size:${Math.round(size*.36)}px">${esc(initials)}</span>`;
}
function favTarget(key,s=state){
const p=String(key).split(':');
if(p[0]==='m'){const m=s.modules.find(x=>x.id===p[1]);return m?{kind:'module',title:m.name,sub:'Модуль',color:m.color,icon:m.icon,href:'#/module/'+m.id,desc:m.description}:null}
if(p[0]==='d'){const m=s.modules.find(x=>x.id===p[1]),d=m&&m.disciplines.find(x=>x.id===p[2]);return d?{kind:'disc',title:d.name,sub:m.name,color:d.color,icon:d.icon,href:'#/module/'+m.id+'/discipline/'+d.id,desc:''}:null}
if(p[0]==='i'){const m=s.modules.find(x=>x.id===p[1]),d=m&&m.disciplines.find(x=>x.id===p[2]),i=d&&d.items.find(x=>x.id===p[3]);return i?{kind:i.type,title:i.name,sub:m.name+' · '+d.name,color:d.color,icon:i.type==='task'?'clipboard-list':'book-open',href:'#/module/'+m.id+'/discipline/'+d.id,scroll:'#item-'+i.id,desc:i.description,links:i.links,criteria:i.criteria,scores:i.scores}:null}
if(p[0]==='p'){const m=s.modules.find(x=>x.id===p[1]);return m&&m.project.enabled?{kind:'project',title:m.project.name,sub:'Финальный проект · '+m.name,color:m.color,icon:'flag',href:'#/module/'+m.id,scroll:'#project',desc:m.project.description}:null}
if(p[0]==='e'){const e=s.events.find(x=>x.id===p[1]);return e?{kind:'event',title:e.title,sub:'Событие',color:e.color,icon:'calendar',eid:e.id,date:e.date,start:e.start,end:e.end,allDay:e.allDay,desc:e.description,links:e.links}:null}
return null;
}
function isFav(key){return state.favorites.some(f=>f.key===key)}
function pruneFavorites(){state.favorites=state.favorites.filter(f=>f&&f.key&&favTarget(f.key))}
function favBtn(key,cls){const on=isFav(key);const t=favTarget(key);const pc=t&&t.color?' pc-'+t.color:'';return`<button class="icon-btn sm fav-btn${on?' fav-on':''}${pc} ${cls||''}" data-action="fav-toggle" data-key="${key}" title="${on?'Убрать из избранного':'В избранное'}" aria-pressed="${on}"><i data-lucide="star"></i></button>`}
function modTagsHtml(m){return m.compTags.map(id=>state.competencies.find(c=>c.id===id)).filter(Boolean).map(c=>`<span class="chip pc-${c.color}"><i data-lucide="${c.icon||'gem'}"></i>${esc(c.name)}</span>`).join('')+m.tags.map(t=>`<span class="chip">${esc(t)}</span>`).join('')}
function compLinkEntity(meta){if(meta.kind==='proj'){const m=findM(meta.mid);return m?m.project:null}return findI(findD(findM(meta.mid),meta.did),meta.iid)}
function compLinksHtml(ids,limit,kind,attrs){
const boxId='cl-'+kind+'-'+attrs.replace(/[^a-z0-9]/gi,'');
const sel=(ids||[]).map(id=>state.competencies.find(c=>c.id===id)).filter(Boolean);
return`<div class="tag-box" id="${boxId}">${sel.map(c=>`<span class="tag pc-${c.color}"><i data-lucide="${c.icon||'gem'}" style="width:12px;height:12px"></i>${esc(c.name)}<button data-action="comp-unlink" data-cid="${c.id}" data-kind="${kind}" ${attrs} aria-label="Убрать"><i data-lucide="x"></i></button></span>`).join('')}${sel.length<limit?`<button class="add-line" data-action="comp-link-open" data-kind="${kind}" ${attrs} style="height:28px;padding:0 11px"><i data-lucide="plus"></i>Добавить компетенцию</button>`:`<span class="hint">лимит ${limit}</span>`}</div>`;
}
function compLinkPopHtml(meta){
const ent=compLinkEntity(meta);if(!ent)return'';
if(!state.competencies.length)return`<div class="hint" style="padding:10px;max-width:240px">Сначала создайте компетенции в редакторе курса.</div><div class="pop-foot"><span></span><a class="btn btn-soft sm" href="#/editor">Открыть редактор</a></div>`;
return`<label class="lbl">Компетенции · до ${meta.limit}</label><div class="comp-pick">${state.competencies.map(c=>{const on=ent.compIds.includes(c.id);return`<button class="comp-pick-row pc-${c.color}${on?' on':''}" data-action="comp-link-toggle" data-cid="${c.id}" ${!on&&ent.compIds.length>=meta.limit?'disabled':''}><span class="dot" style="background:var(--pc-accent)"></span><span>${esc(c.name)}</span>${on?'<i data-lucide="check"></i>':''}</button>`}).join('')}</div><div class="pop-foot"><span></span><button class="btn btn-primary sm" data-action="comp-link-done">Готово</button></div>`;
}
function refreshCompLinksBox(meta){
const ent=compLinkEntity(meta);if(!ent)return;
const attrs=meta.kind==='proj'?`data-mid="${meta.mid}"`:`data-mid="${meta.mid}" data-did="${meta.did}" data-iid="${meta.iid}"`;
const box=document.getElementById('cl-'+meta.kind+'-'+attrs.replace(/[^a-z0-9]/gi,''));
if(box){box.outerHTML=compLinksHtml(ent.compIds,meta.limit,meta.kind,attrs);icons()}
}
function discEntries(d){
const byId=new Map(d.items.map(i=>[i.id,i]));
return(d.layout||[]).map(n=>{
if(n.kind==='section'){const s=d.sections.find(x=>x.id===n.id);return s?{kind:'section',s,items:s.items.map(id=>byId.get(id)).filter(Boolean)}:null}
const i=byId.get(n.id);return i?{kind:'item',i}:null;
}).filter(Boolean);
}
function discItemsOrdered(d){return discEntries(d).flatMap(e=>e.kind==='item'?[e.i]:e.items)}
function journalPage(){
const rows=[];let maxCols=0;
state.modules.forEach(m=>{const drows=m.disciplines.map(d=>{const tasks=discItemsOrdered(d).filter(i=>i.type==='task');maxCols=Math.max(maxCols,tasks.length);return{d,tasks}});rows.push({m,drows})});
const cols=Array.from({length:maxCols},(_,i)=>i+1);
const colgroup=`<colgroup><col class="col-name">${cols.map(()=>'<col class="col-cell">').join('')}<col class="col-fill"></colgroup>`;
const fillHead='<th class="jr-fill" aria-hidden="true"></th>';
const fillCell='<td class="jr-fill" aria-hidden="true"></td>';
return`<div class="page"><a class="back-link" href="#/passport"><i data-lucide="arrow-left"></i>Образовательный паспорт</a>
<div class="page-head"><h1>Журнал оценок</h1><span class="hint hide-s">Оценка открывает карточку, названия — свои страницы.</span></div>
${!maxCols?'<div class="empty"><i data-lucide="table-2"></i><p>В курсе пока нет заданий.</p></div>':`<div class="panel jr-wrap reveal"><div class="jr-scroll"><table class="jr">${colgroup}<thead><tr><th class="jr-name">Дисциплина</th>${cols.map(n=>`<th>№${n}</th>`).join('')}${fillHead}</tr></thead><tbody>${rows.map(({m,drows})=>`<tr class="jr-mod pc-${m.color}"><td colspan="${maxCols+2}"><a class="jr-mod-in" href="#/module/${m.id}" title="Открыть модуль"><i data-lucide="${m.icon}"></i><b>${esc(m.name)}</b><i data-lucide="arrow-up-right" class="jr-go"></i></a></td></tr>${drows.length?drows.map(({d,tasks})=>`<tr class="pc-${d.color}"><td class="jr-name"><a class="jr-disc" href="#/module/${m.id}/discipline/${d.id}" title="Открыть дисциплину"><i data-lucide="${d.icon}"></i><b>${esc(d.name)}</b></a></td>${cols.map(n=>{const i=tasks[n-1];if(!i)return'<td><span class="jr-cell empty"></span></td>';const g=calcGrade(i.criteria,i.scores);return g?`<td><button class="jr-cell lt-${g.letter}" data-action="jr-open" data-mid="${m.id}" data-did="${d.id}" data-iid="${i.id}" data-tip="${esc(i.name)}<span class='tt-sub'>${g.g.toFixed(1)} · ${g.pct}%${i.gradedAt?' · '+fmtLong(i.gradedAt):''}</span>">${g.letter}</button></td>`:`<td><button class="jr-cell none" data-action="jr-open" data-mid="${m.id}" data-did="${d.id}" data-iid="${i.id}" data-tip="${esc(i.name)}<span class='tt-sub'>ещё не оценено</span>">·</button></td>`}).join('')}${fillCell}</tr>`).join(''):`<tr><td class="jr-name hint">Нет дисциплин</td>${cols.map(()=>'<td></td>').join('')}${fillCell}</tr>`}`).join('')}</tbody></table></div></div><p class="hint" style="margin-top:10px">Столбцы — порядковые номера заданий в вашей сортировке. Финальные проекты в журнал не входят.</p>`}</div>`;
}
function gradeHistory(){
const f=ui.chart,out=[];
state.modules.forEach(m=>{if(f.scope!=='course'&&f.mid!==m.id)return;m.disciplines.forEach(d=>{if(f.scope==='disc'&&f.did!==d.id)return;d.items.forEach(i=>{if(i.type!=='task')return;const g=calcGrade(i.criteria,i.scores);if(!g)return;out.push({g:g.g,letter:g.letter,title:i.name,date:i.gradedAt||null,disc:d.name})})})});
out.sort((a,b)=>(a.date||'0000')<(b.date||'0000')?-1:(a.date||'0000')>(b.date||'0000')?1:0);
return out;
}
// Плавная кривая Catmull-Rom → кубические Безье для графика оценок
function smoothPath(p){
if(p.length<2)return'';
if(p.length===2)return`M${p[0].x},${p[0].y}L${p[1].x},${p[1].y}`;
let d=`M${p[0].x},${p[0].y}`;
for(let i=0;i<p.length-1;i++){
const p0=p[i-1]||p[i],p1=p[i],p2=p[i+1],p3=p[i+2]||p2;
const c1x=p1.x+(p2.x-p0.x)/6,c1y=p1.y+(p2.y-p0.y)/6,c2x=p2.x-(p3.x-p1.x)/6,c2y=p2.y-(p3.y-p1.y)/6;
d+=`C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2.x},${p2.y}`;
}
return d;
}
function chartHtml(){
const f=ui.chart,hist=gradeHistory();
const scopeLbl={course:'Весь курс',module:'Модуль',disc:'Дисциплина'}[f.scope];
const midName=f.mid?((findM(f.mid)||{}).name||'Выберите модуль'):'Выберите модуль';
const didName=f.did?((findD(findM(f.mid),f.did)||{}).name||'Выберите дисциплину'):'Выберите дисциплину';
const sel=`<div class="chart-filters">${selectBtnHtml('ch-scope','chart-scope','graduation-cap',scopeLbl)}${f.scope!=='course'?selectBtnHtml('ch-mid','chart-mid','book',midName):''}${f.scope==='disc'&&f.mid?selectBtnHtml('ch-did','chart-did','library',didName):''}</div>`;
if(!hist.length)return sel+'<div class="chart-empty"><i data-lucide="chart-spline"></i><p>Оценённых заданий пока нет.</p><span>График появится после первой оценки.</span></div>';
const W=600,H=252,PX=42,PT=18,PB=30,base=H-PB;
const x=i=>hist.length===1?W/2:PX+i/(hist.length-1)*(W-PX*2);
const y=g=>PT+(5-g)/4*(base-PT);
const avg=Math.round(hist.reduce((a,p)=>a+p.g,0)/hist.length*10)/10;
const pts=hist.map((p,i)=>({x:+x(i).toFixed(1),y:+y(p.g).toFixed(1)}));
const line=smoothPath(pts);
const area=pts.length>1?`${line}L${pts[pts.length-1].x},${base}L${pts[0].x},${base}Z`:'';
const dates=hist.filter(p=>p.date);
const firstD=dates.length?fmtLong(dates[0].date):'',lastD=dates.length>1?fmtLong(dates[dates.length-1].date):'';
const letters={5:'A',4:'B',3:'C',2:'D',1:'F'};
return sel+`<div class="chart-meta"><span class="chip"><i data-lucide="sigma"></i>Средний ${avg.toFixed(1)}</span>${letterChip(avg)}<span class="hint">${hist.length} ${plural(hist.length,['оценка','оценки','оценок'])} в хронологии оценивания</span></div>
<div class="chart-frame"><svg viewBox="0 0 ${W} ${H}" class="chart-svg" role="img" aria-label="Динамика оценок">
<defs><linearGradient id="chArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--accent)" stop-opacity=".20"/><stop offset=".7" style="stop-color:var(--accent)" stop-opacity=".05"/><stop offset="1" style="stop-color:var(--accent)" stop-opacity="0"/></linearGradient></defs>
${[1,2,3,4,5].map(v=>`<g class="cg-grid"><line x1="${PX}" x2="${W-PX}" y1="${y(v)}" y2="${y(v)}"${v===1?' class="cg-base"':''}/><text x="${PX-8}" y="${y(v)+3.5}" class="cg-num" text-anchor="end">${v}</text><text x="${W-PX+8}" y="${y(v)+3.5}" class="cg-letter">${letters[v]}</text></g>`).join('')}
${area?`<path d="${area}" fill="url(#chArea)"/>`:''}
<line class="cg-avg" x1="${PX}" x2="${W-PX}" y1="${y(avg)}" y2="${y(avg)}"/>
<text class="cg-avg-lbl" x="${W-PX}" y="${y(avg)-6}" text-anchor="end">ср. ${avg.toFixed(1)}</text>
${line?`<path class="cg-line" d="${line}"/>`:''}
${hist.map((p,i)=>{const px=+x(i).toFixed(1),py=+y(p.g).toFixed(1),last=i===hist.length-1;return`<g class="chart-pt${last?' last':''}" data-tip="${esc(p.title)}<span class='tt-sub'>${p.g.toFixed(1)} ${p.letter} · ${esc(p.disc)}${p.date?' · '+fmtLong(p.date):' · дата не записана'}</span>"><line class="cd-guide" x1="${px}" x2="${px}" y1="${py}" y2="${base}"/><circle class="cd-hit" cx="${px}" cy="${py}" r="13"/><circle class="cd-halo" cx="${px}" cy="${py}" r="9"/><circle class="cd-core" cx="${px}" cy="${py}" r="${last?5:4}"/></g>`}).join('')}
${firstD?`<text class="cg-date" x="${PX}" y="${H-8}">${firstD}</text>`:''}${lastD?`<text class="cg-date" x="${W-PX}" y="${H-8}" text-anchor="end">${lastD}</text>`:''}
</svg></div>`;
}
function refreshChart(){const b=$('#chart-box');if(b){b.innerHTML=chartHtml();icons()}}
function heatLevel(ds){const m=dayMinutes(ds);if(m>=120)return 4;if(m>=60)return 3;if(m>=30)return 2;if(m>=1)return 1;return state.studyDays.includes(ds)?1:0}
function heatYearHtml(){
const t=today(),start=weekStart(addD(t,-364)),weeks=Math.ceil((diffD(t,start)+1)/7),set=activityDays();
let head='<span class="hc"></span>',lastMo=-1;
for(let w=0;w<weeks;w++){const d=fromISO(addD(start,w*7));head+=`<span class="hm">${d.getMonth()!==lastMo?(lastMo=d.getMonth(),MON_S[d.getMonth()]):''}</span>`}
let body='';
for(let r=0;r<7;r++){body+=`<span class="hd">${WD[r]}</span>`;for(let w=0;w<weeks;w++){const ds=addD(start,w*7+r);if(diffD(ds,t)>0){body+='<i class="hy-cell future"></i>';continue}const lv=heatLevel(ds),mins=dayMinutes(ds),n=daySessions(ds);body+=`<button class="hy-cell lv${lv}" data-action="heat-day" data-date="${ds}" data-tip="${fmtLong(ds)}<span class='tt-sub'>${mins?fmtMins(mins)+' · '+n+' '+plural(n,['сессия','сессии','сессий']):(set.has(ds)?'отметка о занятии':'без активности')}</span>" aria-label="${fmtLong(ds)}"></button>`}}
return`<div class="heat-scroll"><div class="hy" style="grid-template-columns:26px repeat(${weeks},14px)">${head}${body}</div></div><div class="hy-legend"><span class="hint">${fmtMins(totalMinutes())} за год · ${state.sessions.length} ${plural(state.sessions.length,['сессия','сессии','сессий'])}</span><span class="hy-scale">меньше <i class="hy-cell lv0"></i><i class="hy-cell lv1"></i><i class="hy-cell lv2"></i><i class="hy-cell lv3"></i><i class="hy-cell lv4"></i> больше</span></div>`;
}
function achStats(){
const infos=state.modules.map(m=>moduleInfo(m)),cs=compStats();let read=0,graded=0;
state.modules.forEach(m=>m.disciplines.forEach(d=>d.items.forEach(i=>{if(i.type==='topic'&&i.read)read++;if(i.type==='task'&&calcGrade(i.criteria,i.scores))graded++})));
return{read,graded,modsDone:infos.filter(x=>x.done).length,modsTotal:state.modules.length,discsDone:discsDoneCount(),best:bestStreak(),mins:totalMinutes(),sessions:state.sessions.length,gpa:gpa(),gradedN:collectGrades().length,projects:state.modules.filter(m=>m.project.enabled&&calcGrade(m.project.criteria,m.project.scores)).length,compMax:cs.length?Math.max(...cs.map(c=>c.pct)):0,compTopics:cs.length?Math.max(...cs.map(c=>c.topicsDone)):0};
}
// Достижения: 25 в исходнике — оставляем 24 (на 1 меньше): t10 и g25 объединены с соседними ступенями.
const ACH=[
{id:'t1',icon:'sprout',name:'Первые шаги',desc:'Первая изученная тема',tier:'emerald',shape:'circle',test:s=>s.read>=1},
{id:'t50',icon:'library',name:'Живая библиотека',desc:'50 изученных тем',tier:'gold',shape:'shield',test:s=>s.read>=50},
{id:'g1',icon:'clipboard-check',name:'Начало пути',desc:'Первое оценённое задание',tier:'bronze',shape:'hex',test:s=>s.graded>=1},
{id:'g10',icon:'hammer',name:'Практик',desc:'10 выполненных заданий',tier:'coral',shape:'octagon',test:s=>s.graded>=10},
{id:'g25',icon:'anvil',name:'Мастерская',desc:'25 выполненных заданий',tier:'gold',shape:'banner',test:s=>s.graded>=25},
{id:'m1',icon:'flag',name:'Финиш модуля',desc:'Первый завершённый модуль',tier:'azure',shape:'pentagon',test:s=>s.modsDone>=1},
{id:'m3',icon:'route',name:'Марафонец',desc:'3 завершённых модуля',tier:'indigo',shape:'diamond',test:s=>s.modsDone>=3},
{id:'mall',icon:'crown',name:'Курс закрыт',desc:'Все модули курса завершены',tier:'rare',shape:'star',test:s=>s.modsTotal>0&&s.modsDone===s.modsTotal},
{id:'d1',icon:'badge-check',name:'Дисциплина сдана',desc:'Первая освоенная дисциплина',tier:'azure',shape:'circle',test:s=>s.discsDone>=1},
{id:'d5',icon:'shapes',name:'Широкий профиль',desc:'5 освоенных дисциплин',tier:'indigo',shape:'hex',test:s=>s.discsDone>=5},
{id:'s3',icon:'flame-kindling',name:'Разогрев',desc:'Серия 3 дня',tier:'coral',shape:'squircle',test:s=>s.best>=3},
{id:'s7',icon:'flame',name:'Системность',desc:'Серия 7 дней',tier:'amber',shape:'octagon',test:s=>s.best>=7},
{id:'s30',icon:'zap',name:'Железная воля',desc:'Серия 30 дней',tier:'rare',shape:'burst',test:s=>s.best>=30},
{id:'h1',icon:'clock',name:'Первый час',desc:'1 час обучения',tier:'violet',shape:'diamond',test:s=>s.mins>=60},
{id:'h10',icon:'hourglass',name:'Погружение',desc:'10 часов обучения',tier:'violet',shape:'pentagon',test:s=>s.mins>=600},
{id:'h50',icon:'brain',name:'Глубокая работа',desc:'50 часов обучения',tier:'rare',shape:'star',test:s=>s.mins>=3000},
{id:'ss10',icon:'repeat',name:'Ритм',desc:'10 учебных сессий',tier:'teal',shape:'banner',test:s=>s.sessions>=10},
{id:'gpa4',icon:'star',name:'Отличник',desc:'GPA ≥ 4.0 при 3+ оценках',tier:'silver',shape:'shield',test:s=>s.gpa>=4&&s.gradedN>=3},
{id:'gpa45',icon:'award',name:'Сумма кум лауде',desc:'GPA ≥ 4.5 при 5+ оценках',tier:'rare',shape:'burst',test:s=>s.gpa>=4.5&&s.gradedN>=5},
{id:'p1',icon:'presentation',name:'Защита',desc:'Первый завершённый проект',tier:'azure',shape:'shield',test:s=>s.projects>=1},
{id:'p3',icon:'briefcase',name:'Портфель',desc:'3 завершённых проекта',tier:'gold',shape:'hex',test:s=>s.projects>=3},
{id:'res',icon:'search',name:'Исследователь',desc:'5 изученных тем одной компетенции',tier:'emerald',shape:'octagon',test:s=>s.compTopics>=5},
{id:'c50',icon:'trending-up',name:'Половина пути',desc:'Компетенция освоена на 50%',tier:'teal',shape:'diamond',test:s=>s.compMax>=50},
{id:'c90',icon:'gem',name:'Эксперт',desc:'Компетенция освоена на 90%',tier:'rare',shape:'star',test:s=>s.compMax>=90}
];
function checkAchievements(silent){
if(!state)return;const s=achStats(),fresh=[];
ACH.forEach(a=>{if(!state.achievements[a.id]&&a.test(s)){state.achievements[a.id]=new Date().toISOString();fresh.push(a)}});
if(!fresh.length)return;save();
if(!silent){const a=fresh[0];toast('Достижение: '+a.name+(fresh.length>1?' (+ ещё '+(fresh.length-1)+')':''),{type:'success',duration:6000});confetti(innerWidth*.5,innerHeight*.35);const p=$('#ach-panel');if(p){p.innerHTML=achPanelHtml();icons();sizeAch()}}
}

// #region Достижения: генератор объёмных объектов
const ACH_PAL={
gold:['#FFF6D8','#F7CE5B','#C98A16','#7A4E06'],
silver:['#FFFFFF','#DCE3EC','#9AA6B6','#5A6472'],
bronze:['#FFE2C4','#E0A063','#A9662C','#6A3A12'],
emerald:['#DFFCE9','#5FD69A','#1E9A63','#0B5236'],
azure:['#E2F4FF','#6FC2F0','#2179B8','#0C4468'],
indigo:['#E6E7FF','#8C8FF0','#4245B8','#22246A'],
violet:['#F3E6FF','#BE8CF5','#7A3FC0','#3E1A6B'],
coral:['#FFE6DA','#FF9A6B','#D2542A','#7A2A12'],
rose:['#FFE3EE','#FF8FB4','#C93F70','#75143C'],
teal:['#DDFBF6','#5FD8CB','#189A90','#0A4E4A'],
amber:['#FFF0D2','#FFC463','#C97A12','#7A4406'],
rare:['#FFFFFF','#C9F158','#7C3AED','#2A0E63'],
lock:['#EDEFF3','#C3C8D1','#8A9099','#4A4F58']
};
const ACH_SHAPES={
circle:'M50 5A45 45 0 1 1 50 95A45 45 0 1 1 50 5Z',
squircle:'M50 5C80 5 95 20 95 50C95 80 80 95 50 95C20 95 5 80 5 50C5 20 20 5 50 5Z',
shield:'M50 4L88 17V49C88 72 71 88 50 96C29 88 12 72 12 49V17Z',
hex:'M50 4L89 27V73L50 96L11 73V27Z',
octagon:'M32 5H68L95 32V68L68 95H32L5 68V32Z',
banner:'M16 8H84V70L50 94L16 70Z',
pentagon:'M50 4L95 37L78 92H22L5 37Z',
diamond:'M50 3L96 50L50 97L4 50Z',
star:'M50 3L61.8 33.8L94.7 35.5L69 56.2L77.6 88L50 70L22.4 88L31 56.2L5.3 35.5L38.2 33.8Z',
burst:'M50 2L58.3 19.1L74 10.4L72.6 27.4L89.6 26L80.9 41.7L98 50L80.9 58.3L89.6 74L72.6 72.6L74 89.6L58.3 80.9L50 98L41.7 80.9L26 89.6L27.4 72.6L10.4 74L19.1 58.3L2 50L19.1 41.7L10.4 26L27.4 27.4L26 10.4L41.7 19.1Z'
};
function achPal(tier){return ACH_PAL[tier]||ACH_PAL.gold}
// Редкость NFT-медали: редкая → голографическая рамка и искры, обычная — мягкий блеск
const ACH_RARITY={bronze:'common',silver:'common',emerald:'common',teal:'common',azure:'common',coral:'common',amber:'common',rose:'common',indigo:'uncommon',violet:'uncommon',gold:'uncommon',rare:'rare'};
function achRarity(a){return ACH_RARITY[a.tier]||'common'}
function achObjHtml(a,idx,unlocked){
const id='ao'+idx,pal=unlocked?achPal(a.tier):ACH_PAL.lock;
const[hi,mid,lo,deep]=pal;
const d=ACH_SHAPES[a.shape]||ACH_SHAPES.circle;
const icon=unlocked?a.icon:'lock';
const rar=unlocked?achRarity(a):'locked';
return`<span class="ach-medal shape-${a.shape} rar-${rar}" data-tier="${a.tier}" data-unlocked="${unlocked?1:0}">
<svg class="ach-obj" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
<defs>
<linearGradient id="${id}b" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="${hi}"/><stop offset=".38" stop-color="${mid}"/><stop offset="1" stop-color="${deep}"/></linearGradient>
<linearGradient id="${id}f" x1=".2" y1=".05" x2=".8" y2="1"><stop offset="0" stop-color="${hi}"/><stop offset=".3" stop-color="${mid}"/><stop offset=".78" stop-color="${lo}"/><stop offset="1" stop-color="${deep}"/></linearGradient>
<radialGradient id="${id}s" cx=".32" cy=".2" r=".72"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".5" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="${id}g" cx=".7" cy=".88" r=".62"><stop offset="0" stop-color="${hi}" stop-opacity=".5"/><stop offset="1" stop-color="${hi}" stop-opacity="0"/></radialGradient>
<linearGradient id="${id}e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".45" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="${deep}" stop-opacity=".5"/></linearGradient>
${rar==='rare'?`<linearGradient id="${id}holo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF7AC6"/><stop offset=".25" stop-color="#7C3AED"/><stop offset=".5" stop-color="#2E63C9"/><stop offset=".75" stop-color="#1E9A63"/><stop offset="1" stop-color="#F7CE5B"/></linearGradient>`:''}
</defs>
<path d="${d}" fill="url(#${id}b)"/>
<path d="${d}" fill="url(#${id}f)" transform="translate(50 50) scale(.86) translate(-50 -50)"/>
<path d="${d}" fill="url(#${id}g)" transform="translate(50 50) scale(.86) translate(-50 -50)"/>
<path d="${d}" fill="url(#${id}s)" transform="translate(50 50) scale(.86) translate(-50 -50)"/>
<path d="${d}" fill="none" stroke="${rar==='rare'?`url(#${id}holo)`:`url(#${id}e)`}" stroke-width="${rar==='rare'?2.8:2.4}" transform="translate(50 50) scale(.93) translate(-50 -50)"/>
<path d="${d}" fill="none" stroke="${deep}" stroke-opacity=".35" stroke-width="1.2"/>
</svg>
<span class="ach-ic"><i data-lucide="${icon}"></i></span>
<span class="ach-shine"></span>
<span class="ach-foil" aria-hidden="true"></span>
${rar==='rare'?'<span class="ach-spark s1" aria-hidden="true"></span><span class="ach-spark s2" aria-hidden="true"></span>':''}
</span>`;
}
function achDefsHtml(){
return`<svg class="ach-defs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden"><defs>
<linearGradient id="ldzIc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f2f4f8"/><stop offset="1" stop-color="#cfd6e0"/></linearGradient>
<linearGradient id="ldzIcL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6fa"/><stop offset="1" stop-color="#b9c0cb"/></linearGradient>
</defs></svg>`;
}
// Tilt: делегирование на document — слушатели не дублируются при render()
let achTiltEl=null,achTiltRaf=null,achRX=0,achRY=0,achTRX=0,achTRY=0;
function achTiltTick(){
if(!achTiltEl){achTiltRaf=null;return}
achRX+=(achTRX-achRX)*.18;achRY+=(achTRY-achRY)*.18;
achTiltEl.style.transform=`perspective(900px) rotateX(${achRX.toFixed(2)}deg) rotateY(${achRY.toFixed(2)}deg)`;
if(Math.abs(achTRX-achRX)<.2&&Math.abs(achTRY-achRY)<.2&&achTRX===0&&achTRY===0){
achTiltEl.style.transform='';achTiltEl=null;achTiltRaf=null;return;
}
achTiltRaf=requestAnimationFrame(achTiltTick);
}
function achTiltReset(){
achTRX=0;achTRY=0;
if(achTiltEl){achTiltEl.style.setProperty('--mx','34%');achTiltEl.style.setProperty('--my','26%')}
if(!achTiltRaf)achTiltRaf=requestAnimationFrame(achTiltTick);
}
document.addEventListener('pointermove',e=>{
if(e.pointerType!=='mouse')return;
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const card=e.target.closest&&e.target.closest('.ach');
const medal=card?card.querySelector('.ach-medal'):null;
if(!medal){if(achTiltEl)achTiltReset();return}
if(achTiltEl!==medal){if(achTiltEl)achTiltEl.style.transform='';achTiltEl=medal;achRX=0;achRY=0}
const r=card.getBoundingClientRect();
const dx=(e.clientX-(r.left+r.width/2))/(r.width/2);
const dy=(e.clientY-(r.top+r.height/2))/(r.height/2);
achTRY=clamp(dx*18,-22,22);achTRX=clamp(-dy*14,-16,16);
medal.style.setProperty('--mx',clamp((e.clientX-r.left)/r.width*100,0,100).toFixed(1)+'%');
medal.style.setProperty('--my',clamp((e.clientY-r.top)/r.height*100,0,100).toFixed(1)+'%');
if(!achTiltRaf)achTiltRaf=requestAnimationFrame(achTiltTick);
},{passive:true});
document.addEventListener('pointerleave',()=>achTiltReset());
addEventListener('scroll',()=>{if(achTiltEl)achTiltReset()},true);
// #endregion
