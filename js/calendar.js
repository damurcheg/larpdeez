'use strict';
/* ---------- Общая сущность календаря ---------- */
function calEntityGet(ds){
  if(ds.eid){const ev=state.events.find(x=>x.id===ds.eid);return ev?{type:'event',ev}:null}
  const m=findM(ds.mid),d=findD(m,ds.did),i=findI(d,ds.iid);
  return m&&d&&i?{type:'item',m,d,i}:null;
}
function calTimeOf(ent){
  if(ent.type==='event')return ent.ev.allDay?{date:ent.ev.date,start:null,end:null}:{date:ent.ev.date,start:ent.ev.start,end:ent.ev.end};
  const i=ent.i;
  return{date:i.dueDate,start:i.dueTime,end:i.dueTimeEnd||(i.dueTime?min2hm(Math.min(hm2min(i.dueTime)+ITEM_CAL_DURATION,T_END_MAX)):null)};
}
function calTimeSet(ent,date,start,end){
  if(ent.type==='event'){
    ent.ev.date=date;
    if(start){ent.ev.allDay=false;ent.ev.start=start;ent.ev.end=end}
    else{ent.ev.allDay=true;ent.ev.start=null;ent.ev.end=null}
    return;
  }
  const i=ent.i;i.dueDate=date;
  if(start){i.dueTime=start;i.dueTimeEnd=end}else{i.dueTime=null;i.dueTimeEnd=null}
}

/* ---------- Наборы элементов ---------- */
function alldayItems(){
  const out=[];
  state.events.forEach(e=>{if(e.allDay)out.push({id:'ev-'+e.id,eid:e.id,itemType:'event',title:e.title,date:e.date,color:e.color,done:false})});
  state.modules.forEach(m=>m.disciplines.forEach(d=>d.items.forEach(i=>{
    if(!i.dueDate||i.dueTime)return;
    out.push({id:i.id,mid:m.id,did:d.id,itemType:i.type,title:i.name,date:i.dueDate,color:d.color,done:itemDone(i)});
  })));
  return out;
}
function timedItems(){
  const out=[];
  state.modules.forEach(m=>m.disciplines.forEach(d=>d.items.forEach(i=>{
    if(!i.dueDate||!i.dueTime)return;
    const start=i.dueTime,end=i.dueTimeEnd||min2hm(Math.min(hm2min(start)+ITEM_CAL_DURATION,T_END_MAX));
    out.push({id:`item-${i.id}`,itemId:i.id,mid:m.id,did:d.id,kind:'item',itemType:i.type,title:i.name,date:i.dueDate,start,end,color:d.color,done:itemDone(i)});
  })));
  return out;
}
function projectDues(){
  const out=[];
  state.modules.forEach(m=>{const p=m.project;if(p.enabled&&p.dueDate&&!calcGrade(p.criteria,p.scores))out.push({id:m.id,title:p.name,date:p.dueDate,color:m.color})});
  return out;
}
function inDayRange(ev){const s=hm2min(ev.start),e=ev.end==='24:00'?1440:hm2min(ev.end);return e>DAY_START&&s<DAY_END}
function adChipHtml(x){
  if(x.itemType==='event')return`<button class="cal-ad-item pc-${x.color}" data-action="open-event" data-id="${x.eid}" data-eid="${x.eid}" data-caldrag="event" title="${esc(x.title)}"><i data-lucide="calendar"></i><span>${esc(x.title)}</span></button>`;
  return`<button class="cal-ad-item pc-${x.color}${x.done?' is-done':''}" data-action="open-entry" data-mid="${x.mid}" data-did="${x.did}" data-iid="${x.id}" data-caldrag="item" title="${esc(x.title)}"><i data-lucide="${x.itemType==='task'?'clipboard-list':'book-open'}"></i><span>${esc(x.title)}</span></button>`;
}
function projChipHtml(p){return`<a class="cal-ad-item cal-ad-proj pc-${p.color}" href="#/module/${p.id}" title="${esc(p.title)}"><i data-lucide="flag"></i><span>${esc(p.title)}</span></a>`}

/* ---------- Раскладка и разметка сетки ---------- */
function isMobileCal(){return matchMedia('(max-width:760px)').matches}
function weekLabel(anchor){
  const a=fromISO(anchor),b=fromISO(addD(anchor,6));
  if(a.getFullYear()!==b.getFullYear())return`${a.getDate()} ${MON_S[a.getMonth()]} ${a.getFullYear()} – ${b.getDate()} ${MON_S[b.getMonth()]} ${b.getFullYear()}`;
  if(a.getMonth()!==b.getMonth())return`${a.getDate()} ${MON_S[a.getMonth()]} – ${b.getDate()} ${MON_S[b.getMonth()]} ${b.getFullYear()}`;
  return`${a.getDate()} – ${b.getDate()} ${MONTHS_R[a.getMonth()]} ${a.getFullYear()}`;
}
function layoutDay(evts){
  const sorted=[...evts].sort((a,b)=>a.start.localeCompare(b.start)||b.end.localeCompare(a.end));
  const clusters=[];let cur=null,curEnd='';
  for(const ev of sorted){
    const end=ev.end==='24:00'?'23:59':ev.end;
    if(!cur||ev.start>=curEnd){cur={items:[]};clusters.push(cur);curEnd=end}
    else if(end>curEnd)curEnd=end;
    cur.items.push(ev);
  }
  const pos=new Map();
  for(const cl of clusters){
    const cols=[];
    for(const ev of cl.items){
      const end=ev.end==='24:00'?'23:59':ev.end;
      let ci=cols.findIndex(e=>e<=ev.start);
      if(ci<0){ci=cols.length;cols.push(end)}else cols[ci]=end;
      pos.set(ev.id,{col:ci});
    }
    cl.items.forEach(ev=>pos.get(ev.id).n=cols.length);
  }
  return pos;
}
function calEventHtml(ev,pos){
  const p=pos.get(ev.id)||{col:0,n:1};
  const s=clamp(hm2min(ev.start),DAY_START,DAY_END),e=clamp(ev.end==='24:00'?1440:hm2min(ev.end),DAY_START,DAY_END);
  const top=(s-DAY_START)/60*HOUR_H,h=Math.max(24,(e-s)/60*HOUR_H-2);
  const isItem=ev.kind==='item';
  const act=isItem?`data-action="open-entry" data-mid="${ev.mid}" data-did="${ev.did}" data-iid="${ev.itemId}"`:`data-action="open-event" data-id="${ev.id}" data-eid="${ev.id}"`;
  const ic=isItem?(ev.itemType==='task'?'clipboard-list':'book-open'):null;
  return`<button class="cal-event pc-${ev.color}${isItem?' is-item':''}${ev.done?' is-done':''}" ${act} data-caldrag="${isItem?'item':'event'}" title="${esc(ev.title)} · ${ev.start}–${ev.end}" style="top:${top}px;height:${h}px;left:calc(${p.col/p.n*100}% + 2px);width:calc(${100/p.n}% - 4px)">
<span class="cal-rs top" data-rs="top"></span>
<b>${ic?`<i data-lucide="${ic}"></i>`:''}<span>${esc(ev.title)}</span></b>
<span class="ev-time">${ev.start}–${ev.end}${ev.done?' · выполнено':''}</span>
<span class="cal-rs bottom" data-rs="bottom"></span>
</button>`;
}
function calWeekStripHtml(){
  const anchor=ui.calDay||today(),ws=weekStart(anchor),t=today();
  let out='';
  for(let i=0;i<7;i++){
    const ds=addD(ws,i),d=fromISO(ds);
    out+=`<button class="cal-strip-day${ds===t?' today':''}${ds===anchor?' sel':''}" data-action="cal-day-pick" data-date="${ds}"><span class="wd">${WD[(d.getDay()+6)%7]}</span><span class="dn">${d.getDate()}</span></button>`;
  }
  return out;
}
function calMonthPopHtml(meta){
  const t=fromISO(today());
  return`<div class="cal-mp-year"><button class="icon-btn plain sm" data-action="cal-mp-year" data-dir="-1" aria-label="Предыдущий год"><i data-lucide="chevron-left"></i></button><b>${meta.year}</b><button class="icon-btn plain sm" data-action="cal-mp-year" data-dir="1" aria-label="Следующий год"><i data-lucide="chevron-right"></i></button></div>
<div class="cal-mp-grid">${MONTHS.map((m,i)=>`<button class="cal-mp-m${meta.year===meta.sy&&i===meta.month?' sel':''}${i===t.getMonth()&&meta.year===t.getFullYear()?' cur':''}" data-action="cal-mp-pick" data-m="${i}">${m[0].toUpperCase()+m.slice(1)}</button>`).join('')}</div>`;
}

/* ---------- Страница календаря ---------- */
function calendarPage(){
  const mob=isMobileCal();
  if(!ui.calDay)ui.calDay=today();
  if(!ui.weekAnchor)ui.weekAnchor=weekStart(today());
  const t=today();
  const days=mob?[ui.calDay]:Array.from({length:7},(_,i)=>addD(ui.weekAnchor,i));
  const ad=alldayItems(),pd=projectDues(),timed=timedItems();
  let gutter='<div class="cal-gutter">';
  for(let h=8;h<23;h++)gutter+=`<div class="cal-hour">${pad(h)}:00</div>`;
  gutter+='<div class="cal-hour end">23:00</div></div>';
  const heads=days.map(ds=>{const d=fromISO(ds);return`<div class="cal-dayhead${ds===t?' today':''}"><div class="wd">${WD[(d.getDay()+6)%7]}</div><div class="dn">${d.getDate()}</div></div>`}).join('');
  const adCells=days.map(ds=>`<div class="cal-allday" data-ad-date="${ds}">${[...ad.filter(x=>x.date===ds).map(adChipHtml),...pd.filter(x=>x.date===ds).map(projChipHtml)].join('')}</div>`).join('');
  const cols=days.map(ds=>{
    const evts=[...state.events.filter(e=>e.date===ds&&!e.allDay&&inDayRange(e)).map(e=>({...e,kind:'event'})),...timed.filter(x=>x.date===ds&&inDayRange(x))];
    const pos=layoutDay(evts);
    const blocks=evts.map(ev=>calEventHtml(ev,pos)).join('');
    const now=ds===t?`<div class="now-line" id="now-line"></div>`:'';
    return`<div class="cal-col${ds===t?' today':''}${mob?' single':''}" data-action="cal-empty" data-date="${ds}">${blocks}${now}</div>`;
  }).join('');
  if(mob){
    const md=fromISO(ui.calDay),mLabel=MONTHS[md.getMonth()][0].toUpperCase()+MONTHS[md.getMonth()].slice(1);
    const cw=weekStart(ui.calDay),cp=state.plan.find(p=>diffD(cw,p.from)>=0&&diffD(p.to,cw)>=0);
    const planRow=cp?`<div class="cal-m-plan pc-${planColor(cp)}"><i data-lucide="${PLAN_TYPES[cp.type].icon}"></i><b>Н${isoWeekNum(cw)}</b><span>${esc(planTitle(cp))}</span></div>`:'';
    return`<div class="page cal-mobile">
<div class="cal-m-head" id="cal-m-head">
<div class="cal-m-bar">
<button class="cal-month-btn" data-action="cal-month-open" aria-haspopup="true" title="Выбрать месяц и год"><span>${mLabel}</span><i data-lucide="chevron-down"></i></button>
<div class="cal-m-acts">
<button class="icon-btn cal-sq" data-action="ics-open" title="Экспорт в .ics" aria-label="Экспорт календаря"><i data-lucide="calendar-arrow-down"></i></button>
<button class="icon-btn cal-sq cal-sq-primary" data-action="new-event" title="Новое событие" aria-label="Добавить событие"><i data-lucide="calendar-plus"></i></button>
</div>
</div>
${planRow}
<div class="cal-m-week" id="cal-m-week">${calWeekStripHtml()}</div>
${(ad.some(x=>x.date===ui.calDay)||pd.some(x=>x.date===ui.calDay))?`<div class="cal-m-allday"><span class="cal-ad-cap">Весь день</span><div class="cal-allday cal-m-ad" data-ad-date="${ui.calDay}">${[...ad.filter(x=>x.date===ui.calDay).map(adChipHtml),...pd.filter(x=>x.date===ui.calDay).map(projChipHtml)].join('')}</div></div>`:''}
</div>
<div class="cal-m-body" id="cal-day-wrap"><div class="cal-grid single" id="cal-grid">${gutter}${cols}</div></div>
<p class="hint cal-m-hint">Свайп по сетке — другой день, по строке дней — другая неделя. Удерживайте объект, чтобы перенести; тяните за край — длительность. Удерживайте пустую сетку и тяните — новое событие.</p>
</div>`;
  }
  const label=weekLabel(ui.weekAnchor);
  const cw=weekStart(today()),cp=state.plan.find(p=>diffD(cw,p.from)>=0&&diffD(p.to,cw)>=0);
  const planChip=`<span class="chip cal-plan-chip" title="Текущая неделя учебного плана"><i data-lucide="calendar-range"></i>Н${isoWeekNum(cw)}${cp?' · '+esc(planTitle(cp)):''}</span>`;
  const toolbar=`<div class="cal-toolbar" id="cal-toolbar">
<div class="cal-nav">
<button class="btn btn-soft" data-action="cal-today">Сегодня</button>
<button class="icon-btn" data-action="cal-prev" aria-label="Назад"><i data-lucide="chevron-left"></i></button>
<button class="icon-btn" data-action="cal-next" aria-label="Вперёд"><i data-lucide="chevron-right"></i></button>
<h2>${label}</h2>
${planChip}
</div>
<div class="cal-actions">
<button class="btn btn-soft" data-action="ics-open"><i data-lucide="calendar-arrow-down"></i><span class="hide-s">Экспорт в Apple Calendar</span><span class="m-only">.ics</span></button>
<button class="btn btn-primary" data-action="new-event"><i data-lucide="calendar-plus"></i>Событие</button>
</div></div>`;
  return`<div class="page cal-desktop">${toolbar}
<div class="panel cal-wrap"><div class="cal-scroll"><div class="cal-grid" id="cal-grid">
<div class="cal-corner"></div>${heads}
<div class="cal-ad-label">Весь день</div>${adCells}
${gutter}${cols}
</div></div></div>
<p class="hint" style="margin-top:10px">Перетаскивайте объекты между днями и временем, тяните за верхний или нижний край для длительности. Выделите свободный участок сетки мышью, чтобы создать событие. Объекты без времени — в строке «Весь день».</p>
</div>`;
}
function positionNowLine(){
  const el=$('#now-line');if(!el)return;
  const n=new Date(),mins=n.getHours()*60+n.getMinutes();
  if(mins<DAY_START||mins>DAY_END){el.style.display='none';return}
  el.style.display='';el.style.top=((mins-DAY_START)/60*HOUR_H)+'px';
}
function afterCalendar(){
  positionNowLine();
  const grid=$('#cal-grid'),tb=$('#cal-toolbar');
  const measure=()=>{if(grid&&tb)grid.style.setProperty('--cal-tb-h',tb.offsetHeight+'px')};
  measure();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>measure());
  if(ui.calScrollMem==null){
    requestAnimationFrame(()=>{
      if(route().name!=='calendar')return;
      const g=$('#cal-grid');if(!g)return;
      const head=$('#cal-m-head')||$('#cal-toolbar');
      const headH=head?head.offsetHeight:0;
      const top=g.getBoundingClientRect().top+scrollY;
      const n=new Date(),mins=n.getHours()*60+n.getMinutes();
      const showNow=isMobileCal()?ui.calDay===today():ui.weekAnchor===weekStart(today());
      let y=Math.max(0,top-headH-10);
      if(showNow&&mins>DAY_START+90)y=Math.max(0,top+(mins-DAY_START)/60*HOUR_H-headH-90);
      scrollTo(0,y);ui.calScrollMem=scrollY;
    });
  }
  const onScroll=()=>{ui.calScrollMem=scrollY};
  addEventListener('scroll',onScroll,{passive:true});
  let fab=null;
  if(isMobileCal()){
    fab=document.createElement('button');
    fab.className='cal-today-fab';fab.dataset.action='cal-today';
    fab.setAttribute('aria-label','Перейти к сегодняшнему дню');
    fab.innerHTML='<i data-lucide="calendar-check"></i>Сегодня';
    document.body.appendChild(fab);icons();
  }
  const swipe=(el,step)=>{
    if(!el)return;
    let sx=0,sy=0,st=0;
    el.addEventListener('touchstart',e=>{if(calPtr&&calPtr.active)return;const t=e.touches[0];sx=t.clientX;sy=t.clientY;st=Date.now()},{passive:true});
    el.addEventListener('touchend',e=>{
      if(calPtr&&calPtr.active)return;
      if(Date.now()-calLastDragEnd<400)return;
      const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;
      if(Date.now()-st<600&&Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.6){ui.calDay=addD(ui.calDay||today(),dx<0?step:-step);ui.weekAnchor=weekStart(ui.calDay);render()}
    },{passive:true});
  };
  swipe($('#cal-day-wrap'),1);
  swipe($('#cal-m-week'),7);
  const tm=setInterval(positionNowLine,60000);
  const mq=matchMedia('(max-width:760px)');
  const onMq=()=>{if(route().name==='calendar')render()};
  if(mq.addEventListener)mq.addEventListener('change',onMq);else mq.addListener(onMq);
  const onR=()=>measure();addEventListener('resize',onR);
  pageCleanup=()=>{
    clearInterval(tm);
    if(mq.removeEventListener)mq.removeEventListener('change',onMq);else mq.removeListener(onMq);
    removeEventListener('resize',onR);
    removeEventListener('scroll',onScroll);
    if(fab)fab.remove();
    if(route().name!=='calendar')ui.calScrollMem=null;
  };
}

/* ---------- Единый попап объекта (тема / задание / событие) ---------- */
function openEntryModal(ref){
  const ent=calEntityGet(ref);if(!ent)return;
  const isEv=ent.type==='event';
  const color=isEv?ent.ev.color:ent.d.color;
  const title=isEv?ent.ev.title:ent.i.name;
  const desc=isEv?ent.ev.description:ent.i.description;
  const t=calTimeOf(ent);
  const ids=isEv?`data-eid="${ent.ev.id}"`:`data-mid="${ent.m.id}" data-did="${ent.d.id}" data-iid="${ent.i.id}"`;
  const kindLabel=isEv?'Событие':ent.i.type==='task'?'Задание':'Тема';
  const g=!isEv&&ent.i.type==='task'?calcGrade(ent.i.criteria,ent.i.scores):null;
  const done=isEv?false:itemDone(ent.i);
  const links=isEv?ent.ev.links:ent.i.links;
  const crit=!isEv&&ent.i.type==='task'?ent.i.criteria:[];
  const timeLbl=t.start?(t.start+'–'+t.end):'Весь день';
  let foot='';
  if(isEv){
    foot=`<button class="btn btn-danger left" data-action="evt-del" data-id="${ent.ev.id}"><i data-lucide="trash-2"></i>Удалить</button><button class="btn btn-primary" data-action="evt-edit" data-id="${ent.ev.id}"><i data-lucide="pencil"></i>Изменить</button>`;
  }else{
    const go=`<a class="btn btn-soft" href="#/module/${ent.m.id}/discipline/${ent.d.id}" data-action="fav-go" data-scroll="#item-${ent.i.id}"><i data-lucide="arrow-up-right"></i>Перейти</a>`;
    if(ent.i.type==='topic')foot=`<button class="read-toggle left${ent.i.read?' on':''}" data-action="toggle-read" ${ids}><i data-lucide="${ent.i.read?'check-check':'circle'}"></i>${ent.i.read?'Прочитано':'Отметить прочитанной'}</button>${go}`;
    else foot=`<button class="btn btn-primary left" data-action="open-grade" data-kind="item" ${ids}><i data-lucide="gauge"></i>${g?'Изменить оценку':'Оценить'}</button>${go}`;
  }
  openModal(`<div class="modal-head"><h3>${kindLabel}${isEv?'':`<div style="font-family:var(--font-body);font-weight:600;font-size:13px;color:var(--muted);margin-top:4px">${esc(ent.m.name+' · '+ent.d.name)}</div>`}</h3>${favBtn(isEv?'e:'+ent.ev.id:'i:'+ent.m.id+':'+ent.d.id+':'+ent.i.id)}<button class="icon-btn plain sm" data-action="modal-close" aria-label="Закрыть"><i data-lucide="x"></i></button></div>
<div class="modal-body pc-${color}">
<div class="evt-detail-head"><h4>${esc(title)}</h4>
<div class="evt-detail-meta"><i data-lucide="calendar"></i>${t.date?fmtLong(t.date):'без даты'}<i data-lucide="clock"></i>${timeLbl}${done?' · выполнено':''}</div></div>
<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;align-items:center">
${isEv
?`<button class="due-chip set" data-action="open-date" data-kind="event" ${ids}><i data-lucide="calendar"></i>${dayLabel(t.date)}</button>${t.start?`<button class="time-chip set" data-action="open-time" ${ids}><i data-lucide="clock"></i>${t.start}–${t.end}</button>`:`<button class="time-chip set" data-action="open-time" ${ids}><i data-lucide="sun"></i>Весь день</button>`}`
:`${dueChip('item',ids,t.date,done)}${timeChip(ids,t.date,t.start,t.end)}${g?gradeChipBtn(g,'item',ids):''}`}
</div>
<p style="font-size:14px;color:var(--ink2);white-space:pre-line">${esc(desc)||'<span style="opacity:.6">Без описания</span>'}</p>
${crit.length?`<div class="panel-title" style="margin-top:16px">Критерии оценивания</div><div class="crit-preview">${crit.map(c=>`<span class="chip">${esc(c.text)||'Критерий'}${g?` · <b>${ent.i.scores[c.id]}/5</b>`:''}</span>`).join('')}</div>`:''}
${links.length?`<div class="panel-title" style="margin-top:16px">Материалы</div><div class="links-row">${links.map(l=>linkChip(l)).join('')}</div>`:''}
</div>
<div class="modal-foot">${foot}</div>`,{type:'entry',ref});
}
function refreshEntryModal(){const c=modalCtx;if(c&&c.type==='entry')openEntryModal(c.ref)}

/* ---------- События: редактирование ---------- */
function openEventModal(id,prefill){
  const ev=id?state.events.find(e=>e.id===id):null;
  if(id&&!ev)return;
  const draft=ev?Object.assign({},ev,{links:(ev.links||[]).map(l=>Object.assign({},l))}):{title:'',description:'',date:(prefill&&prefill.date)||today(),start:(prefill&&prefill.start)||'10:00',end:(prefill&&prefill.end)||'11:00',color:'blue',allDay:!!(prefill&&prefill.allDay),links:[]};
  openModal(`<div class="modal-head"><h3>${ev?'Изменить событие':'Новое событие'}</h3><button class="icon-btn plain sm" data-action="modal-close" aria-label="Закрыть"><i data-lucide="x"></i></button></div>
<div class="modal-body"><div class="form-stack">
<div><label class="lbl">Название</label><input class="field" data-evt="title" value="${esc(draft.title)}" placeholder="Например: ревью с ментором" data-autofocus></div>
<div><label class="lbl">Описание</label><textarea class="field" rows="3" data-evt="description" placeholder="Детали, повестка…">${esc(draft.description)}</textarea></div>
<div><label class="lbl">Дата</label><button class="field" id="evt-date-btn" data-action="evt-date" style="display:flex;align-items:center;gap:9px;height:42px;text-align:left"><i data-lucide="calendar"></i><span class="lbl-txt">${fmtLong(draft.date)}</span><i data-lucide="chevron-down" style="margin-left:auto;width:15px"></i></button></div>
<label class="evt-toggle${draft.allDay?' on':''}"><input type="checkbox" data-evt-allday ${draft.allDay?'checked':''}><span class="evt-toggle-box"><i data-lucide="check"></i></span><span class="evt-toggle-text"><i data-lucide="sun"></i>Весь день (без времени)</span></label>
<div class="time-sel"><div><label class="lbl">Начало</label><input class="field time-input" data-evt="start" value="${esc(draft.start||'')}" placeholder="08:00" inputmode="numeric" maxlength="5" autocomplete="off" ${draft.allDay?'disabled':''}></div><div><label class="lbl">Конец</label><input class="field time-input" data-evt="end" value="${esc(draft.end||'')}" placeholder="23:00" inputmode="numeric" maxlength="5" autocomplete="off" ${draft.allDay?'disabled':''}></div></div>
<p class="hint">Начало 08:00–22:30 · конец 08:30–23:00</p>
<div><label class="lbl">Ссылки</label><div id="ev-links">${draftLinksHtml(draft.links,'data-evlink')}</div><button class="add-line" data-action="evlink-add" style="margin-top:8px"><i data-lucide="plus"></i>Добавить ссылку</button></div>
<div><label class="lbl">Цвет</label><div class="swatches" id="evt-swatches">${Object.keys(COLORS).map(c=>`<button class="swatch pc-${c}${c===draft.color?' sel':''}" data-action="evt-color" data-color="${c}" title="${COLORS[c]}"></button>`).join('')}</div></div>
<div class="err-line" id="evt-err"></div>
</div></div>
<div class="modal-foot">${ev?`<button class="btn btn-danger left" data-action="evt-del" data-id="${ev.id}"><i data-lucide="trash-2"></i></button>`:''}<button class="btn btn-ghost" data-action="modal-close">Отмена</button><button class="btn btn-primary" data-action="evt-save"><i data-lucide="check"></i>Сохранить</button></div>`,{type:'event',id:id||null,draft,returnTo:(modalCtx&&modalCtx.type==='entry')?{ref:modalCtx.ref}:null});
}
function saveEvent(){
  const c=modalCtx;if(!c||c.type!=='event')return;
  const d=c.draft;
  if(!d.title.trim())return evtError('Введите название события.');
  if(!validISO(d.date))return evtError('Выберите дату.');
  const old=c.id?state.events.find(e=>e.id===c.id):null;
  const links=(d.links||[]).filter(l=>l.url.trim());
  let ev;
  if(d.allDay){ev={id:c.id||uid(),title:d.title.trim(),description:d.description,date:d.date,start:null,end:null,allDay:true,color:d.color,links,sourceItemId:old?old.sourceItemId:null}}
  else{
    const st=parseHM(d.start),en=parseHM(d.end);
    if(!st||!en)return evtError('Введите время в формате ЧЧ:ММ, например 09:30.');
    if(!okStart(st))return evtError('Начало должно быть между 08:00 и 22:30.');
    if(!okEnd(en))return evtError('Конец должен быть между 08:30 и 23:00.');
    if(hm2min(en)<=hm2min(st))return evtError('Конец должен быть позже начала.');
    ev={id:c.id||uid(),title:d.title.trim(),description:d.description,date:d.date,start:st,end:en,allDay:false,color:d.color,links,sourceItemId:old?old.sourceItemId:null};
  }
  if(c.id){const i=state.events.findIndex(e=>e.id===c.id);if(i>=0)state.events[i]=ev}else state.events.push(ev);
  ui.weekAnchor=weekStart(ev.date);ui.calDay=ev.date;
  save();closeModal();render();
  if(c.returnTo)openEntryModal(c.returnTo.ref);
  toast(c.id?'Событие обновлено':'Событие создано',{type:'success'});
}
function evtError(msg){const e=$('#evt-err');if(e){e.textContent=msg;e.classList.add('show')}}

/* ---------- Экспорт .ics ---------- */
function icsEscape(s){return String(s||'').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n')}
/* Перенос строк по стандарту iCalendar: не более 75 октетов, с учётом кириллицы */
function icsFold(line){
  const enc=new TextEncoder(),out=[];let cur='',bytes=0;
  for(const ch of String(line)){
    const b=enc.encode(ch).length;
    if(bytes+b>74){out.push(cur);cur=' '+ch;bytes=1+b}
    else{cur+=ch;bytes+=b}
  }
  out.push(cur);return out.join('\r\n');
}
/* Локальное время переводим в UTC — календарь покажет его в поясе пользователя */
function icsUtc(date,time){
  const[y,m,d]=date.split('-').map(Number),[hh,mm]=time.split(':').map(Number);
  return new Date(y,m-1,d,hh,mm).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
}
function icsCandidates(){
  const c=modalCtx&&modalCtx.type==='ics'?modalCtx.draft:{useRange:false,from:today(),to:null};
  const from=c.useRange?c.from:today(),to=c.useRange?c.to:null;
  const inRange=ds=>diffD(ds,from)>=0&&(!to||diffD(ds,to)<=0);
  const out=[];
  state.events.filter(e=>inRange(e.date)).forEach(e=>out.push({id:'ev-'+e.id,kind:'event',title:e.title,description:e.description,date:e.date,start:e.allDay?null:e.start,end:e.allDay?null:e.end,allDay:e.allDay,color:e.color}));
  state.modules.forEach(m=>m.disciplines.forEach(d=>d.items.forEach(i=>{
    if(!i.dueDate||!i.dueTime||!inRange(i.dueDate))return;
    const end=i.dueTimeEnd||min2hm(Math.min(hm2min(i.dueTime)+ITEM_CAL_DURATION,T_END_MAX));
    const links=i.links.map(l=>`${l.label||hostOf(l.url)}: ${l.url}`).join('\n');
    out.push({id:'it-'+i.id,kind:i.type,title:i.name,description:`${i.type==='task'?'Задание':'Тема'} · ${m.name} / ${d.name}\n${i.description}${links?'\nСсылки:\n'+links:''}`,date:i.dueDate,start:i.dueTime,end,color:d.color,allDay:false});
  })));
  out.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:String(a.start||'').localeCompare(String(b.start||'')));
  return out;
}
function icsSelected(){const c=modalCtx.draft;return icsCandidates().filter(x=>!c.excluded.has(x.id))}
function icsListHtml(){
  const c=modalCtx.draft,list=icsCandidates();
  if(!list.length)return'<div class="hint" style="padding:14px;text-align:center">В выбранном диапазоне нет элементов с датой.</div>';
  return list.map(x=>{const on=!c.excluded.has(x.id);return`<label class="ics-row pc-${x.color}${on?' on':''}"><input class="ics-check-input" type="checkbox" data-ics-id="${x.id}" ${on?'checked':''}><span class="ics-check" aria-hidden="true"><i data-lucide="check"></i></span><span class="t"><b>${esc(x.title)}</b><span>${x.kind==='event'?'событие':x.kind==='task'?'задание':'тема'}</span></span><span class="when">${dayLabel(x.date)} · ${x.allDay?'весь день':x.start}</span></label>`}).join('');
}
function icsDateLabel(v){
  if(!validISO(v))return'—';
  const d=fromISO(v);
  return`${pad(d.getDate())}.${pad(d.getMonth()+1)}.${d.getFullYear()}`;
}
function icsDatesHtml(){
  const c=modalCtx.draft;
  return`<div><label class="lbl">С</label><button class="field ics-date-btn" data-action="ics-date" data-field="from" title="${validISO(c.from)?fmtLong(c.from):''}"><i data-lucide="calendar"></i><span>${icsDateLabel(c.from)}</span><i data-lucide="chevron-down" class="chev"></i></button></div>
${c.useRange?`<div><label class="lbl">По</label><button class="field ics-date-btn" data-action="ics-date" data-field="to" title="${validISO(c.to)?fmtLong(c.to):'Без ограничения'}"><i data-lucide="calendar"></i><span>${icsDateLabel(c.to)}</span><i data-lucide="chevron-down" class="chev"></i></button></div><button class="btn btn-ghost sm" data-action="ics-clear-to" style="height:40px">Сбросить «по»</button>`:''}`;
}
function refreshIcs(){
  const d=$('#ics-dates'),l=$('#ics-list'),cnt=$('#ics-count');
  if(d)d.innerHTML=icsDatesHtml();
  if(l)l.innerHTML=icsListHtml();
  if(cnt)cnt.textContent=icsSelected().length;
  document.querySelectorAll('.ics-mode').forEach(b=>b.classList.toggle('sel',(b.dataset.mode==='range')===modalCtx.draft.useRange));
  icons();
}
function downloadIcs(){
  const sel=icsSelected();
  if(!sel.length){toast('Нет выбранных элементов для экспорта',{type:'error'});return}
  const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//larpdeez//study calendar//RU','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:larpdeez','X-WR-CALDESC:Учебные события, темы и задания из larpdeez'];
  sel.forEach(x=>{
    lines.push('BEGIN:VEVENT',`UID:${x.id}-${x.date.replace(/-/g,'')}@larpdeez.local`,`DTSTAMP:${stamp}`);
    if(x.allDay)lines.push(`DTSTART;VALUE=DATE:${x.date.replace(/-/g,'')}`,`DTEND;VALUE=DATE:${addD(x.date,1).replace(/-/g,'')}`);
    else lines.push(`DTSTART:${icsUtc(x.date,x.start)}`,`DTEND:${icsUtc(x.date,x.end)}`);
    lines.push(`SUMMARY:${icsEscape(x.title)}`,`DESCRIPTION:${icsEscape(x.description)}`,`CATEGORIES:${icsEscape(x.kind==='event'?'Событие':x.kind==='task'?'Задание':'Тема')}`,'STATUS:CONFIRMED','TRANSP:OPAQUE','END:VEVENT');
  });
  lines.push('END:VCALENDAR');
  const text=lines.map(icsFold).join('\r\n')+'\r\n';
  try{
    const blob=new Blob([text],{type:'text/calendar;charset=utf-8'});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`larpdeez-${today()}.ics`;
    document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
    closeModal();toast(`Экспортировано ${sel.length} ${plural(sel.length,['элемент','элемента','элементов'])} в .ics`,{type:'success'});
  }catch{toast('Не удалось создать файл .ics',{type:'error'})}
}
function openIcsModal(){
  const ctx={type:'ics',draft:{useRange:false,from:today(),to:null,excluded:new Set()}};
  openModal(`<div class="modal-head"><h3>Экспорт в Apple Calendar<div style="font-family:var(--font-body);font-weight:600;font-size:13px;color:var(--muted);margin-top:4px">Файл .ics совместим с Apple Calendar, Google Calendar и Outlook</div></h3><button class="icon-btn plain sm" data-action="modal-close" aria-label="Закрыть"><i data-lucide="x"></i></button></div>
<div class="modal-body"><div class="form-stack">
<div class="ics-modes">
<button class="ics-mode sel" data-action="ics-mode" data-mode="upcoming"><i data-lucide="calendar-days"></i>С сегодня и далее</button>
<button class="ics-mode" data-action="ics-mode" data-mode="range"><i data-lucide="between-vertical-start"></i>Диапазон дат</button>
</div>
<div class="ics-dates" id="ics-dates"></div>
<div><div class="ics-list-head"><span class="hint">Выбрано: <b id="ics-count">0</b></span><span class="ics-mini-actions"><button data-action="ics-all">Выбрать все</button><button data-action="ics-none">Снять все</button></span></div>
<div class="ics-list" id="ics-list"></div></div>
<p class="hint">Экспортируются название, описание, дата, время и длительность. Темы и задания попадают в файл, только если у них назначены дата и время.</p>
</div></div>
<div class="modal-foot"><button class="btn btn-ghost" data-action="modal-close">Отмена</button><button class="btn btn-primary" data-action="ics-download"><i data-lucide="download"></i>Скачать .ics</button></div>`,ctx,true);
  refreshIcs();
}

/* ---------- DnD / resize / выделение ---------- */
let calPtr=null,calSuppressClick=false,calLastDragEnd=0;
const CAL_SNAP=15;
const calSnap=m=>Math.round(m/CAL_SNAP)*CAL_SNAP;
function calSlotAt(x,y){
  for(const el of document.querySelectorAll('.cal-allday')){const r=el.getBoundingClientRect();if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return{date:el.dataset.adDate,allday:true}}
  for(const el of document.querySelectorAll('.cal-strip-day')){const r=el.getBoundingClientRect();if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return{date:el.dataset.date,strip:true}}
  for(const el of document.querySelectorAll('.cal-col')){const r=el.getBoundingClientRect();if(x>=r.left&&x<=r.right&&y>=r.top-4&&y<=r.bottom+4)return{date:el.dataset.date,min:clamp(calSnap(DAY_START+(y-r.top)/HOUR_H*60),DAY_START,DAY_END),col:el}}
  return null;
}
function calDurOf(ent){const t=calTimeOf(ent);if(!t.start)return ITEM_CAL_DURATION;const e=t.end==='24:00'?1440:hm2min(t.end);return clamp(e-hm2min(t.start),CAL_SNAP,DAY_END-DAY_START)}
function calBlockTouch(e){if(calPtr&&calPtr.active)e.preventDefault()}
function calCleanupPtr(){
  if(!calPtr)return;
  clearTimeout(calPtr.armTimer);
  if(calPtr.active)calLastDragEnd=Date.now();
  if(calPtr.ghost)calPtr.ghost.remove();
  if(calPtr.hint)calPtr.hint.remove();
  if(calPtr.selEl)calPtr.selEl.remove();
  if(calPtr.src)calPtr.src.classList.remove('cal-src-dim','cal-resizing');
  document.querySelectorAll('.drop-on').forEach(el=>el.classList.remove('drop-on'));
  document.body.classList.remove('cal-dragging');
  document.removeEventListener('touchmove',calBlockTouch);
  calPtr=null;
}
function calActivate(){
  if(!calPtr||calPtr.active)return;
  calPtr.active=true;
  document.body.classList.add('cal-dragging');
  if(calPtr.touch&&navigator.vibrate)try{navigator.vibrate(20)}catch{}
  document.addEventListener('touchmove',calBlockTouch,{passive:false});
  if(calPtr.mode==='move'){
    const r=calPtr.src.getBoundingClientRect();
    const g=calPtr.src.cloneNode(true);
    g.classList.add('cal-ghost');g.classList.remove('cal-event','cal-ad-item');
    g.style.width=Math.max(120,Math.min(r.width,220))+'px';
    document.body.appendChild(g);calPtr.ghost=g;
    calPtr.src.classList.add('cal-src-dim');
    const h=document.createElement('div');h.className='cal-drop-hint pc-'+calPtr.color;h.innerHTML='<span></span>';h.style.display='none';document.body.appendChild(h);calPtr.hint=h;
  }else if(calPtr.mode.startsWith('resize')){calPtr.src.classList.add('cal-resizing')}
  else if(calPtr.mode==='create'){const s=document.createElement('div');s.className='cal-select';s.innerHTML='<span></span>';calPtr.col.appendChild(s);calPtr.selEl=s}
}
function calAutoScroll(y){
  const head=isMobileCal()?$('#cal-m-head'):$('#cal-toolbar');
  const top=(head?head.getBoundingClientRect().bottom:0)+8;
  if(y<top+44)scrollBy(0,-12);else if(y>innerHeight-52)scrollBy(0,12);
}
document.addEventListener('pointerdown',e=>{
  if(route().name!=='calendar'||calPtr)return;
  if(e.button!==undefined&&e.button>0)return;
  const rs=e.target.closest('.cal-rs');
  const block=e.target.closest('[data-caldrag]');
  const col=e.target.closest('.cal-col');
  let mode=null;
  if(rs&&block&&block.classList.contains('cal-event'))mode=rs.dataset.rs==='top'?'resize-top':'resize-bottom';
  else if(block)mode='move';
  else if(col&&!e.target.closest('.cal-event,.cal-ad-item'))mode='create';
  if(!mode)return;
  const touch=e.pointerType==='touch';
  const ent=mode==='create'?null:calEntityGet(block.dataset);
  if(mode!=='create'&&!ent)return;
  calPtr={mode,touch,ent,src:block||null,col:col||(block?block.closest('.cal-col'):null),
    x0:e.clientX,y0:e.clientY,pointerId:e.pointerId,active:false,moved:false,
    dur:ent?calDurOf(ent):0,orig:ent?calTimeOf(ent):null,grabOff:0,
    color:ent?(ent.type==='event'?ent.ev.color:ent.d.color):'blue',
    anchorMin:null,cur:null,resCur:null,createCur:null};
  if(mode==='create'&&col){const r=col.getBoundingClientRect();calPtr.anchorMin=clamp(calSnap(DAY_START+(e.clientY-r.top)/HOUR_H*60),DAY_START,DAY_END-CAL_SNAP)}
  if(mode==='move'&&ent&&calPtr.orig.start&&block.classList.contains('cal-event')){
    const r=block.closest('.cal-col').getBoundingClientRect();
    calPtr.grabOff=clamp(DAY_START+(e.clientY-r.top)/HOUR_H*60-hm2min(calPtr.orig.start),0,calPtr.dur);
  }
  if(touch&&!mode.startsWith('resize'))calPtr.armTimer=setTimeout(()=>{if(calPtr&&!calPtr.moved)calActivate()},380);
},true);
document.addEventListener('pointermove',e=>{
  if(!calPtr||e.pointerId!==calPtr.pointerId)return;
  const p=calPtr,dx=e.clientX-p.x0,dy=e.clientY-p.y0;
  if(!p.active){
    const dist=Math.hypot(dx,dy);
    if(p.touch&&!p.mode.startsWith('resize')){if(dist>10){p.moved=true;calCleanupPtr()}return}
    if(dist>(p.touch?2:4))calActivate();else return;
  }
  e.preventDefault();
  calAutoScroll(e.clientY);
  if(p.mode==='move'){
    const g=p.ghost;
    g.style.left=(e.clientX-g.offsetWidth/2)+'px';
    g.style.top=(e.clientY-16)+'px';
    const slot=calSlotAt(e.clientX,e.clientY);
    p.cur=slot;
    document.querySelectorAll('.drop-on').forEach(el=>el.classList.remove('drop-on'));
    const h=p.hint;
    if(slot&&slot.col){
      if(h.parentNode!==slot.col)slot.col.appendChild(h);
      h.style.display='';
      const start=calSnap(clamp(slot.min-p.grabOff,DAY_START,DAY_END-p.dur));
      const end=Math.min(start+p.dur,DAY_END);
      h.style.top=((start-DAY_START)/60*HOUR_H)+'px';
      h.style.height=(p.dur/60*HOUR_H)+'px';
      h.querySelector('span').textContent=min2hm(start)+'–'+min2hm(end);
    }else{
      h.style.display='none';
      if(slot&&(slot.allday||slot.strip)){
        const el=slot.allday?document.querySelector(`.cal-allday[data-ad-date="${slot.date}"]`):document.querySelector(`.cal-strip-day[data-date="${slot.date}"]`);
        if(el)el.classList.add('drop-on');
      }
    }
  }else if(p.mode.startsWith('resize')){
    const col=p.src.closest('.cal-col');if(!col)return;
    const r=col.getBoundingClientRect();
    const min=clamp(calSnap(DAY_START+(e.clientY-r.top)/HOUR_H*60),DAY_START,DAY_END);
    const o=p.orig;let s=hm2min(o.start),en=Math.min(o.end==='24:00'?1440:hm2min(o.end),DAY_END);
    if(p.mode==='resize-top')s=clamp(min,DAY_START,en-CAL_SNAP);else en=clamp(min,s+CAL_SNAP,DAY_END);
    p.resCur={start:s,end:en};
    p.src.style.top=((s-DAY_START)/60*HOUR_H)+'px';
    p.src.style.height=Math.max(24,(en-s)/60*HOUR_H-2)+'px';
    const tl=p.src.querySelector('.ev-time');if(tl)tl.textContent=min2hm(s)+'–'+min2hm(en);
  }else if(p.mode==='create'){
    const r=p.col.getBoundingClientRect();
    const min=clamp(calSnap(DAY_START+(e.clientY-r.top)/HOUR_H*60),DAY_START,DAY_END);
    let a=Math.min(p.anchorMin,min),b=Math.max(p.anchorMin,min);
    if(b-a<CAL_SNAP)b=a+CAL_SNAP;
    b=Math.min(b,DAY_END);
    p.createCur={start:a,end:b};
    p.selEl.style.top=((a-DAY_START)/60*HOUR_H)+'px';
    p.selEl.style.height=((b-a)/60*HOUR_H)+'px';
    p.selEl.querySelector('span').textContent=min2hm(a)+'–'+min2hm(b);
  }
});
document.addEventListener('pointerup',e=>{
  if(!calPtr||e.pointerId!==calPtr.pointerId)return;
  const p=calPtr;
  if(!p.active){calCleanupPtr();return}
  calSuppressClick=true;setTimeout(()=>{calSuppressClick=false},400);
  if(p.mode==='move'){
    const slot=p.cur;
    if(slot){
      if(slot.allday){
        const date=slot.date;mutate(()=>calTimeSet(p.ent,date,null,null),'Перенесено в «Весь день»');
      }else if(slot.strip){
        const t=calTimeOf(p.ent),date=slot.date;
        mutate(()=>calTimeSet(p.ent,date,t.start,t.start?t.end:null),'Дата обновлена');
      }else{
        const start=calSnap(clamp(slot.min-p.grabOff,DAY_START,DAY_END-p.dur));
        const end=Math.min(start+p.dur,DAY_END),date=slot.date;
        mutate(()=>calTimeSet(p.ent,date,min2hm(start),min2hm(end)),`Перенесено: ${dayLabel(date)} · ${min2hm(start)}–${min2hm(end)}`);
      }
    }
  }else if(p.mode.startsWith('resize')){
    const c=p.resCur;
    if(c){const ent=p.ent,date=calTimeOf(ent).date;mutate(()=>calTimeSet(ent,date,min2hm(c.start),min2hm(c.end)),'Длительность обновлена')}
  }else if(p.mode==='create'){
    const c=p.createCur;
    if(c&&c.end-c.start>=CAL_SNAP)openEventModal(null,{date:p.col.dataset.date,start:min2hm(c.start),end:min2hm(c.end)});
  }
  calCleanupPtr();
});
document.addEventListener('pointercancel',()=>calCleanupPtr());
document.addEventListener('click',e=>{if(calSuppressClick){calSuppressClick=false;e.stopPropagation();e.preventDefault()}},true);

/* ---------- Действия календаря ---------- */
act('cal-prev',()=>{if(isMobileCal())ui.calDay=addD(ui.calDay||today(),-1);else ui.weekAnchor=addD(ui.weekAnchor||weekStart(today()),-7);render()});
act('cal-next',()=>{if(isMobileCal())ui.calDay=addD(ui.calDay||today(),1);else ui.weekAnchor=addD(ui.weekAnchor||weekStart(today()),7);render()});
act('cal-today',()=>{ui.calScrollMem=null;if(isMobileCal())ui.calDay=today();else ui.weekAnchor=weekStart(today());render()});
act('cal-day-pick',(btn,ds)=>{ui.calDay=ds.date;ui.weekAnchor=weekStart(ds.date);render()});
act('cal-month-open',(btn)=>{
  if(pop&&pop.anchor===btn){closePopover();return}
  const base=isMobileCal()?(ui.calDay||today()):(ui.weekAnchor||weekStart(today()));
  const d=fromISO(base);
  openPopover(btn,calMonthPopHtml({type:'calmonth',year:d.getFullYear(),month:d.getMonth(),sy:d.getFullYear()}),'cal-month-pop',{type:'calmonth',year:d.getFullYear(),month:d.getMonth(),sy:d.getFullYear()});
});
act('cal-mp-year',(btn,ds)=>{if(!pop||pop.meta.type!=='calmonth')return;pop.meta.year+=+ds.dir;refreshPopover(calMonthPopHtml(pop.meta))});
act('cal-mp-pick',(btn,ds)=>{
  if(!pop||pop.meta.type!=='calmonth')return;
  const y=pop.meta.year,mo=+ds.m,td=fromISO(today());
  const target=(y===td.getFullYear()&&mo===td.getMonth())?today():iso(new Date(y,mo,1));
  closePopover();ui.calDay=target;ui.weekAnchor=weekStart(target);ui.calScrollMem=null;render();
});
act('cal-empty',()=>{});
act('new-event',()=>{const n=new Date();const st=clamp(Math.ceil((n.getHours()*60+n.getMinutes())/30)*30,DAY_START,DAY_END-60);openEventModal(null,{date:today(),start:min2hm(st),end:min2hm(st+60)})});
act('open-event',(btn,ds)=>openEntryModal({eid:ds.id}));
act('open-entry',(btn,ds)=>openEntryModal({mid:ds.mid,did:ds.did,iid:ds.iid}));
act('evt-edit',(btn,ds)=>openEventModal(ds.id));
act('evt-color',(btn,ds)=>{if(modalCtx&&modalCtx.type==='event'){modalCtx.draft.color=ds.color;document.querySelectorAll('#evt-swatches .swatch').forEach(s=>s.classList.toggle('sel',s.dataset.color===ds.color))}});
act('evt-save',()=>saveEvent());
act('evt-del',(btn,ds)=>{
  const ev=state.events.find(x=>x.id===ds.id);if(!ev)return;
  closeModal();mutate(()=>{state.events=state.events.filter(x=>x.id!==ev.id)},'Событие удалено');
});
act('evt-date',(btn)=>{
  if(pop&&pop.anchor===btn){closePopover();return}
  const v=modalCtx.draft.date,mo=validISO(v)?{y:fromISO(v).getFullYear(),m:fromISO(v).getMonth()}:curMonth();
  openPopover(btn,datePopHtml({month:mo,value:v,type:'evtdate'}),'',{type:'evtdate',month:mo,value:v});
});
act('evlink-add',()=>{if(modalCtx&&modalCtx.type==='event'){modalCtx.draft.links.push({id:uid(),url:'',label:''});$('#ev-links').innerHTML=draftLinksHtml(modalCtx.draft.links,'data-evlink');icons()}});
act('evlink-del',(btn,ds)=>{if(modalCtx&&modalCtx.type==='event'){modalCtx.draft.links=modalCtx.draft.links.filter(x=>x.id!==ds.id);$('#ev-links').innerHTML=draftLinksHtml(modalCtx.draft.links,'data-evlink');icons()}});
act('ics-open',()=>openIcsModal());
act('ics-mode',(btn,ds)=>{if(modalCtx&&modalCtx.type==='ics'){modalCtx.draft.useRange=ds.mode==='range';if(!modalCtx.draft.useRange){modalCtx.draft.from=today();modalCtx.draft.to=null}refreshIcs()}});
act('ics-date',(btn,ds)=>{
  if(pop&&pop.anchor===btn){closePopover();return}
  const c=modalCtx.draft,field=ds.field,v=field==='from'?c.from:c.to;
  const mo=validISO(v)?{y:fromISO(v).getFullYear(),m:fromISO(v).getMonth()}:curMonth();
  openPopover(btn,datePopHtml({month:mo,value:v,type:'ics'}),'',{type:'ics',field,month:mo,value:v});
});
act('ics-clear-to',()=>{if(modalCtx&&modalCtx.type==='ics'){modalCtx.draft.to=null;refreshIcs()}});
act('ics-all',()=>{if(modalCtx&&modalCtx.type==='ics'){modalCtx.draft.excluded.clear();refreshIcs()}});
act('ics-none',()=>{if(modalCtx&&modalCtx.type==='ics'){icsCandidates().forEach(x=>modalCtx.draft.excluded.add(x.id));refreshIcs()}});
act('ics-download',()=>downloadIcs());