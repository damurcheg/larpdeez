// #region Главная страница
function dueMarks(){
const s=new Set();
state.modules.forEach(m=>{m.disciplines.forEach(d=>d.items.forEach(i=>{if(i.dueDate&&!itemDone(i))s.add(i.dueDate)}));if(m.project.enabled&&m.project.dueDate&&!calcGrade(m.project.criteria,m.project.scores))s.add(m.project.dueDate)});
state.events.forEach(e=>s.add(e.date));
return s;
}
function upcoming(){
const out=[],t=today();
state.modules.forEach(m=>{
m.disciplines.forEach(d=>d.items.forEach(i=>{
if(!i.dueDate||itemDone(i))return;
out.push({kind:i.type,title:i.name,date:i.dueDate,time:i.dueTime||null,mid:m.id,did:d.id,iid:i.id,color:d.color,sub:m.name});
}));
const p=m.project;
if(p.enabled&&p.dueDate&&!calcGrade(p.criteria,p.scores))out.push({kind:'project',title:p.name,date:p.dueDate,time:null,href:`#/module/${m.id}`,color:m.color,sub:'финальный проект · '+m.name});
});
state.events.forEach(ev=>{if(diffD(ev.date,t)>=0)out.push({kind:'event',title:ev.title,date:ev.date,time:ev.start,color:ev.color,sub:'событие'})});
out.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:String(a.time||'').localeCompare(String(b.time||'')));
return out;
}
function trackerRow(x){
const over=diffD(x.date,today())<0,isToday=x.date===today();
const ic=x.kind==='topic'?'book-open':x.kind==='task'?'clipboard-list':x.kind==='project'?'flag':'calendar';
const inner=`<span class="tr-ic pc-${x.color}"><i data-lucide="${ic}"></i></span><span class="tr-main"><b>${esc(x.title)}</b><span>${esc(x.sub)}${x.time?' · '+x.time:''}</span></span><span class="tr-date${over?' over':isToday?' today':''}">${over?'просрочено · ':''}${dayLabel(x.date)}</span>`;
if(x.kind==='event')return`<button class="tr-row" data-action="goto-event" data-date="${x.date}" style="width:100%;text-align:left">${inner}</button>`;
if(x.kind==='project')return`<a class="tr-row tr-proj pc-${x.color}" href="${x.href}">${inner}</a>`;
return`<button class="tr-row" data-action="open-entry" data-mid="${x.mid}" data-did="${x.did}" data-iid="${x.iid}" style="width:100%;text-align:left">${inner}</button>`;
}
function moduleCard(m,idx){
const inf=moduleInfo(m),pct=Math.round(inf.progress*100);
return`<a class="mod-card pc-${m.color}${inf.done?' done':''} reveal" style="--d:${idx*60}ms" href="#/module/${m.id}">
<div class="mod-top"><span class="mod-ic"><i data-lucide="${m.icon}"></i></span><h3>${esc(m.name)}</h3>${inf.done&&inf.mg?letterChip(inf.mg):''}</div>
<div class="mod-body">
<p class="mod-desc">${esc(m.description)||'<span style="opacity:.5">Без описания</span>'}</p>
${(m.tags.length||m.compTags.length)?`<div class="mod-tags">${modTagsHtml(m)}</div>`:''}
<div class="mod-foot">${inf.done
?`<div class="mod-done-badge">${inf.mg?`${letterChip(inf.mg)}<b>${inf.mg.toFixed(1)}</b><span class="hint">итоговая оценка</span>`:`<span class="chip"><i data-lucide="check-check"></i>Модуль завершён</span>`}</div>`
:`<div class="bar" style="--p:${inf.progress}"><i></i></div><div class="mod-progress-row"><span>${inf.topics.length?`${inf.tDone}/${inf.topics.length} тем`:`${inf.grades.length}/${inf.tasks.length} заданий`}</span><span>${pct}%</span></div>`}
</div>
</div></a>`;
}
function projDeadlineInfo(){
const t=today();let best=null;
state.modules.forEach(m=>{const p=m.project;if(!p.enabled||!p.dueDate||calcGrade(p.criteria,p.scores))return;const days=diffD(p.dueDate,t);if(!best||days<best.days)best={m,p,days}});
return best;
}
function projDeadlineHtml(){
const best=projDeadlineInfo();if(!best)return'';
const{m,p,days}=best;
const urg=days<0?{cls:'over',lbl:'просрочено на '+(-days)+' '+plural(-days,['день','дня','дней']),ic:'alarm-clock'}:days===0?{cls:'now',lbl:'сдача сегодня',ic:'zap'}:days<=3?{cls:'soon',lbl:'осталось '+days+' '+plural(days,['день','дня','дней']),ic:'flame'}:days<=7?{cls:'week',lbl:'осталось '+days+' '+plural(days,['день','дня','дней']),ic:'clock'}:{cls:'calm',lbl:'в запасе '+days+' '+plural(days,['день','дня','дней']),ic:'calendar-check'};
return`<a class="proj-deadline pd-${urg.cls} pc-${m.color} reveal" style="--d:240ms" href="#/module/${m.id}">
<span class="pd-ic"><i data-lucide="flag"></i></span>
<span class="pd-main"><b>${esc(p.name)}</b><span>финальный проект · ${esc(m.name)}</span></span>
<span class="pd-side"><span class="pd-date"><i data-lucide="calendar"></i>${dayLabel(p.dueDate)}</span><span class="pd-urg"><i data-lucide="${urg.ic}"></i>${urg.lbl}</span></span>
</a>`;
}
function homeProjIndicatorHtml(best){
if(!best)return'';
const{p,days}=best;
const d=fromISO(p.dueDate);
const dateStr=pad(d.getDate())+'.'+pad(d.getMonth()+1);
const cls=days<0?'over':days===0?'now':days<=3?'soon':days<=7?'week':'calm';
const prog=days<0?1:days===0?1:clamp(1-days/30,.08,1);
const C=81.68;
const off=(C*(1-prog)).toFixed(2);
const stateLbl=days<0?'просрочено':days===0?'сдача сегодня':days<=3?'сдача близко':days<=7?'на этой неделе':'в запасе';
return`<button class="hero-dline hd-${cls}" data-action="home-proj-info" title="${esc(p.name)} · ${fmtLong(p.dueDate)} · ${stateLbl}" aria-label="Финальный проект «${esc(p.name)}»: сдача ${fmtLong(p.dueDate)}, ${stateLbl}">
<span class="hd-ring"><svg class="hd-ring-svg" viewBox="0 0 30 30" aria-hidden="true"><circle class="hr-track" cx="15" cy="15" r="13"></circle><circle class="hr-prog" cx="15" cy="15" r="13" style="stroke-dasharray:${C};stroke-dashoffset:${off}"></circle></svg><i data-lucide="flag"></i></span>
<span class="hd-date">${dateStr}</span>
<span class="hd-dot" aria-hidden="true"></span>
</button>`;
}
function homeProjInfoModal(){
const best=projDeadlineInfo();if(!best)return;
const{m,p,days}=best;
const favKey='p:'+m.id;
const isFav=state.favorites.some(f=>f.key===favKey);
const d=fromISO(p.dueDate);
const dateStr=String(d.getDate()).padStart(2,'0')+'.'+String(d.getMonth()+1).padStart(2,'0');
const cls=days<0?'over':days===0?'now':days<=3?'soon':days<=7?'week':'calm';
const num=days<0?(-days):days;
const urgLbl=days<0?'просрочено':days===0?'сегодня':days<=3?num+' дн. до сдачи':days<=7?num+' дн. до сдачи':'в запасе '+num+' дн.';
openModal(`<div class="modal-head"><h3>Финальный проект</h3><button class="icon-btn plain sm" data-action="modal-close" aria-label="Закрыть"><i data-lucide="x"></i></button></div>
<div class="modal-body fp-scroll">
<div class="fp-bento pc-${m.color}">
<div class="fp-b-hero fp-b-hero-${cls}">
<div class="fp-b-hero-main">
<h4>${esc(p.name)}</h4>
${p.description?`<p class="fp-b-hero-desc">${esc(p.description)}</p>`:''}
</div>
<div class="fp-b-hero-date">
<div class="fp-b-hero-date-lbl"><i data-lucide="calendar"></i>сдача</div>
<div class="fp-b-hero-date-val">${dateStr}</div>
</div>
</div>
${p.criteria.length?`<div class="fp-b-criteria">
<div class="fp-b-section-head"><i data-lucide="clipboard-list"></i>Критерии оценивания</div>
<div class="fp-b-crit-grid">
${p.criteria.map((c,i)=>`<div class="fp-b-crit"><span class="fp-b-crit-num">${String(i+1).padStart(2,'0')}</span><span class="fp-b-crit-text">${esc(c.text)||'—'}</span></div>`).join('')}
</div>
</div>`:''}
${m.disciplines.length?`<div class="fp-b-discs">
<div class="fp-b-section-head"><i data-lucide="layers"></i>Дисциплины</div>
<div class="fp-b-disc-grid">
${m.disciplines.map(d=>`<span class="fp-b-disc pc-${d.color}"><i data-lucide="${d.icon}"></i>${esc(d.name)}</span>`).join('')}
</div>
</div>`:''}
</div>
</div>
<div class="modal-foot">
<button class="btn btn-soft pc-${m.color}" data-action="home-proj-fav" data-key="${favKey}" data-mid="${m.id}"><i data-lucide="star"></i>${isFav?'В избранном':'В избранное'}</button>
<button class="btn btn-primary" data-action="home-proj-go" data-mid="${m.id}"><i data-lucide="arrow-up-right"></i>Перейти</button>
</div>`,{type:'homeproj',mid:m.id});
}
function homePage(){
const infos=state.modules.map(m=>({m,inf:moduleInfo(m)}));
const active=infos.filter(x=>!x.inf.done),done=infos.filter(x=>x.inf.done);
const topics=infos.reduce((a,x)=>a+x.inf.topics.length,0),tRead=infos.reduce((a,x)=>a+x.inf.tDone,0);
const tasks=infos.reduce((a,x)=>a+x.inf.tasks.length,0),tGraded=infos.reduce((a,x)=>a+x.inf.grades.length,0);
const st=streak(),marked=activityDays().has(today()),up=upcoming(),cont=active[0];
const curPlan=state.plan.find(p=>diffD(weekStart(today()),p.from)>=0&&diffD(p.to,weekStart(today()))>=0);
const mob=matchMedia('(max-width:760px)').matches;
const projBest=projDeadlineInfo();
const evCounts=new Map();state.events.forEach(e=>evCounts.set(e.date,(evCounts.get(e.date)||0)+1));
const showActive=mob?(ui.homeActiveOpen?active:active.slice(0,1)):active;
const showDone=mob?(ui.homeDoneOpen?done:[]):done;
return`<div class="page">
<div class="hero reveal">
<div class="hero-cover pc-${state.course.coverColor}">${homeProjIndicatorHtml(projBest)}</div>
<div class="hero-body">
<div class="hero-row">
<div style="min-width:0">
<h1>${esc(state.course.name)||'Мой курс'}</h1>
<p>${esc(state.course.description)||'Добавьте описание курса в редакторе.'}</p>
<div class="hero-meta">
<span class="chip"><i data-lucide="layers"></i>${state.modules.length} ${plural(state.modules.length,['модуль','модуля','модулей'])}</span>
<span class="chip"><i data-lucide="book-open"></i>${tRead}/${topics} тем</span>
<span class="chip"><i data-lucide="clipboard-list"></i>${tGraded}/${tasks} заданий</span>
${st?`<span class="chip hot"><i data-lucide="flame"></i>серия ${st} ${plural(st,['день','дня','дней'])}</span>`:''}
</div>
</div>
<div class="hero-cta">
${state.activeSession
?`<button class="btn-continue sess-live" data-action="sess-open"><span class="mono" id="home-sess-time" style="font-size:19px">${fmtClock(sessElapsed())}</span><span class="bc-arrow"><i data-lucide="square"></i></span></button>`
:cont
?`<button class="btn-continue" data-action="sess-ask" data-mid="${cont.m.id}"><span>Продолжить</span><span class="bc-arrow"><i data-lucide="arrow-right"></i></span></button>`
:`<a class="btn-continue" href="#/editor"><span>Настроить курс</span><span class="bc-arrow"><i data-lucide="settings-2"></i></span></a>`}
<a class="btn-inbox" href="#/inbox" title="Входящие материалы" aria-label="Входящие"><i data-lucide="inbox"></i><span class="bi-label">Входящие</span>${state.inbox.length?`<span class="inbox-count">${state.inbox.length}</span>`:''}</a>
</div>
</div>
</div>
</div>
${overdueHtml()}
<div class="home-grid">
<div>
<div class="sec-head"><h2>Активные модули</h2><span class="count-badge">${active.length}</span></div>
${active.length?`<div class="mod-grid">${showActive.map((x,i)=>moduleCard(x.m,i)).join('')}</div>${mob&&active.length>1?`<div class="home-toggle-row"><button class="exp-btn" data-action="home-active-toggle"><i data-lucide="chevron-${ui.homeActiveOpen?'up':'down'}"></i>${ui.homeActiveOpen?'Свернуть':'Раскрыть'} ещё ${active.length-1}</button></div>`:''}`:`<div class="empty reveal"><i data-lucide="sparkles"></i><p>${state.modules.length?'Все модули завершены — отличная работа!':'Пока нет модулей. Создайте первый в редакторе курса.'}</p><a class="btn btn-primary" href="#/editor"><i data-lucide="plus"></i>Создать модуль</a></div>`}
${done.length?`<div class="sec-head"><h2>Завершённые</h2><span class="count-badge">${done.length}</span>${mob?`<button class="exp-btn" data-action="home-done-toggle" style="margin-left:auto"><i data-lucide="chevron-${ui.homeDoneOpen?'up':'down'}"></i>${ui.homeDoneOpen?'Свернуть':'Раскрыть'}</button>`:''}</div>${mob&&ui.homeDoneOpen?`<div class="mod-grid">${done.map((x,i)=>moduleCard(x.m,i+active.length)).join('')}</div>`:!mob?`<div class="mod-grid">${done.map((x,i)=>moduleCard(x.m,i+active.length)).join('')}</div>`:''}`:''}
</div>
<aside class="sidebar">
<div class="panel reveal" style="--d:120ms">
<div class="panel-title"><i data-lucide="calendar"></i>Календарь</div>
<div id="side-cal">${miniCal(ui.months.side,{marks:activityDays(),due:dueMarks(),counts:evCounts,prefix:'side'})}</div>
<div class="streak-row">
<span class="streak-flame${marked?' lit':''}"><i data-lucide="flame"></i></span>
<span class="streak-info"><b>${st} ${plural(st,['день','дня','дней'])} подряд</b><span>учебная серия</span></span>
</div>
</div>
<a class="panel plan-entry reveal" style="--d:160ms" href="#/plan">
<span class="plan-entry-ic"><i data-lucide="calendar-range"></i></span>
<span style="flex:1;min-width:0"><b>Учебный план</b><span class="hint">${curPlan?esc(planTitle(curPlan)):'Хронология семестра'}</span></span>
<i data-lucide="chevron-right"></i></a>
<div class="panel reveal" style="--d:200ms">
<div class="panel-title"><i data-lucide="list-checks"></i>Ближайшие планы</div>
${up.length?`<div class="tracker">${up.slice(0,7).map(trackerRow).join('')}</div>${up.length>7?`<div class="hint" style="margin-top:8px;text-align:center">и ещё ${up.length-7}…</div>`:''}`:`<div class="hint">Пусто. Назначьте даты — они появятся здесь.</div>`}
</div>
</aside>
</div></div>`;
}
function renderSideCal(){const el=$('#side-cal');if(el){const evCounts=new Map();state.events.forEach(e=>evCounts.set(e.date,(evCounts.get(e.date)||0)+1));el.innerHTML=miniCal(ui.months.side,{marks:activityDays(),due:dueMarks(),counts:evCounts,prefix:'side'});icons()}}
// #endregion
