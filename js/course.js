'use strict';
/* ---------- Ближайшие планы ---------- */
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

/* ---------- Дедлайн финального проекта ---------- */
function projDeadlineInfo(){
  const t=today();let best=null;
  state.modules.forEach(m=>{const p=m.project;if(!p.enabled||!p.dueDate||calcGrade(p.criteria,p.scores))return;const days=diffD(p.dueDate,t);if(!best||days<best.days)best={m,p,days}});
  return best;
}
function homeProjIndicatorHtml(best){
  if(!best)return'';
  const{p,days}=best;
  const d=fromISO(p.dueDate);
  const dateStr=pad(d.getDate())+'.'+pad(d.getMonth()+1);
  const cls=days<0?'over':days===0?'now':days<=3?'soon':days<=7?'week':'calm';
  const prog=days<0?1:days===0?1:clamp(1-days/30,.08,1);
  const C=81.68,off=(C*(1-prog)).toFixed(2);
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
  const favKey='p:'+m.id,on=state.favorites.some(f=>f.key===favKey);
  const d=fromISO(p.dueDate);
  const dateStr=pad(d.getDate())+'.'+pad(d.getMonth()+1);
  const cls=days<0?'over':days===0?'now':days<=3?'soon':days<=7?'week':'calm';
  const num=days<0?(-days):days;
  openModal(`<div class="modal-head"><h3>Финальный проект</h3><button class="icon-btn plain sm" data-action="modal-close" aria-label="Закрыть"><i data-lucide="x"></i></button></div>
<div class="modal-body fp-scroll">
<div class="fp-bento pc-${m.color}">
<div class="fp-b-hero fp-b-hero-${cls}">
<div class="fp-b-hero-main"><h4>${esc(p.name)}</h4>${p.description?`<p class="fp-b-hero-desc">${esc(p.description)}</p>`:''}</div>
<div class="fp-b-hero-date"><div class="fp-b-hero-date-lbl"><i data-lucide="calendar"></i>сдача</div><div class="fp-b-hero-date-val">${dateStr}</div></div>
</div>
${p.criteria.length?`<div class="fp-b-criteria"><div class="fp-b-section-head"><i data-lucide="clipboard-list"></i>Критерии оценивания</div><div class="fp-b-crit-grid">${p.criteria.map((c,i)=>`<div class="fp-b-crit"><span class="fp-b-crit-num">${pad(i+1)}</span><span class="fp-b-crit-text">${esc(c.text)||'—'}</span></div>`).join('')}</div></div>`:''}
${m.disciplines.length?`<div class="fp-b-discs"><div class="fp-b-section-head"><i data-lucide="layers"></i>Дисциплины</div><div class="fp-b-disc-grid">${m.disciplines.map(dd=>`<span class="fp-b-disc pc-${dd.color}"><i data-lucide="${dd.icon}"></i>${esc(dd.name)}</span>`).join('')}</div></div>`:''}
</div>
</div>
<div class="modal-foot">
<button class="btn btn-soft pc-${m.color}" data-action="home-proj-fav" data-key="${favKey}" data-mid="${m.id}"><i data-lucide="star"></i>${on?'В избранном':'В избранное'}</button>
<button class="btn btn-primary" data-action="home-proj-go" data-mid="${m.id}"><i data-lucide="arrow-up-right"></i>Перейти</button>
</div>`,{type:'homeproj',mid:m.id});
}

/* ---------- Просрочка ---------- */
function overdueHtml(){
  const od=[];state.modules.forEach(m=>m.disciplines.forEach(d=>d.items.forEach(i=>{if(i.dueDate&&diffD(i.dueDate,today())<0&&!itemDone(i))od.push({i,d,m,days:-diffD(i.dueDate,today())})})));
  if(!od.length)return'';
  od.sort((a,b)=>b.days-a.days);
  return`<div class="overdue reveal${ui.overdueOpen?' open':''}"><div class="overdue-head"><span class="overdue-ic"><i data-lucide="alarm-clock"></i></span><b>Просроченные элементы — ${od.length}</b><button class="exp-btn" data-action="overdue-toggle"><i data-lucide="chevron-${ui.overdueOpen?'up':'down'}"></i>${ui.overdueOpen?'Свернуть':'Показать все'}</button></div>${ui.overdueOpen?`<div class="overdue-list">${od.map(x=>`<button class="overdue-row" data-action="journal-go" data-mid="${x.m.id}" data-did="${x.d.id}" data-iid="${x.i.id}"><span class="kind-chip ${x.i.type}">${x.i.type==='task'?'Задание':'Тема'}</span><span class="od-name">${esc(x.i.name)}</span><span class="od-sub hide-s">${esc(x.d.name)}</span><span class="od-days">${x.days} ${plural(x.days,['день','дня','дней'])}</span><i data-lucide="arrow-up-right"></i></button>`).join('')}</div>`:''}</div>`;
}

/* ---------- Главная страница ---------- */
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
<div id="side-cal">${miniCal(ui.months.side,{marks:activityDays(),counts:evCounts,prefix:'side'})}</div>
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
${up.length?`<div class="tracker">${up.slice(0,7).map(trackerRow).join('')}</div>${up.length>7?`<div class="hint" style="margin-top:8px;text-align:center">и ещё ${up.length-7}…</div>`:''}`:`<div class="hint">Пока пусто. Назначайте даты темам и заданиям — они появятся здесь.</div>`}
</div>
</aside>
</div></div>`;
}
function renderSideCal(){
  const el=$('#side-cal');if(!el)return;
  const evCounts=new Map();state.events.forEach(e=>evCounts.set(e.date,(evCounts.get(e.date)||0)+1));
  el.innerHTML=miniCal(ui.months.side,{marks:activityDays(),counts:evCounts,prefix:'side'});icons();
}

/* ---------- Просмотр модуля ---------- */
function itemViewPanel(m,d,i){
  const g=i.type==='task'?calcGrade(i.criteria,i.scores):null;
  return`<div class="item-view" id="iv-${i.id}">
${i.description?`<p class="iv-desc">${esc(i.description)}</p>`:'<p class="iv-desc" style="opacity:.6">Описание не добавлено.</p>'}
${i.type==='task'?(i.criteria.length?`<div class="iv-label">Критерии оценивания</div><div class="crit-preview">${i.criteria.map(c=>`<span class="chip">${esc(c.text)||'Критерий'}${g?` · <b>${i.scores[c.id]}/5</b>`:''}</span>`).join('')}</div>`:'<div class="hint" style="margin-top:8px">Критерии оценивания ещё не заданы.</div>'):''}
${i.links.length?`<div class="iv-label">Материалы</div><div class="links-row">${i.links.map(l=>linkChip(l)).join('')}</div>`:''}
</div>`;
}
function itemRow(m,d,i){
  const ids=`data-mid="${m.id}" data-did="${d.id}" data-iid="${i.id}"`;
  const g=i.type==='task'?calcGrade(i.criteria,i.scores):null;
  const open=ui.viewExpanded.has(i.id);
  const exp=`<button class="exp-btn${open?' on':''}" data-action="expand-view" ${ids} aria-expanded="${open}" aria-controls="iv-${i.id}"><i data-lucide="chevron-${open?'up':'down'}"></i>${open?'Свернуть':'Раскрыть'}</button>`;
  const fav=favBtn('i:'+m.id+':'+d.id+':'+i.id,'fav-mini');
  if(i.type==='topic'){
    return`<div class="item-unit${open?' open':''}">
<div class="item-row topic${i.read?' read':''}">
<span class="it-col"><span class="it-ic"><i data-lucide="book-open"></i></span>${fav}</span>
<span class="it-main"><span class="it-name">${esc(i.name)}</span>
<span class="it-meta">${exp}${dueChip('item',ids,i.dueDate,i.read)}${timeChip(ids,i.dueDate,i.dueTime,i.dueTimeEnd)}</span></span>
<button class="read-btn${i.read?' on':''}" data-action="toggle-read" ${ids} title="${i.read?'Прочитано — снять отметку':'Отметить прочитанной'}" aria-label="Отметить прочитанной"><i data-lucide="${i.read?'circle-check':'circle'}"></i></button>
</div>${open?itemViewPanel(m,d,i):''}</div>`;
  }
  return`<div class="item-unit${open?' open':''}">
<div class="item-row task">
<span class="it-col"><span class="it-ic"><i data-lucide="clipboard-list"></i></span>${fav}</span>
<span class="it-main"><span class="it-name">${esc(i.name)}</span>
<span class="it-meta">${exp}${g?gradeChipBtn(g,'item',ids):`<button class="btn btn-soft sm" data-action="open-grade" data-kind="item" ${ids} style="height:26px;font-size:11.5px;padding:0 10px">Оценить</button>`}${dueChip('item',ids,i.dueDate,!!g)}${timeChip(ids,i.dueDate,i.dueTime,i.dueTimeEnd)}</span></span>
</div>${open?itemViewPanel(m,d,i):''}</div>`;
}
function projectBlock(m){
  const p=m.project;if(!p.enabled)return'';
  const g=calcGrade(p.criteria,p.scores),ids=`data-mid="${m.id}"`;
  return`<section class="project-block pc-${m.color} reveal" id="project">
<div class="project-head">
<span class="p-ic"><i data-lucide="flag"></i></span>
<div style="flex:1;min-width:200px"><div class="panel-title" style="margin-bottom:4px">Финальный проект</div><h2>${esc(p.name)}</h2></div>
${favBtn('p:'+m.id,'fav-28')}
${dueChip('proj',ids,p.dueDate,!!g)}
${g?`<span class="chip" style="background:var(--success-bg);color:var(--success);border-color:transparent"><i data-lucide="check-check"></i>Завершён${p.completedAt?' · '+dayLabel(p.completedAt):''}</span>`:''}
</div>
<div class="project-body">
<div>
${p.description?`<p class="p-desc">${esc(p.description)}</p>`:''}
${p.requirements.length?`<div class="panel-title">Требования</div><ul class="p-list">${p.requirements.map((r,i)=>`<li><span class="num">${i+1}</span><span>${esc(r.text)||'—'}</span></li>`).join('')}</ul>`:''}
${p.refs.length?`<div class="panel-title">Референсы</div><div class="links-row">${p.refs.map(l=>linkChip(l)).join('')}</div>`:''}
</div>
<div class="p-side">
${p.criteria.length?`<div><div class="panel-title">Критерии</div><ul class="p-list">${p.criteria.map((c,i)=>`<li><span class="num">${i+1}</span><span>${esc(c.text)||'—'}</span>${g?`<span class="score">${p.scores[c.id]}/5</span>`:''}</li>`).join('')}</ul></div>`:`<div class="hint">Критерии не заданы — добавьте их в редакторе модуля.</div>`}
${g?`<div class="grade-display">${letterChip(g.g)}<b>${g.g.toFixed(1)}</b><span>${g.pct}% от максимума</span></div>
<button class="btn btn-soft" data-action="open-grade" data-kind="proj" ${ids}><i data-lucide="pencil"></i>Изменить оценку</button>`
:`<button class="btn btn-primary" data-action="open-grade" data-kind="proj" ${ids} style="height:46px"><i data-lucide="check-check"></i>Завершить</button>`}
</div>
</div>
</section>`;
}
function modulePage(m){
  const inf=moduleInfo(m),pct=Math.round(inf.progress*100);
  const progressLabel=inf.topics.length?`${inf.tDone} из ${inf.topics.length} тем прочитано`:`${inf.grades.length} из ${inf.tasks.length} заданий оценено`;
  const plate=inf.done&&inf.mg
    ?`<div class="mod-progress"><div class="mod-done-badge">${letterChip(inf.mg)}<div><b style="font-size:22px">${inf.mg.toFixed(1)}</b><div class="hint">итог модуля</div></div></div></div>`
    :inf.done
    ?`<div class="mod-progress"><div class="mp-top"><b>100%</b><span>пройдено</span></div><span class="hint" style="color:var(--success)"><i data-lucide="check-check" style="width:12px;height:12px"></i> Модуль завершён</span></div>`
    :`<div class="mod-progress"><div class="mp-top"><b>${pct}%</b><span>прогресс</span></div><div class="bar" style="--p:${inf.progress}"><i></i></div><span class="hint">${progressLabel}</span></div>`;
  return`<div class="page">
<a class="back-link" href="#/"><i data-lucide="arrow-left"></i>Главная</a>
<div class="mod-hero pc-${m.color} reveal">
<div class="mod-hero-row">
<span class="big-ic"><i data-lucide="${m.icon}"></i></span>
<div style="flex:1;min-width:220px">
<h1>${esc(m.name)}</h1>
${m.description?`<p class="desc">${esc(m.description)}</p>`:''}
${(m.tags.length||m.compTags.length)?`<div class="mod-tags">${modTagsHtml(m)}</div>`:''}
</div>
<div class="hero-side"><div class="mod-bento">
<div class="hs-btns">${favBtn('m:'+m.id,'hs-btn')}<a class="icon-btn hs-btn" href="#/editor/module/${m.id}" title="Настроить модуль" aria-label="Настроить модуль"><i data-lucide="settings-2"></i></a></div>
${plate}
</div></div>
</div>
</div>
${m.disciplines.length?`<div class="disc-cols">${m.disciplines.map((d,ci)=>{
  const done=d.items.filter(itemDone).length;
  return`<div class="disc-col pc-${d.color} reveal" style="--d:${ci*80}ms">
<a class="disc-col-head" href="#/module/${m.id}/discipline/${d.id}"><span class="d-ic"><i data-lucide="${d.icon}"></i></span><b>${esc(d.name)}</b><span class="mono" style="font-size:11px;color:var(--pc-text)">${done}/${d.items.length}</span><span class="chev"><i data-lucide="chevron-right"></i></span></a>
<div class="bar" style="--p:${d.items.length?done/d.items.length:0}"><i></i></div>
<div class="disc-items">${d.items.length?discEntries(d).map(e=>{
  if(e.kind==='item')return itemRow(m,d,e.i);
  const open=ui.secOpen.has(e.s.id),sd=e.items.filter(itemDone).length;
  return`<div class="sec-scope${open?' open':''}"><button class="sec-mini" data-action="sec-toggle" data-id="${e.s.id}"><i data-lucide="folder${open?'-open':''}"></i><b>${esc(e.s.name)}</b><span class="mono hint">${sd}/${e.items.length}</span><i data-lucide="chevron-${open?'up':'down'}"></i></button>${open?`<div class="sec-scope-body">${e.items.map(i=>itemRow(m,d,i)).join('')}</div>`:''}</div>`;
}).join(''):'<div class="hint" style="padding:14px;text-align:center">Пока пусто</div>'}</div>
</div>`}).join('')}</div>`
:`<div class="empty"><i data-lucide="layers"></i><p>В модуле пока нет дисциплин.</p><a class="btn btn-primary" href="#/editor/module/${m.id}"><i data-lucide="plus"></i>Добавить дисциплину</a></div>`}
${projectBlock(m)}
</div>`;
}

/* ---------- Просмотр дисциплины ---------- */
function itemDvCard(m,d,i,idx){
  const ids=`data-mid="${m.id}" data-did="${d.id}" data-iid="${i.id}"`,g=i.type==='task'?calcGrade(i.criteria,i.scores):null;
  const when=`<div class="dv-when">${dueChip('item',ids,i.dueDate,i.type==='topic'?i.read:!!g)}${timeChip(ids,i.dueDate,i.dueTime,i.dueTimeEnd)}</div>`;
  const ctrl=i.type==='topic'
    ?`<button class="read-toggle dv-ctrl${i.read?' on':''}" data-action="toggle-read" ${ids}><i data-lucide="${i.read?'check-check':'circle'}"></i>Прочитано</button>`
    :(g?gradeChipBtn(g,'item',ids):`<button class="btn btn-primary dv-ctrl" data-action="open-grade" data-kind="item" ${ids}>Оценить</button>`);
  const links=i.links.length?`<div class="links-row">${i.links.map(l=>linkChip(l)).join('')}</div>`:'';
  if(i.type==='topic')return`<article class="dv-card topic reveal" id="item-${i.id}" style="--d:${idx*60}ms"><div class="dv-layout"><div class="dv-main"><div class="dv-head"><span class="it-ic"><i data-lucide="book-open"></i></span><div style="flex:1;min-width:0"><h3>${esc(i.name)}</h3></div>${favBtn('i:'+m.id+':'+d.id+':'+i.id)}</div>${i.description?`<p class="dv-desc">${esc(i.description)}</p>`:''}${links}</div><div class="dv-side">${ctrl}${when}</div></div></article>`;
  return`<article class="dv-card task reveal" id="item-${i.id}" style="--d:${idx*60}ms"><div class="dv-layout"><div class="dv-main"><div class="dv-head"><span class="it-ic"><i data-lucide="clipboard-list"></i></span><div style="flex:1;min-width:0"><h3>${esc(i.name)}</h3></div>${favBtn('i:'+m.id+':'+d.id+':'+i.id)}</div>${i.description?`<p class="dv-desc">${esc(i.description)}</p>`:''}${i.criteria.length?`<div class="crit-preview">${i.criteria.map(c=>`<span class="chip">${esc(c.text)||'Критерий'}${g?` · <b>${i.scores[c.id]}/5</b>`:''}</span>`).join('')}</div>`:'<div class="hint" style="margin-top:10px">Критерии оценивания ещё не заданы.</div>'}${links}</div><div class="dv-side">${ctrl}${when}</div></div></article>`;
}
function secViewHtml(m,d,e,idx){
  const open=ui.secOpen.has(e.s.id),done=e.items.filter(itemDone).length;
  return`<section class="sec-view${open?' open':''}" id="sec-${e.s.id}"><button class="sec-view-head" data-action="sec-toggle" data-id="${e.s.id}" aria-expanded="${open}"><span class="sec-ic"><i data-lucide="folder${open?'-open':''}"></i></span><b>${esc(e.s.name)}</b><span class="mono hint">${done}/${e.items.length}</span><i data-lucide="chevron-${open?'up':'down'}"></i></button>${open?`<div class="sec-view-body">${e.items.map((i,j)=>itemDvCard(m,d,i,idx+j)).join('')}</div>`:''}</section>`;
}
function discPage(m,d){
  const done=d.items.filter(itemDone).length;
  return`<div class="page">
<a class="back-link" href="#/module/${m.id}"><i data-lucide="arrow-left"></i>${esc(m.name)}</a>
<div class="mod-hero pc-${d.color} reveal" style="padding:22px">
<div class="mod-hero-row">
<span class="big-ic" style="width:54px;height:54px"><i data-lucide="${d.icon}"></i></span>
<div style="flex:1;min-width:200px"><h1 style="font-size:22px">${esc(d.name)}</h1>
<p class="desc" style="font-size:13px">${d.items.filter(i=>i.type==='topic').length} тем · ${d.items.filter(i=>i.type==='task').length} заданий · выполнено ${done}/${d.items.length}</p></div>
${favBtn('d:'+m.id+':'+d.id)}
</div>
</div>
<div class="disc-view-items pc-${d.color}">
${d.items.length?discEntries(d).map((e,idx)=>e.kind==='item'?itemDvCard(m,d,e.i,idx):secViewHtml(m,d,e,idx)).join(''):`<div class="empty"><i data-lucide="inbox"></i><p>В дисциплине пока нет тем и заданий.</p></div>`}
</div></div>`;
}

/* ---------- Оценочная модалка ---------- */
function openGradeModal(kind,mid,did,iid){
  const m=findM(mid);if(!m)return;
  let entity,title,editorHref;
  if(kind==='proj'){entity=m.project;title=m.project.name;editorHref=`#/editor/module/${mid}`}
  else{const d=findD(m,did),i=findI(d,iid);if(!i)return;entity=i;title=i.name;editorHref=`#/editor/discipline/${mid}/${did}`}
  const returnTo=(modalCtx&&modalCtx.type==='entry')?{ref:modalCtx.ref}:null;
  const ctx={type:'grade',kind,mid,did,iid,returnTo,scores:{...(entity.scores||{})},criteria:entity.criteria};
  const has=entity.criteria.length>0;
  openModal(`<div class="modal-head"><h3>${kind==='proj'?'Завершение проекта':'Оценка задания'}<div style="font-family:var(--font-body);font-weight:600;font-size:13px;color:var(--muted);margin-top:4px">${esc(title)}</div></h3><button class="icon-btn plain sm" data-action="modal-close" aria-label="Закрыть"><i data-lucide="x"></i></button></div>
<div class="modal-body">
${has?entity.criteria.map(c=>`<div class="grade-row" data-cid="${c.id}"><span class="g-name">${esc(c.text)||'Критерий'}</span><span class="seg-group">${[1,2,3,4,5].map(v=>`<button class="seg${ctx.scores[c.id]===v?' sel':''}" data-action="grade-set" data-cid="${c.id}" data-val="${v}">${v}</button>`).join('')}</span></div>`).join('')
:`<div class="empty" style="padding:22px"><i data-lucide="info"></i><p>У ${kind==='proj'?'проекта':'задания'} пока нет критериев оценивания.<br>Добавьте их в редакторе — после этого можно будет выставить оценку.</p><a class="btn btn-soft sm" href="${editorHref}" data-action="modal-close"><i data-lucide="settings-2"></i>Открыть редактор</a></div>`}
${has?`<div class="grade-preview"><b id="gp-num">—</b><span id="gp-letter"></span><span class="gp-mid"><div class="bar" id="gp-bar" style="--p:0"><i></i></div><small id="gp-pct">выставьте балл по каждому критерию · 1 + (% / 100 × 4)</small></span></div>`:''}
</div>
<div class="modal-foot">
${has&&Object.keys(ctx.scores).length?'<button class="btn btn-ghost left" data-action="grade-clear"><i data-lucide="undo-2"></i>Сбросить</button>':''}
<button class="btn btn-ghost" data-action="modal-close">Отмена</button>
<button class="btn btn-primary" id="gp-save" data-action="grade-save" disabled><i data-lucide="check-check"></i>${kind==='proj'?'Завершить проект':'Сохранить оценку'}</button>
</div>`,ctx);
  if(has)updateGradePreview();
}
function updateGradePreview(){
  if(!modalCtx||modalCtx.type!=='grade')return;
  const g=calcGrade(modalCtx.criteria,modalCtx.scores);
  const num=$('#gp-num'),letEl=$('#gp-letter'),bar=$('#gp-bar'),pct=$('#gp-pct'),saveBtn=$('#gp-save');
  if(!num)return;
  num.textContent=g?g.g.toFixed(1):'—';
  letEl.innerHTML=g?letterChip(g.g):'';
  bar.style.setProperty('--p',g?g.pct/100:0);
  pct.textContent=g?`${g.pct}% от максимума · ${g.letter}`:'выставьте балл по каждому критерию · 1 + (% / 100 × 4)';
  saveBtn.disabled=!g;
  document.querySelectorAll('.grade-row').forEach(row=>{
    const cid=row.dataset.cid;
    row.querySelectorAll('.seg').forEach(s=>s.classList.toggle('sel',modalCtx.scores[cid]===+s.dataset.val));
  });
}
function saveGrade(){
  const c=modalCtx;if(!c||c.type!=='grade')return;
  const g=calcGrade(c.criteria,c.scores);if(!g)return;
  const m=findM(c.mid);if(!m)return;
  const wasDone=moduleInfo(m).done;
  let entity;
  if(c.kind==='proj'){entity=m.project;entity.scores={...c.scores};if(!entity.completedAt)entity.completedAt=today()}
  else{entity=findI(findD(m,c.did),c.iid);if(!entity)return;entity.scores={...c.scores};entity.gradedAt=today()}
  save();closeModal();render();checkAchievements();
  if(c.returnTo)openEntryModal(c.returnTo.ref);
  const inf=moduleInfo(m);
  if(c.kind==='proj'){confetti();toast(`Проект завершён · ${g.g.toFixed(1)} ${g.letter}`,{type:'success'})}
  else toast(`Оценка сохранена · ${g.g.toFixed(1)} ${g.letter}`,{type:'success'});
  if(!wasDone&&inf.done){confetti(innerWidth*.7,innerHeight*.25);toast(`Модуль «${m.name}» завершён!${inf.mg?' Итог: '+inf.mg.toFixed(1):''}`,{type:'success',duration:6000})}
}

/* ---------- Действия прохождения ---------- */
act('side-prev',()=>{const mo=ui.months.side;mo.m--;if(mo.m<0){mo.m=11;mo.y--}renderSideCal()});
act('side-next',()=>{const mo=ui.months.side;mo.m++;if(mo.m>11){mo.m=0;mo.y++}renderSideCal()});
act('side-pick',(btn,ds)=>{ui.weekAnchor=weekStart(ds.date);ui.calDay=ds.date;if(route().name==='calendar')render();else location.hash='#/calendar'});
act('goto-event',(btn,ds)=>{ui.weekAnchor=weekStart(ds.date);ui.calDay=ds.date;if(route().name==='calendar')render();else location.hash='#/calendar'});
act('toggle-read',(btn,ds)=>{
  const m=findM(ds.mid),d=findD(m,ds.did),i=findI(d,ds.iid);if(!i)return;
  const was=i.read;i.read=!i.read;
  if(!was&&i.read&&i.type==='topic'&&i.repeatDays>0){
    const exists=i.repeatEventId&&state.events.some(e=>e.id===i.repeatEventId);
    if(!exists){
      const ev={id:uid(),title:'Повтор: '+i.name,description:i.description,date:addD(today(),i.repeatDays),allDay:!i.dueTime,start:i.dueTime||null,end:i.dueTime?(i.dueTimeEnd||min2hm(Math.min(hm2min(i.dueTime)+60,T_END_MAX))):null,color:d.color,links:i.links.map(l=>({id:uid(),url:l.url,label:l.label})),sourceItemId:i.id};
      state.events.push(ev);i.repeatEventId=ev.id;
      toast('Повтор запланирован: '+dayLabel(ev.date),{type:'success'});
    }
  }
  save();checkAchievements();render();refreshEntryModal();
});
act('expand-view',(btn,ds)=>{const id=ds.iid;ui.viewExpanded.has(id)?ui.viewExpanded.delete(id):ui.viewExpanded.add(id);render()});
act('sec-toggle',(btn,ds)=>{ui.secOpen.has(ds.id)?ui.secOpen.delete(ds.id):ui.secOpen.add(ds.id);render()});
act('journal-go',(btn,ds)=>{ui.scrollSel='#item-'+ds.iid;goHash(`#/module/${ds.mid}/discipline/${ds.did}`)});
act('overdue-toggle',()=>{ui.overdueOpen=!ui.overdueOpen;render()});
act('home-active-toggle',()=>{ui.homeActiveOpen=!ui.homeActiveOpen;render()});
act('home-done-toggle',()=>{ui.homeDoneOpen=!ui.homeDoneOpen;render()});
act('home-proj-info',()=>homeProjInfoModal());
act('home-proj-fav',(btn,ds)=>{
  const k=ds.key,ix=state.favorites.findIndex(f=>f.key===k);
  if(ix>=0){state.favorites.splice(ix,1);toast('Убрано из избранного',{type:'info'})}
  else{state.favorites.unshift({key:k,addedAt:Date.now()});toast('Добавлено в избранное',{type:'success'})}
  save();closeModal();render();
});
act('home-proj-go',(btn,ds)=>{closeModal();const m=findM(ds.mid);if(m)goHash('#/module/'+m.id)});
act('open-grade',(btn,ds)=>openGradeModal(ds.kind,ds.mid,ds.did,ds.iid));
act('grade-set',(btn,ds)=>{if(modalCtx&&modalCtx.type==='grade'){modalCtx.scores[ds.cid]=+ds.val;updateGradePreview()}});
act('grade-save',()=>saveGrade());
act('grade-clear',()=>{
  const c=modalCtx;if(!c||c.type!=='grade')return;
  const mm=findM(c.mid);if(!mm)return;
  if(c.kind==='proj'){mm.project.scores={};mm.project.completedAt=null}
  else{const it=findI(findD(mm,c.did),c.iid);if(it){it.scores={};it.gradedAt=null}}
  save();closeModal();render();if(c.returnTo)openEntryModal(c.returnTo.ref);toast('Оценка сброшена',{type:'info'});
});