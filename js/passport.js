'use strict';
/* ---------- Журнал оценок ---------- */
function journalPage(){
  const rows=[];let maxCols=0;
  state.modules.forEach(m=>{
    const drows=m.disciplines.map(d=>{
      const tasks=discItemsOrdered(d).filter(i=>i.type==='task');
      maxCols=Math.max(maxCols,tasks.length);
      return{d,tasks};
    });
    rows.push({m,drows});
  });
  const cols=Array.from({length:maxCols},(_,i)=>i+1);
  const colgroup=`<colgroup><col class="col-name">${cols.map(()=>'<col class="col-cell">').join('')}<col class="col-fill"></colgroup>`;
  const fillHead='<th class="jr-fill" aria-hidden="true"></th>';
  const fillCell='<td class="jr-fill" aria-hidden="true"></td>';
  return`<div class="page"><a class="back-link" href="#/passport"><i data-lucide="arrow-left"></i>Образовательный паспорт</a>
<div class="page-head"><h1>Журнал оценок</h1><span class="hint hide-s">Оценка открывает задание, название — его страницу.</span></div>
${!maxCols?'<div class="empty"><i data-lucide="table-2"></i><p>В курсе пока нет заданий.</p></div>':`<div class="panel jr-wrap reveal"><div class="jr-scroll"><table class="jr">${colgroup}<thead><tr><th class="jr-name">Дисциплина</th>${cols.map(n=>`<th>№${n}</th>`).join('')}${fillHead}</tr></thead><tbody>${rows.map(({m,drows})=>`<tr class="jr-mod pc-${m.color}"><td colspan="${maxCols+2}"><a class="jr-mod-in" href="#/module/${m.id}" title="Открыть модуль"><i data-lucide="${m.icon}"></i><b>${esc(m.name)}</b><i data-lucide="arrow-up-right" class="jr-go"></i></a></td></tr>${drows.length?drows.map(({d,tasks})=>`<tr class="pc-${d.color}"><td class="jr-name"><a class="jr-disc" href="#/module/${m.id}/discipline/${d.id}" title="Открыть дисциплину"><i data-lucide="${d.icon}"></i><b>${esc(d.name)}</b></a></td>${cols.map(n=>{
    const i=tasks[n-1];
    if(!i)return'<td><span class="jr-cell empty"></span></td>';
    const g=calcGrade(i.criteria,i.scores);
    return g
      ?`<td><button class="jr-cell lt-${g.letter}" data-action="jr-open" data-mid="${m.id}" data-did="${d.id}" data-iid="${i.id}" data-tip="${esc(i.name)}<span class='tt-sub'>${g.g.toFixed(1)} · ${g.pct}%${i.gradedAt?' · '+fmtLong(i.gradedAt):''}</span>">${g.letter}</button></td>`
      :`<td><button class="jr-cell none" data-action="jr-open" data-mid="${m.id}" data-did="${d.id}" data-iid="${i.id}" data-tip="${esc(i.name)}<span class='tt-sub'>ещё не оценено</span>">·</button></td>`;
  }).join('')}${fillCell}</tr>`).join(''):`<tr><td class="jr-name hint">Нет дисциплин</td>${cols.map(()=>'<td></td>').join('')}${fillCell}</tr>`}`).join('')}</tbody></table></div></div><p class="hint" style="margin-top:10px">Столбцы — номера заданий в вашей сортировке. Финальные проекты в журнал не входят.</p>`}</div>`;
}

/* ---------- График динамики оценок ---------- */
function gradeHistory(){
  const f=ui.chart,out=[];
  state.modules.forEach(m=>{
    if(f.scope!=='course'&&f.mid!==m.id)return;
    m.disciplines.forEach(d=>{
      if(f.scope==='disc'&&f.did!==d.id)return;
      d.items.forEach(i=>{
        if(i.type!=='task')return;
        const g=calcGrade(i.criteria,i.scores);
        if(!g)return;
        out.push({g:g.g,letter:g.letter,title:i.name,date:i.gradedAt||null,disc:d.name});
      });
    });
  });
  out.sort((a,b)=>(a.date||'0000')<(b.date||'0000')?-1:(a.date||'0000')>(b.date||'0000')?1:0);
  return out;
}
/* Catmull-Rom → кубические Безье */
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

/* ---------- Тепловая карта активности ---------- */
function heatLevel(ds){const m=dayMinutes(ds);if(m>=120)return 4;if(m>=60)return 3;if(m>=30)return 2;if(m>=1)return 1;return state.studyDays.includes(ds)?1:0}
function heatYearHtml(){
  const t=today(),start=weekStart(addD(t,-364)),weeks=Math.ceil((diffD(t,start)+1)/7),set=activityDays();
  let head='<span class="hc"></span>',lastMo=-1;
  for(let w=0;w<weeks;w++){const d=fromISO(addD(start,w*7));head+=`<span class="hm">${d.getMonth()!==lastMo?(lastMo=d.getMonth(),MON_S[d.getMonth()]):''}</span>`}
  let body='';
  for(let r=0;r<7;r++){
    body+=`<span class="hd">${WD[r]}</span>`;
    for(let w=0;w<weeks;w++){
      const ds=addD(start,w*7+r);
      if(diffD(ds,t)>0){body+='<i class="hy-cell future"></i>';continue}
      const lv=heatLevel(ds),mins=dayMinutes(ds),n=daySessions(ds);
      body+=`<button class="hy-cell lv${lv}" data-action="heat-day" data-date="${ds}" data-tip="${fmtLong(ds)}<span class='tt-sub'>${mins?fmtMins(mins)+' · '+n+' '+plural(n,['сессия','сессии','сессий']):(set.has(ds)?'отметка о занятии':'без активности')}</span>" aria-label="${fmtLong(ds)}"></button>`;
    }
  }
  return`<div class="heat-scroll"><div class="hy" style="grid-template-columns:26px repeat(${weeks},14px)">${head}${body}</div></div><div class="hy-legend"><span class="hint">${fmtMins(totalMinutes())} за год · ${state.sessions.length} ${plural(state.sessions.length,['сессия','сессии','сессий'])}</span><span class="hy-scale">меньше <i class="hy-cell lv0"></i><i class="hy-cell lv1"></i><i class="hy-cell lv2"></i><i class="hy-cell lv3"></i><i class="hy-cell lv4"></i> больше</span></div>`;
}

/* ---------- Компетенции ---------- */
function compPanelHtml(){
  const cs=compStats();
  if(!cs.length)return`<div class="panel-title"><i data-lucide="gem"></i>Компетенции</div><div class="empty" style="padding:22px"><i data-lucide="gem"></i><p>Создайте компетенции и привяжите их к темам и заданиям — здесь появится карта навыков.</p><a class="btn btn-soft sm" href="#/editor">Открыть редактор</a></div>`;
  return`<div class="panel-title"><i data-lucide="gem"></i>Компетенции<span class="count-badge">${cs.length}</span></div><div class="comp-grid" id="comp-grid">${cs.map(s=>`<div class="comp-card pc-${s.c.color}"><div class="comp-head"><span class="row-ic"><i data-lucide="${s.c.icon||'gem'}"></i></span><b>${esc(s.c.name)}</b><span class="chip comp-lv">${LEVELS[s.level]}</span></div><div class="comp-pct">${s.pct}<em>%</em></div><div class="bar" style="--p:${s.pct/100}"><i></i></div><div class="comp-meta"><span>${s.earned} / ${s.max} ${plural(s.max,['очко','очка','очков'])}</span><span>${s.topicsDone} тем · ${s.tasksDone} зад. · ${s.projectsDone} пр.</span></div></div>`).join('')}</div><div class="comp-foot" id="comp-foot" hidden><span class="hint" id="comp-more"></span><button class="exp-btn" data-action="comp-toggle" id="comp-toggle" aria-expanded="false"><i data-lucide="chevron-down"></i>Раскрыть</button></div>`;
}
function syncCompPanel(){
  const grid=document.getElementById('comp-grid');if(!grid)return;
  const cards=[...grid.children],n=cards.length;
  const mob=matchMedia('(max-width:760px)').matches;
  const cols=Math.max(1,getComputedStyle(grid).gridTemplateColumns.split(' ').length);
  const needCut=mob?n>3:Math.ceil(n/cols)>2;
  const limit=mob?3:cols*2;
  const show=ui.compOpen||!needCut?n:limit;
  cards.forEach((c,i)=>c.classList.toggle('comp-cut',i>=show));
  const foot=document.getElementById('comp-foot');if(foot)foot.hidden=!needCut;
  const more=document.getElementById('comp-more');if(more)more.textContent=!ui.compOpen&&needCut?`скрыто ещё ${n-limit}`:'';
  const btn=document.getElementById('comp-toggle');
  if(btn){btn.innerHTML=`<i data-lucide="chevron-${ui.compOpen?'up':'down'}"></i>${ui.compOpen?'Свернуть':'Раскрыть'}`;btn.setAttribute('aria-expanded',String(ui.compOpen));icons()}
}

/* ---------- Образовательный уровень ---------- */
function levelCardHtml(){
  const e=eduLevel();
  if(!e)return`<div class="level-card level-empty"><i data-lucide="compass"></i><b>Уровень не определён</b><span>Добавьте компетенции, чтобы появился образовательный уровень</span></div>`;
  const r=56,c=2*Math.PI*r,pct=Math.max(0,Math.min(100,e.pct));
  return`<div class="level-card"><div class="level-ring" style="--p:${pct}">
<svg viewBox="0 0 128 128" class="level-ring-svg" aria-hidden="true">
<circle class="lr-track" cx="64" cy="64" r="${r}"></circle>
<circle class="lr-progress" cx="64" cy="64" r="${r}" style="stroke-dasharray:${c};stroke-dashoffset:${c*(1-pct/100)};--lr-full:${c.toFixed(1)}"></circle>
</svg>
<div class="lr-inner"><span class="lr-lbl">уровень</span><span class="lr-text">${e.pct}<em>%</em></span></div>
</div><div class="level-name"><i data-lucide="${LEVEL_IC[e.level]}"></i>${LEVELS[e.level]}</div><span class="hint">среднее по ${e.n} ${plural(e.n,['компетенции','компетенциям','компетенциям'])}</span></div>`;
}

/* ---------- Первый блок паспорта: ID-карта актуальной структуры ---------- */
/* ---------- Первый блок паспорта: ID-карта ---------- */
function passportHeroHtml(g,allGrades,pr){
  const gp=g?Math.round(g/5*100):0;
  const gradeLetter=g?letterChip(g):'';
  const n=allGrades.length;
  const gradesLbl=n?n+' '+plural(n,['оценка','оценки','оценок']):'оценок нет';
  const lv=eduLevel(),st=streak(),mins=totalMinutes();
  const compsN=state.competencies.length;
  const achGot=ACH.filter(a=>state.achievements[a.id]).length;
  const discsTotal=state.modules.reduce((a,m)=>a+m.disciplines.length,0);
  return`<div class="panel b-profile psh reveal">
<div class="psh-cover">
<span class="psh-tag"><i data-lucide="graduation-cap"></i>Образовательный паспорт</span>
<span class="psh-course"><i data-lucide="book-open"></i><span>${esc(state.course.name)||'Мой курс'}</span></span>
</div>
<div class="psh-body">
<div class="psh-top">
<div class="psh-id"><span class="psh-av" style="--gp:${gp}">${avatarHtml(76)}<span class="psh-av-dot" title="в сети"></span></span></div>
<div class="psh-meta">
<h2 class="psh-name">${esc(pr.name)||'Студент'}</h2>
<div class="psh-sub">
${pr.specialization?`<span class="chip"><i data-lucide="sparkles"></i>${esc(pr.specialization)}</span>`:''}
${lv?`<span class="chip psh-lv"><i data-lucide="${LEVEL_IC[lv.level]}"></i>${LEVELS[lv.level]}</span>`:''}
<span class="chip"><i data-lucide="layers"></i>${state.modules.length} ${plural(state.modules.length,['модуль','модуля','модулей'])} · ${discsTotal} ${plural(discsTotal,['дисциплина','дисциплины','дисциплин'])}</span>
</div>
${pr.bio?`<p class="psh-bio">${esc(pr.bio)}</p>`:''}
<div class="psh-stats">
<span class="chip${st?' hot':''}"><i data-lucide="flame"></i>серия ${st} ${plural(st,['день','дня','дней'])}</span>
<span class="chip"><i data-lucide="clock"></i>${fmtMins(mins)}</span>
<span class="chip"><i data-lucide="gem"></i>${compsN} ${plural(compsN,['компетенция','компетенции','компетенций'])}</span>
<span class="chip"><i data-lucide="trophy"></i>${achGot}/${ACH.length}</span>
</div>
</div>
<div class="psh-gpa"><span class="lbl">GPA</span><span class="psh-gpa-row"><b>${g?g.toFixed(1):'—'}</b>${gradeLetter}</span><small>${gradesLbl}</small></div>
</div>
<div class="psh-foot"><a class="btn btn-primary b-btn-journal" href="#/journal"><i data-lucide="notebook-pen"></i>Журнал оценок</a><a class="btn btn-soft" href="#/editor"><i data-lucide="pencil"></i>Профиль</a><span class="psh-code" aria-hidden="true"></span></div>
</div></div>`;
}

/* ---------- Страница паспорта ---------- */
function passportPage(){
  const g=gpa(),infos=state.modules.map(m=>({m,inf:moduleInfo(m)})),doneN=infos.filter(x=>x.inf.done).length;
  const topics=infos.reduce((a,x)=>a+x.inf.topics.length,0),tRead=infos.reduce((a,x)=>a+x.inf.tDone,0);
  const tasks=infos.reduce((a,x)=>a+x.inf.tasks.length,0),tGraded=infos.reduce((a,x)=>a+x.inf.grades.length,0);
  const allGrades=collectGrades(),dist={A:0,B:0,C:0,D:0,F:0};allGrades.forEach(x=>dist[x.letter]++);
  const total=allGrades.length||1,dcol={A:'var(--gA)',B:'var(--gB)',C:'var(--gC)',D:'var(--gD)',F:'var(--gF)'};
  const tile=(ic,val,lab)=>`<div class="stat-tile"><i data-lucide="${ic}"></i><b>${val}</b><span>${lab}</span></div>`;
  const pr=state.profile;
  return`<div class="page"><a class="back-link" href="#/"><i data-lucide="arrow-left"></i>Главная</a><div class="page-head"><h1>Образовательный паспорт</h1></div>
<div class="bento">
${passportHeroHtml(g,allGrades,pr)}
<div class="b-level reveal" style="--d:60ms">${levelCardHtml()}</div>
<div class="b-tiles reveal" style="--d:100ms">${tile('layers',doneN+'/'+state.modules.length,'модулей завершено')}${tile('book-open',tRead+'/'+topics,'тем изучено')}${tile('clipboard-list',tGraded+'/'+tasks,'заданий выполнено')}${tile('library',discsDoneCount()+'/'+state.modules.reduce((a,m)=>a+m.disciplines.length,0),'дисциплин освоено')}${tile('flame',streak(),'дней серия')}${tile('clock',fmtMins(totalMinutes()),'времени обучения')}</div>
<div class="panel b-comp reveal" style="--d:140ms" id="comp-panel">${compPanelHtml()}</div>
<div class="panel b-ach reveal" style="--d:180ms" id="ach-panel">${achPanelHtml()}</div>
<div class="b-duo reveal" style="--d:220ms">
<div class="panel b-chart"><div class="panel-title"><i data-lucide="chart-spline"></i>Динамика оценок</div><div id="chart-box">${chartHtml()}</div></div>
<div class="panel b-mods"><div class="panel-title"><i data-lucide="gauge"></i>Оценки модулей</div>${infos.length?infos.map(({m,inf})=>`<div class="mg-row pc-${m.color}"><span class="row-ic"><i data-lucide="${m.icon}"></i></span><span class="mg-main"><b>${esc(m.name)}</b><div class="bar" style="--p:${inf.mg?(inf.mg-1)/4:inf.progress}"><i></i></div></span>${inf.mg?`<span class="mono" style="font-weight:700;font-size:13px">${inf.mg.toFixed(1)}</span>${letterChip(inf.mg)}`:`<span class="hint">${inf.done?'зачёт':Math.round(inf.progress*100)+'%'}</span>`}</div>`).join(''):'<div class="hint">Модулей пока нет.</div>'}</div>
</div>
<div class="panel b-heat reveal" style="--d:260ms"><div class="panel-title"><i data-lucide="activity"></i>Активность · 12 месяцев</div><div id="heat-box">${heatYearHtml()}</div></div>
<div class="panel b-dist reveal" style="--d:300ms"><div class="panel-title"><i data-lucide="trending-up"></i>Распределение оценок</div>${allGrades.length?`<div class="dist-bar">${['A','B','C','D','F'].map(l=>dist[l]?`<i style="width:${dist[l]/total*100}%;background:${dcol[l]}" title="${l}: ${dist[l]}"></i>`:'').join('')}</div><div class="dist-legend">${['A','B','C','D','F'].map(l=>`<span><span class="dot" style="background:${dcol[l]}"></span>${l} · ${dist[l]}</span>`).join('')}</div>`:'<div class="hint">Оцените задания, чтобы увидеть распределение.</div>'}</div>
</div></div>`;
}
function afterPassport(){
  sizeAch();syncCompPanel();
  const chart=$('.b-chart');let ro=null;
  if(typeof ResizeObserver!=='undefined'&&chart){ro=new ResizeObserver(()=>sizeAch());ro.observe(chart)}
  const onR=()=>{sizeAch();syncCompPanel()};
  addEventListener('resize',onR);
  pageCleanup=()=>{if(ro)ro.disconnect();removeEventListener('resize',onR)};
}

/* ---------- Действия паспорта ---------- */
act('jr-open',(btn,ds)=>openEntryModal({mid:ds.mid,did:ds.did,iid:ds.iid}));
act('comp-toggle',()=>{ui.compOpen=!ui.compOpen;syncCompPanel()});
act('heat-day',(btn,ds)=>{
  if(pop&&pop.anchor===btn){closePopover();return}
  const date=ds.date,mins=dayMinutes(date),n=daySessions(date);
  openPopover(btn,`<label class="lbl">${fmtLong(date)}</label><div style="display:flex;flex-direction:column;gap:6px;font-size:13px"><b>${mins?fmtMins(mins):'Обучения не было'}</b><span class="hint">${n} ${plural(n,['учебная сессия','учебные сессии','учебных сессий'])}${!mins&&state.studyDays.includes(date)?' · ручная отметка':''}</span></div>`,'',{type:'heat'});
});