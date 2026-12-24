
function achPanelHtml(){
const got=ACH.filter(a=>state.achievements[a.id]).length;
const RAR_LBL={common:'common',uncommon:'uncommon',rare:'rare'};
return`<div class="panel-title"><i data-lucide="trophy"></i>Достижения<span class="count-badge">${got}/${ACH.length}</span><span class="ach-prog"><span class="bar" style="--p:${ACH.length?got/ACH.length:0}"><i></i></span></span></div>
<div class="ach-clip${ui.achOpen?' open':''}" id="ach-clip"><div class="ach-grid" id="ach-grid">${ACH.map((a,i)=>{const un=state.achievements[a.id];const rar=achRarity(a);return`<div class="ach${un?' unlocked':' locked'} tier-${a.tier} rar-${rar}" data-ach="${a.id}" data-tip="${esc(a.desc)}${un?`<span class='tt-sub'>Получено ${fmtLong(un.slice(0,10))} · ${RAR_LBL[rar]}</span>`:`<span class='tt-sub'>Ещё закрыто</span>`}">${achObjHtml(a,i,!!un)}<b>${esc(a.name)}</b><span class="ach-date">${un?fmtLong(un.slice(0,10)):'закрыто'}</span></div>`}).join('')}</div></div>
<div class="ach-foot"><span class="hint">${ui.achOpen?'Полная коллекция наград':'Листайте ленту вбок'}</span><button class="exp-btn" data-action="ach-toggle" id="ach-toggle"><i data-lucide="chevron-${ui.achOpen?'up':'down'}"></i>${ui.achOpen?'Свернуть':'Все награды'}</button></div>`;
}
function sizeAch(){const c=$('#ach-clip');if(c)c.classList.toggle('open',ui.achOpen)}
function afterPassport(){
sizeAch();syncCompPanel();
const chart=$('.b-chart');let ro=null;
if(typeof ResizeObserver!=='undefined'&&chart){ro=new ResizeObserver(()=>sizeAch());ro.observe(chart)}
const onR=()=>{sizeAch();syncCompPanel()};addEventListener('resize',onR);
pageCleanup=()=>{if(ro)ro.disconnect();removeEventListener('resize',onR)};
}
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
function levelCardHtml(){
const e=eduLevel();
if(!e)return`<div class="level-card level-empty"><i data-lucide="compass"></i><b>Уровень не определён</b><span>Добавьте компетенции, чтобы появился образовательный уровень</span></div>`;
const r=56,c=2*Math.PI*r,pct=Math.max(0,Math.min(100,e.pct));
return`<div class="level-card"><div class="level-ring" style="--p:${pct}">
<svg viewBox="0 0 128 128" class="level-ring-svg" aria-hidden="true">
<circle class="lr-track" cx="64" cy="64" r="${r}"></circle>
<circle class="lr-progress" cx="64" cy="64" r="${r}" style="stroke-dasharray:${c};stroke-dashoffset:${c*(1-pct/100)}"></circle>
</svg>
<div class="lr-inner"><span class="lr-lbl">уровень</span><span class="lr-text">${e.pct}<em>%</em></span></div>
</div><div class="level-name"><i data-lucide="${LEVEL_IC[e.level]}"></i>${LEVELS[e.level]}</div><span class="hint">среднее по ${e.n} ${plural(e.n,['компетенции','компетенциям','компетенциям'])}</span></div>`;
}
function passportHeroHtml(g,allGrades,pr){
const gp=g?Math.round(g/5*100):0;
const gradeLetter=g?letterChip(g):'';
const gradesCount=allGrades.length;
const gradesLbl=gradesCount?gradesCount+' '+plural(gradesCount,['оценка','оценки','оценок']):'оценок нет';
const infos=state.modules.map(m=>moduleInfo(m));
const doneN=infos.filter(x=>x.done).length;
const topics=infos.reduce((a,x)=>a+x.topics.length,0),tRead=infos.reduce((a,x)=>a+x.tDone,0);
const tasks=infos.reduce((a,x)=>a+x.tasks.length,0),tGraded=infos.reduce((a,x)=>a+x.grades.length,0);
const best=bestStreak();
return`<div class="panel b-profile psh reveal">
<div class="psh-cover"><span class="psh-tag"><i data-lucide="graduation-cap"></i>Образовательный паспорт · larpdeez</span></div>
<div class="psh-body">
<div class="psh-id"><span class="psh-av" style="--gp:${gp}">${avatarHtml(76)}</span><span class="psh-av-status">в сети</span></div>
<div class="psh-meta">
<h2 class="psh-name">${esc(pr.name)||'Студент'}</h2>
<div class="psh-sub">${pr.specialization?`<span class="chip"><i data-lucide="sparkles"></i>${esc(pr.specialization)}</span>`:''}<span class="chip"><i data-lucide="layers"></i>${state.modules.length} ${plural(state.modules.length,['модуль','модуля','модулей'])}</span></div>
${pr.bio?`<p class="psh-bio">${esc(pr.bio)}</p>`:''}
<ul class="psh-stats">
<li><i data-lucide="check-check"></i><b>${doneN}/${state.modules.length}</b><span>модулей</span></li>
<li><i data-lucide="book-open"></i><b>${tRead}/${topics}</b><span>тем</span></li>
<li><i data-lucide="clipboard-list"></i><b>${tGraded}/${tasks}</b><span>заданий</span></li>
<li><i data-lucide="flame"></i><b>${best}</b><span>серия, дн.</span></li>
</ul>
</div>
<div class="psh-gpa"><span class="lbl">GPA</span><span class="psh-gpa-row"><b>${g?g.toFixed(1):'—'}</b>${gradeLetter}</span><small>${gradesLbl}</small></div>
<div class="psh-foot"><a class="btn btn-primary b-btn-journal" href="#/journal"><i data-lucide="notebook-pen"></i>Журнал оценок</a><a class="btn btn-soft" href="#/editor"><i data-lucide="pencil"></i>Профиль</a><span class="psh-code" aria-hidden="true"></span></div>
</div></div>`;
}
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
function sessElapsed(){return state.activeSession?Date.now()-state.activeSession.startedAt:0}
function fmtClock(ms){const s=Math.floor(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),ss=s%60;return(h?pad(h)+':':'')+pad(m)+':'+pad(ss)}
function sessPillHtml(){const on=!!state.activeSession;return`<button class="sess-pill" id="sess-pill" data-action="sess-open" title="Учебная сессия" ${on?'':'hidden'}><i data-lucide="timer"></i><b id="sess-time">${on?fmtClock(sessElapsed()):'00:00'}</b></button>`}
function startSession(){if(state.activeSession)return;state.activeSession={startedAt:Date.now()};sessMilestone=0;save();closeModal();renderHeader();render();toast('Сессия началась — таймер в шапке',{type:'success'})}
function stopSession(){
const a=state.activeSession;if(!a)return;
const end=Date.now(),minutes=Math.round((end-a.startedAt)/60000);
state.sessions.push({id:uid(),startedAt:a.startedAt,endedAt:end,minutes});state.activeSession=null;
const day=iso(new Date(end));if(minutes>=1&&!state.studyDays.includes(day)){state.studyDays.push(day);state.studyDays.sort()}
save();closeModal();hideSessNote();renderHeader();render();checkAchievements();
toast(minutes>=1?'Сессия завершена · '+fmtMins(minutes)+' засчитано':'Сессия короче минуты — в серию не засчитана',{type:minutes>=1?'success':'info',duration:5000});
if(minutes>=10)confetti();
}
function openSessModal(){
if(!state.activeSession)return;const st=new Date(state.activeSession.startedAt);
openModal(`<div class="modal-head"><h3>Учебная сессия</h3><button class="icon-btn plain sm" data-action="modal-close"><i data-lucide="x"></i></button></div><div class="modal-body" style="text-align:center"><div class="sess-big mono" id="sess-modal-time">${fmtClock(sessElapsed())}</div><p class="hint" style="margin-top:8px">Начало в ${pad(st.getHours())}:${pad(st.getMinutes())} · ${fmtLong(iso(st))}</p><p class="hint" style="margin-top:10px">Завершение засчитает время в тепловую карту и серию (от 1 минуты).</p></div><div class="modal-foot"><button class="btn btn-ghost" data-action="modal-close">Продолжить учиться</button><button class="btn btn-primary" data-action="sess-stop"><i data-lucide="square"></i>Завершить</button></div>`,{type:'session'});
}
function sessTickFn(){
const on=!!state.activeSession,pill=$('#sess-pill');
if(pill){pill.hidden=!on;if(on){const el=$('#sess-time');if(el)el.textContent=fmtClock(sessElapsed());const home=$('#home-sess-time');if(home)home.textContent=fmtClock(sessElapsed());const mt=$('#sess-modal-time');if(mt)mt.textContent=fmtClock(sessElapsed());const m=Math.floor(sessElapsed()/1800000);if(m>sessMilestone){sessMilestone=m;showSessNote(m)}}}
}
function startSessTicker(){if(sessTick)clearInterval(sessTick);sessMilestone=Math.floor(sessElapsed()/1800000);sessTick=setInterval(sessTickFn,1000);sessTickFn()}
function showSessNote(m){hideSessNote();const el=document.createElement('div');el.id='sess-note';el.innerHTML=`<i data-lucide="bell-ring"></i><span>${fmtMins(m*30)} прошло — вы в потоке!</span><button data-action="sess-note-close" aria-label="Закрыть"><i data-lucide="x"></i></button>`;document.body.appendChild(el);icons();requestAnimationFrame(()=>el.classList.add('on'));el._t=setTimeout(hideSessNote,15000)}
function hideSessNote(){const el=$('#sess-note');if(el){clearTimeout(el._t);el.classList.remove('on');setTimeout(()=>el.remove(),200)}}
function layoutArrows(m,d,id,kind,sid){
return`<span class="row-arrows"><button data-action="layout-move" data-mid="${m.id}" data-did="${d.id}" data-id="${id}" data-kind="${kind}" ${sid?`data-sid="${sid}"`:''} data-dir="-1" aria-label="Вверх"><i data-lucide="chevron-up"></i></button><button data-action="layout-move" data-mid="${m.id}" data-did="${d.id}" data-id="${id}" data-kind="${kind}" ${sid?`data-sid="${sid}"`:''} data-dir="1" aria-label="Вниз"><i data-lucide="chevron-down"></i></button></span>`;
}
function itemEdHtml(m,d,i,sid){
const open=ui.expanded.has(i.id),path=m.id+'.'+d.id+'.'+i.id,g=i.type==='task'?calcGrade(i.criteria,i.scores):null;
const attrs=`data-mid="${m.id}" data-did="${d.id}" data-iid="${i.id}"`;
return`<div class="item-ed ${i.type}" data-drag="${i.id}" data-dragkind="item" data-list="${sid?'secitems':'layout'}">
<div class="item-ed-head">
<span class="grip" draggable="true" data-drag="${i.id}" data-dragkind="item" title="Перетащить"><i data-lucide="grip-vertical"></i></span>
<span class="kind-chip ${i.type}">${i.type==='topic'?'Тема':'Задание'}</span>
<input class="field inline item" data-bind="item.${path}.name" value="${esc(i.name)}" placeholder="Название">
${g?letterChip(g.g):''}
${layoutArrows(m,d,i.id,'item',sid)}
<button class="btn btn-ghost sm" data-action="expand-item" data-id="${i.id}"><i data-lucide="chevron-${open?'up':'down'}"></i>${open?'Свернуть':'Развернуть'}</button>
<button class="icon-btn plain sm danger" data-action="del-item" data-mid="${m.id}" data-did="${d.id}" data-id="${i.id}" title="Удалить"><i data-lucide="trash-2"></i></button>
</div>
${open?`<div class="item-ed-body">
<div><label class="lbl">Подробное описание</label><textarea class="field" rows="3" data-bind="item.${path}.description" placeholder="Что изучить или сделать…">${esc(i.description)}</textarea></div>
<div><label class="lbl">Ссылки</label>${linksEditor(i.links,path,'add-link','del-link','link')}</div>
<div><label class="lbl">Компетенции · до 3</label>${compLinksHtml(i.compIds,3,'item',attrs)}</div>
${i.type==='topic'?`<div class="repeat-row"><label class="switch"><input type="checkbox" data-action="toggle-repeat" data-mid="${m.id}" data-did="${d.id}" data-iid="${i.id}" ${i.repeatDays?'checked':''}><i></i></label><div style="flex:1;min-width:160px"><b style="font-size:13.5px">Повторить через</b><span class="hint" style="display:block">При отметке «прочитано» создастся событие «Повтор: …» в календаре</span></div>${i.repeatDays?`<input class="field inline" style="max-width:90px" type="number" min="1" max="365" data-bind="item.${path}.repeatDays" value="${i.repeatDays}"><span class="hint">дн.</span>`:''}</div>`:''}
${i.type==='task'?`<div><label class="lbl">Критерии оценивания</label>${textListEditor(i.criteria,path,'add-crit','del-crit','Критерий','crit')}<p class="hint" style="margin-top:8px">Без критериев задание нельзя оценить. Каждый критерий оценивается от 1 до 5.</p></div>`:''}
</div>`:''}
</div>`;
}
function secEdHtml(m,d,e){
const s=e.s;
return`<div class="sec-ed" data-drag="${s.id}" data-dragkind="section" data-list="layout">
<div class="sec-ed-head">
<span class="grip" draggable="true" data-drag="${s.id}" data-dragkind="section" title="Перетащить раздел"><i data-lucide="grip-vertical"></i></span>
<span class="sec-ic"><i data-lucide="folder"></i></span>
<input class="field inline" data-bind="sec.${m.id}.${d.id}.${s.id}.name" value="${esc(s.name)}" placeholder="Название раздела">
<span class="hint mono">${s.items.length} эл.</span>
${layoutArrows(m,d,s.id,'section')}
<button class="icon-btn plain sm danger" data-action="del-section" data-mid="${m.id}" data-did="${d.id}" data-id="${s.id}" title="Удалить раздел"><i data-lucide="trash-2"></i></button>
</div>
<div class="sort-list sec-inner" data-sortlist="secitems" data-mid="${m.id}" data-did="${d.id}" data-sid="${s.id}">
${e.items.map(i=>itemEdHtml(m,d,i,s.id)).join('')}
${!e.items.length?'<div class="hint sec-empty">Перетащите сюда темы и задания</div>':''}
</div></div>`;
}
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
function draftLinksHtml(links,attr){
return links.map(l=>`<div class="sub-row two" style="margin-bottom:8px"><input class="field" ${attr}="${l.id}.url" value="${esc(l.url)}" placeholder="https://…" inputmode="url"><input class="field" ${attr}="${l.id}.label" value="${esc(l.label)}" placeholder="Подпись"><button class="icon-btn plain sm danger" data-action="${attr==='data-evlink'?'evlink-del':'inb-link-del'}" data-id="${l.id}"><i data-lucide="trash-2"></i></button></div>`).join('');
}
function inboxCardHtml(x){
return`<div class="panel inbox-card" data-inbid="${x.id}">
<span class="inb-grip" data-inbid="${x.id}" title="Перетащить"><i data-lucide="grip-vertical"></i></span>
<span class="it-ic" style="color:var(--accent)"><i data-lucide="${x.type==='task'?'clipboard-list':'book-open'}"></i></span>
<div style="flex:1;min-width:0"><b class="inbox-name">${esc(x.name)}</b><span class="hint">${x.type==='task'?'Задание':'Тема'} · ${x.links.length} ${plural(x.links.length,['ссылка','ссылки','ссылок'])}${x.type==='task'&&x.criteria&&x.criteria.length?' · '+x.criteria.length+' '+plural(x.criteria.length,['критерий','критерия','критериев']):''}</span></div>
<div class="inbox-acts"><button class="icon-btn sm" data-action="inbox-edit" data-id="${x.id}" title="Редактировать"><i data-lucide="pencil"></i></button><button class="icon-btn sm danger" data-action="inbox-del" data-id="${x.id}" title="Удалить"><i data-lucide="trash-2"></i></button><button class="btn btn-soft sm" data-action="inbox-sort" data-id="${x.id}"><i data-lucide="folder-input"></i>В модуль</button></div>
</div>`;
}
function inbSlot(secId,beforeId){return`<div class="inb-slot" data-inbsec="${secId||''}" data-inbbefore="${beforeId||''}"><span></span></div>`}
function inboxPage(){
ensureInbox();
const root=state.inbox.filter(x=>!x.sectionId);
const secHtml=state.inboxSections.map((s,si)=>{
const items=state.inbox.filter(x=>x.sectionId===s.id);
return`<section class="panel inb-sec" data-inbsecid="${s.id}">
<div class="inb-sec-head" data-inbsec="${s.id}">
<span class="inb-sec-ic"><i data-lucide="folder"></i></span>
<b>${esc(s.name)}</b><span class="count-badge">${items.length}</span>
<span class="inb-sec-acts">
<button class="icon-btn sm" data-action="inbsec-edit" data-id="${s.id}" title="Редактировать"><i data-lucide="pencil"></i></button>
<button class="icon-btn sm danger" data-action="inbsec-del" data-id="${s.id}" title="Удалить"><i data-lucide="trash-2"></i></button>
<button class="btn btn-soft sm inb-sec-move" data-action="inbsec-move" data-id="${s.id}"><i data-lucide="folder-input"></i>Перенести</button>
</span></div>
<div class="inb-sec-body">
${items.map(x=>inbSlot(s.id,x.id)+inboxCardHtml(x)).join('')}
${inbSlot(s.id,'')}
${!items.length?'<div class="hint inb-empty">Перетащите сюда темы и задания</div>':''}
</div></section>`;
}).join('');
return`<div class="page"><a class="back-link" href="#/"><i data-lucide="arrow-left"></i>Главная</a>
<div class="page-head inb-page-head"><div class="page-head-title"><h1>Входящие</h1><span class="count-badge">${state.inbox.length}</span></div><div class="inb-head-acts"><button class="btn btn-soft" data-action="inbsec-add"><i data-lucide="folder-plus"></i>Раздел</button><button class="btn btn-primary" data-action="inbox-add"><i data-lucide="plus"></i>Добавить</button></div></div>
<p class="hint fav-hint"><i data-lucide="move" style="width:13px;height:13px"></i>Перетаскивайте карточки за ручку — в разделы, между ними и обратно. «В модуль» переносит элемент в дисциплину курса.</p>
<div class="inb-root" id="inb-root">
${root.map(x=>inbSlot('',x.id)+inboxCardHtml(x)).join('')}
${inbSlot('','')}
${!root.length&&!state.inboxSections.length?'<div class="empty reveal"><i data-lucide="inbox"></i><p>Входящие пусты. Складывайте сюда материалы, чтобы рассортировать позже.</p><button class="btn btn-primary" data-action="inbox-add"><i data-lucide="plus"></i>Добавить</button></div>':''}
</div>
${secHtml}
</div>`;
}
function ensureInbox(){if(!Array.isArray(state.inboxSections))state.inboxSections=[];const ids=new Set(state.inboxSections.map(s=>s.id));state.inbox.forEach(x=>{if(!x.sectionId||!ids.has(x.sectionId))x.sectionId=null})}
function inboxMove(id,secId,beforeId){
ensureInbox();
const it=state.inbox.find(x=>x.id===id);if(!it)return;
it.sectionId=secId||null;
state.inbox=state.inbox.filter(x=>x.id!==id);
let ix=-1;
if(beforeId)ix=state.inbox.findIndex(x=>x.id===beforeId);
if(ix<0){let last=-1;state.inbox.forEach((x,i)=>{if((x.sectionId||null)===(secId||null))last=i});ix=last+1}
state.inbox.splice(ix,0,it);
save();render();
}
function openInboxSectionModal(id){
const s=id?state.inboxSections.find(x=>x.id===id):null;
openModal(`<div class="modal-head"><h3>${s?'Переименовать раздел':'Новый раздел'}</h3><button class="icon-btn plain sm" data-action="modal-close"><i data-lucide="x"></i></button></div>
<div class="modal-body"><label class="lbl">Название раздела</label><input class="field" id="inbsec-name" value="${esc(s?s.name:'')}" placeholder="Например: Материалы к сессии" maxlength="60" data-autofocus><div class="err-line" id="inbsec-err" style="margin-top:10px"></div></div>
<div class="modal-foot"><button class="btn btn-ghost" data-action="modal-close">Отмена</button><button class="btn btn-primary" data-action="inbsec-save" data-id="${s?s.id:''}"><i data-lucide="check"></i>Сохранить</button></div>`,{type:'inbsec'});
}
function openInboxSectionMove(id){
const s=state.inboxSections.find(x=>x.id===id);if(!s)return;
const items=state.inbox.filter(x=>x.sectionId===id);
openModal(`<div class="modal-head"><h3>Перенести раздел<div style="font-family:var(--font-body);font-weight:600;font-size:13px;color:var(--muted);margin-top:4px">«${esc(s.name)}» · ${items.length} ${plural(items.length,['элемент','элемента','элементов'])}</div></h3><button class="icon-btn plain sm" data-action="modal-close"><i data-lucide="x"></i></button></div>
<div class="modal-body"><p class="hint inbm-intro"><i data-lucide="info" style="width:14px;height:14px"></i>Выберите дисциплину — в ней появится раздел «${esc(s.name)}» со всеми элементами в текущем порядке.</p>
<div class="inbm-list">${state.modules.map(m=>`<div class="inbm-mod pc-${m.color}"><div class="inbm-mod-head"><span class="inbm-mod-ic"><i data-lucide="${m.icon}"></i></span><div class="inbm-mod-main"><b>${esc(m.name)}</b><span class="inbm-mod-sub">${m.disciplines.length} ${plural(m.disciplines.length,['дисциплина','дисциплины','дисциплин'])}</span></div></div>${m.disciplines.length?`<div class="inbm-discs">${m.disciplines.map(d=>`<button class="inbm-disc pc-${d.color}" data-action="inbsec-dest" data-id="${s.id}" data-mid="${m.id}" data-did="${d.id}"><span class="inbm-disc-dot"><i data-lucide="${d.icon}"></i></span><span class="inbm-disc-name">${esc(d.name)}</span><i data-lucide="arrow-right" class="inbm-disc-go"></i></button>`).join('')}</div>`:'<div class="inbm-empty">Нет дисциплин</div>'}</div>`).join('')||'<div class="hint">В курсе нет модулей.</div>'}</div></div>
<div class="modal-foot"><button class="btn btn-ghost" data-action="modal-close">Отмена</button></div>`,{type:'inbsecmove'},true);
}
function inboxSectionTransfer(secId,mid,did){
const s=state.inboxSections.find(x=>x.id===secId),d=findD(findM(mid),did);if(!s||!d)return;
const items=state.inbox.filter(x=>x.sectionId===secId);
mutate(()=>{
const ns={id:uid(),name:s.name,items:[]};
items.forEach(x=>{
const ni=normItem({id:uid(),type:x.type,name:x.name,description:x.description,links:x.links.map(l=>({id:uid(),url:l.url,label:l.label})),criteria:(x.criteria||[]).map(c=>({id:uid(),text:c.text}))});
d.items.push(ni);ns.items.push(ni.id);
});
d.sections.push(ns);d.layout.push({kind:'section',id:ns.id});
state.inbox=state.inbox.filter(x=>x.sectionId!==secId);
state.inboxSections=state.inboxSections.filter(x=>x.id!==secId);
},`Раздел «${s.name}» перенесён в «${d.name}»`);
}
function inbCritsHtml(cr){return (cr||[]).map((c,i)=>`<div class="sub-row"><span class="sub-num">Критерий ${i+1}</span><input class="field" data-inb-crit="${c.id}.text" value="${esc(c.text)}" placeholder="Формулировка…"><button class="icon-btn plain sm danger" data-action="inb-crit-del" data-id="${c.id}" aria-label="Удалить"><i data-lucide="trash-2"></i></button></div>`).join('')}
function openInboxModal(id){
const x=id?state.inbox.find(v=>v.id===id):null;
const draft=x?JSON.parse(JSON.stringify(x)):{id:null,type:'topic',name:'',description:'',links:[],criteria:[]};
if(!Array.isArray(draft.criteria))draft.criteria=[];
openModal(`<div class="modal-head"><h3>${x?'Редактировать материал':'Новый материал'}</h3><button class="icon-btn plain sm" data-action="modal-close"><i data-lucide="x"></i></button></div><div class="modal-body"><div class="form-stack"><div><label class="lbl">Название</label><input class="field" data-inb="name" value="${esc(draft.name)}" data-autofocus placeholder="Что за материал?"></div><div><label class="lbl">Тип</label><div class="ics-modes"><button class="ics-mode${draft.type==='topic'?' sel':''}" data-action="inb-type" data-type="topic"><i data-lucide="book-open"></i>Тема</button><button class="ics-mode${draft.type==='task'?' sel':''}" data-action="inb-type" data-type="task"><i data-lucide="clipboard-list"></i>Задание</button></div></div><div><label class="lbl">Описание</label><textarea class="field" rows="3" data-inb="description">${esc(draft.description)}</textarea></div><div id="inb-crit-wrap" ${draft.type!=='task'?'hidden':''}><label class="lbl">Критерии оценивания</label><div class="sub-list" id="inb-crits">${inbCritsHtml(draft.criteria)}</div><button class="add-line" data-action="inb-crit-add" style="margin-top:8px"><i data-lucide="plus"></i>Добавить критерий</button><p class="hint" style="margin-top:8px">Для задания: каждый критерий оценивается от 1 до 5.</p></div><div><label class="lbl">Ссылки</label><div id="inb-links">${draftLinksHtml(draft.links,'data-inb-link')}</div><button class="add-line" data-action="inb-link-add" style="margin-top:8px"><i data-lucide="plus"></i>Добавить ссылку</button></div><div class="err-line" id="inb-err"></div></div></div><div class="modal-foot"><button class="btn btn-ghost" data-action="modal-close">Отмена</button><button class="btn btn-primary" data-action="inb-save"><i data-lucide="check"></i>Сохранить</button></div>`,{type:'inbox',draft},true);
}
function inboxSlot(mid,did,sid,idx){
const dest=mid+'|'+did+'|'+(sid||'')+'|'+idx,sel=ui.inboxSort.dest===dest;
return`<button class="inbox-slot${sel?' sel':''}" data-action="inbox-slot" data-dest="${dest}"><span></span>${sel?'<em>сюда</em>':''}</button>`;
}
function inboxTreeHtml(){
const st=ui.inboxSort;
return`<div class="it-course"><i data-lucide="graduation-cap"></i>${esc(state.course.name)}</div>`+state.modules.map(m=>{
const mo=st.open.has(m.id);
return`<div class="it-node pc-${m.color}"><button class="it-row" data-action="inbox-toggle" data-key="${m.id}"><i data-lucide="chevron-${mo?'down':'right'}"></i><span class="row-ic"><i data-lucide="${m.icon}"></i></span><b>${esc(m.name)}</b></button>${mo?`<div class="it-children">${m.disciplines.map(d=>{
const dk=m.id+'/'+d.id,dp=st.open.has(dk);
let inner='';
if(dp){let html=inboxSlot(m.id,d.id,null,0),n=0;discEntries(d).forEach(e=>{
if(e.kind==='section'){const sk=dk+'/'+e.s.id,so=st.open.has(sk);html+=`<div class="it-sec"><button class="it-row" data-action="inbox-toggle" data-key="${sk}"><i data-lucide="chevron-${so?'down':'right'}"></i><span class="sec-ic" style="width:26px;height:26px"><i data-lucide="folder"></i></span><b>${esc(e.s.name)}</b></button>`;if(so){let s=inboxSlot(m.id,d.id,e.s.id,0);e.items.forEach((i,j)=>{s+=`<div class="it-leaf"><i data-lucide="${i.type==='task'?'clipboard-list':'book-open'}"></i>${esc(i.name)}</div>`+inboxSlot(m.id,d.id,e.s.id,j+1)});html+=`<div class="it-children">${s}</div>`}html+='</div>'}
else{html+=`<div class="it-leaf"><i data-lucide="${e.i.type==='task'?'clipboard-list':'book-open'}"></i>${esc(e.i.name)}</div>`;n++;html+=inboxSlot(m.id,d.id,null,n)}
});inner=`<div class="it-children it-disc">${html}</div>`}
return`<div class="it-node pc-${d.color}"><button class="it-row" data-action="inbox-toggle" data-key="${dk}"><i data-lucide="chevron-${dp?'down':'right'}"></i><span class="row-ic"><i data-lucide="${d.icon}"></i></span><b>${esc(d.name)}</b></button>${inner}</div>`;
}).join('')}</div>`:''}</div>`;
}).join('');
}
function refreshInboxTree(){const t=$('#inbox-tree');if(t){t.innerHTML=inboxTreeHtml();icons();bindInboxDnd()}const b=$('#inbox-save-btn');if(b)b.disabled=!ui.inboxSort.dest}
function bindInboxDnd(){
const card=$('#inbox-drag-card');if(!card)return;
card.ondragstart=e=>{try{e.dataTransfer.setData('text/plain','inbox')}catch{};document.body.classList.add('inbox-dragging')};
card.ondragend=()=>document.body.classList.remove('inbox-dragging');
const tree=$('#inbox-tree');if(!tree)return;
tree.querySelectorAll('.inbox-slot').forEach(s=>{s.ondragover=e=>{e.preventDefault();s.classList.add('hover')};s.ondragleave=()=>s.classList.remove('hover');s.ondrop=e=>{e.preventDefault();ui.inboxSort.dest=s.dataset.dest;refreshInboxTree()}});
}
function favoritesPage(){
const list=state.favorites.map(f=>({f,t:favTarget(f.key)})).filter(x=>x.t);
return`<div class="page"><a class="back-link" href="#/"><i data-lucide="arrow-left"></i>Главная</a><div class="page-head"><div class="page-head-title"><h1>Избранное</h1><span class="count-badge">${list.length}</span></div></div>${list.length?`<p class="hint fav-hint"><i data-lucide="move" style="width:13px;height:13px"></i>Перетаскивайте карточки за ручку — порядок сохраняется автоматически.</p><div class="fav-grid" id="fav-grid">${list.map(({f,t},i)=>favCardHtml(f,t,i)).join('')}</div>`:`<div class="empty reveal"><i data-lucide="star"></i><p>Отмечайте звёздочкой модули, дисциплины, темы, задания, проекты и события — они соберутся здесь.</p></div>`}</div>`;
}
function favCardHtml(f,t,i){
const open=ui.favExpand.has(f.key),big=t.kind==='module'||t.kind==='disc',proj=t.kind==='project';
const g=t.kind==='task'&&t.criteria&&t.criteria.length?calcGrade(t.criteria,t.scores):null;
const grip=`<button class="fav-grip" title="Перетащить, чтобы изменить порядок" aria-label="Переместить карточку"><i data-lucide="grip-vertical"></i></button>`;
const go=t.kind==='event'?`<button class="btn btn-soft sm" data-action="fav-go-event" data-eid="${t.eid}"><i data-lucide="arrow-up-right"></i>Открыть</button>`:`<a class="btn btn-soft sm" href="${t.href}" ${t.scroll?`data-action="fav-go" data-scroll="${t.scroll}"`:''}><i data-lucide="arrow-up-right"></i>Открыть</a>`;
const crit=(t.kind==='task'&&t.criteria&&t.criteria.length)?`<div class="crit-preview">${t.criteria.map(c=>`<span class="chip">${esc(c.text)||'Критерий'}${g?` · <b>${t.scores[c.id]}/5</b>`:''}</span>`).join('')}</div>`:'';
const hasBody=t.desc||(t.links&&t.links.length)||crit;
const exp=hasBody?`<button class="exp-btn${open?' on':''}" data-action="fav-expand" data-key="${f.key}"><i data-lucide="chevron-${open?'up':'down'}"></i>${open?'Свернуть':'Подробнее'}</button>`:'';
const body=open?`<div class="fav-body">${t.desc?`<p>${esc(t.desc)}</p>`:''}${crit}${t.links&&t.links.length?`<div class="links-row">${t.links.map(l=>linkChip(l)).join('')}</div>`:''}</div>`:'';
const delay=`--d:${Math.min(i,8)*50}ms`;
if(big||proj){
return`<article class="fav-card fav-big${proj?' fav-proj':''} pc-${t.color} reveal" style="${delay}" data-fkey="${f.key}">
<div class="fav-band">${grip}<span class="fav-ic"><i data-lucide="${t.icon}"></i></span><div style="flex:1;min-width:0"><b>${esc(t.title)}</b><span class="fav-sub">${esc(t.sub)}</span></div>${favBtn(f.key,'plain')}</div>
<div class="fav-inner">${proj?'<span class="fav-proj-flag"><i data-lucide="flag"></i>Проект</span>':''}${exp}${body}<div class="fav-foot">${go}</div></div>
</article>`;
}
const when=t.kind==='event'?`<div class="fav-when"><i data-lucide="calendar"></i>${dayLabel(t.date)} · ${t.allDay?'весь день':t.start+'–'+t.end}</div>`:'';
return`<article class="fav-card pc-${t.color} reveal" style="${delay}" data-fkey="${f.key}">
<div class="fav-head">${grip}<span class="fav-ic"><i data-lucide="${t.icon}"></i></span><div style="flex:1;min-width:0"><b>${esc(t.title)}</b><span class="fav-sub">${esc(t.sub)}</span></div>${favBtn(f.key,'plain')}</div>
${when}${exp}${body}<div class="fav-foot">${go}</div>
</article>`;
}// #region Инициализация
const PLAN_TYPES={module:{label:'Модуль',icon:'book',color:null},exam:{label:'Экзаменационная неделя',icon:'stamp',color:'wine'},conf:{label:'Конференц-неделя',icon:'users',color:'amber'},project:{label:'Проектная неделя',icon:'rocket',color:'azure'}};
function planColor(p){return p.type==='module'?((findM(p.moduleId)||{}).color||'gray'):PLAN_TYPES[p.type].color}
function planTitle(p){return p.type==='module'?((findM(p.moduleId)||{}).name||'Модуль удалён'):(p.title||PLAN_TYPES[p.type].label)}
// Кастомные селекты в стиле Larpdeez (учебный план и график оценок)
function selectBtnHtml(id,sel,icon,label){return`<button type="button" class="field ldz-select" id="${id}" data-action="sel-open" data-sel="${sel}"><span class="sel-ic"><i data-lucide="${icon}"></i></span><span class="lbl-txt">${esc(label)}</span><i data-lucide="chevron-down" class="chev"></i></button>`}
function selSetLabel(id,icon,label){const el=document.getElementById(id);if(el){el.innerHTML=`<span class="sel-ic"><i data-lucide="${icon}"></i></span><span class="lbl-txt">${esc(label)}</span><i data-lucide="chevron-down" class="chev"></i>`;icons()}}
function selOptions(sel){
if(sel==='plan-type')return{title:'Тип периода',cur:modalCtx.draft.type,opts:Object.entries(PLAN_TYPES).map(([k,v])=>({v:k,label:v.label,icon:v.icon,color:v.color}))};
if(sel==='plan-module')return{title:'Модуль',cur:modalCtx.draft.moduleId,opts:state.modules.map(m=>({v:m.id,label:m.name,icon:m.icon,color:m.color}))};
if(sel==='chart-scope')return{title:'Область',cur:ui.chart.scope,opts:[{v:'course',label:'Весь курс',icon:'graduation-cap'},{v:'module',label:'Модуль',icon:'book'},{v:'disc',label:'Дисциплина',icon:'library'}]};
if(sel==='chart-mid')return{title:'Модуль',cur:ui.chart.mid,opts:state.modules.map(m=>({v:m.id,label:m.name,icon:m.icon,color:m.color}))};
if(sel==='chart-did'){const m=findM(ui.chart.mid);return{title:'Дисциплина',cur:ui.chart.did,opts:(m?m.disciplines:[]).map(d=>({v:d.id,label:d.name,icon:d.icon,color:d.color}))}}
return null;
}
function selPopHtml(meta){const o=selOptions(meta.sel);if(!o)return'';return`<label class="lbl">${o.title}</label><div class="comp-pick">${o.opts.map(x=>`<button class="comp-pick-row${x.color?' pc-'+x.color:''}${x.v===o.cur?' on':''}" data-action="sel-pick" data-value="${x.v}"><i data-lucide="${x.icon||'circle'}"></i><span>${esc(x.label)}</span>${x.v===o.cur?'<i data-lucide="check"></i>':''}</button>`).join('')}</div>`}
function planPage(){
const periods=[...state.plan].sort((a,b)=>a.from<b.from?-1:1);let weeks='';
if(periods.length){
const from=periods[0].from,to=periods.reduce((a,p)=>p.to>a?p.to:a,periods[0].to),curW=weekStart(today());
for(let w=from;diffD(w,to)<=0;w=addD(w,7)){
const covering=periods.filter(p=>diffD(w,p.from)>=0&&diffD(p.to,w)>=0),a=fromISO(w),b=fromISO(addD(w,6));
weeks+=`<div class="plan-week${w===curW?' now':''}"><div class="pw-num"><b>Н${isoWeekNum(w)}</b><span>${a.getDate()} ${MON_S[a.getMonth()]} – ${b.getDate()} ${MON_S[b.getMonth()]}</span></div><div class="pw-bars">${covering.length?covering.map(p=>{const m=p.type==='module'?findM(p.moduleId):null;const title=esc(planTitle(p));const link=m?`<a class="pw-link" href="#/module/${m.id}">${title}</a>`:`<b class="pw-link">${title}</b>`;return`<div class="pw-bar pc-${planColor(p)}"><i data-lucide="${PLAN_TYPES[p.type].icon}"></i><div class="pw-main">${link}<span class="pw-type">${PLAN_TYPES[p.type].label}</span></div><span class="pw-acts"><button class="pw-act" data-action="plan-edit" data-id="${p.id}" title="Изменить период" aria-label="Изменить период"><i data-lucide="pencil"></i></button><button class="pw-act danger" data-action="plan-del" data-id="${p.id}" title="Удалить период" aria-label="Удалить период"><i data-lucide="trash-2"></i></button></span></div>`}).join(''):'<span class="pw-free">свободная неделя</span>'}</div></div>`;
}}
return`<div class="page"><a class="back-link" href="#/"><i data-lucide="arrow-left"></i>Главная</a><div class="page-head"><h1>Учебный план</h1><button class="btn btn-primary" data-action="plan-add"><i data-lucide="plus"></i>Период</button></div>${periods.length?`<div class="panel plan-timeline reveal">${weeks}</div><p class="hint" style="margin-top:10px">План не создаёт событий календаря.</p>`:`<div class="empty reveal"><i data-lucide="calendar-range"></i><p>Спланируйте семестр: модули, экзаменационные, конференц- и проектные недели.</p><button class="btn btn-primary" data-action="plan-add"><i data-lucide="plus"></i>Создать период</button></div>`}</div>`;
}
function weekRangeText(w){const a=fromISO(w),b=fromISO(addD(w,6));return`${a.getDate()} ${MONTHS_R[a.getMonth()]} — ${b.getDate()} ${MONTHS_R[b.getMonth()]}`}
function weekRangeLabel(w){return`Н${isoWeekNum(w)} ${weekRangeText(w)}`}
function weekPickHtml(meta){
const last=iso(new Date(meta.month.y,meta.month.m+1,0));
let w=weekStart(iso(new Date(meta.month.y,meta.month.m,1))),rows='';const tw=weekStart(today());
while(diffD(w,last)<=0){
const sel=w===meta.value,cur=w===tw;
rows+=`<button class="wp-row${sel?' sel':''}${cur?' cur':''}" data-action="wp-pick" data-week="${w}"><b>Н${isoWeekNum(w)}</b><span>${weekRangeText(w)}</span>${sel?'<i data-lucide="check"></i>':cur?'<em>тек.</em>':''}</button>`;
w=addD(w,7);
}
return`<div class="wp-inner"><div class="wp-head"><button class="icon-btn plain sm" data-action="wp-prev" aria-label="Предыдущий месяц"><i data-lucide="chevron-left"></i></button><span class="mc-title">${MONTHS[meta.month.m]} <em>${meta.month.y}</em></span><button class="icon-btn plain sm" data-action="wp-next" aria-label="Следующий месяц"><i data-lucide="chevron-right"></i></button></div>
<div class="wp-list">${rows}</div>
<div class="pop-foot"><span class="hint">Неделя · пн — вс</span><button class="btn btn-soft sm" data-action="wp-today">Текущая неделя</button></div></div>`;
}
function openPlanModal(id){
const p=id?state.plan.find(x=>x.id===id):null;
const draft=p?Object.assign({},p):{id:null,type:'module',moduleId:state.modules[0]?state.modules[0].id:'',title:'',from:weekStart(today()),to:weekStart(today())};
const pm=findM(draft.moduleId);
openModal(`<div class="modal-head"><h3>${p?'Изменить период':'Новый период'}</h3><button class="icon-btn plain sm" data-action="modal-close"><i data-lucide="x"></i></button></div><div class="modal-body"><div class="form-stack"><div><label class="lbl">Тип периода</label>${selectBtnHtml('plan-type-btn','plan-type',PLAN_TYPES[draft.type].icon,PLAN_TYPES[draft.type].label)}</div><div id="plan-mod-wrap" ${draft.type!=='module'?'hidden':''}><label class="lbl">Модуль</label>${selectBtnHtml('plan-mod-btn','plan-module',pm?pm.icon:'book',pm?pm.name:'Выберите модуль')}<p class="hint" style="margin-top:6px">Название подставится автоматически.</p></div><div id="plan-title-wrap" ${draft.type==='module'?'hidden':''}><label class="lbl">Название</label><input class="field" data-plan="title" value="${esc(draft.title)}" placeholder="Например: Защита проектов"></div><div class="wp-fields"><div><label class="lbl">Начальная неделя</label><button class="field wp-btn" data-action="wp-open" data-field="from"><i data-lucide="calendar-range"></i><span id="plan-from-lbl">${weekRangeLabel(weekStart(draft.from))}</span><i data-lucide="chevron-down" class="chev"></i></button></div><div><label class="lbl">Конечная неделя</label><button class="field wp-btn" data-action="wp-open" data-field="to"><i data-lucide="calendar-check"></i><span id="plan-to-lbl">${weekRangeLabel(weekStart(draft.to))}</span><i data-lucide="chevron-down" class="chev"></i></button></div></div><p class="hint">Начало — понедельник выбранной недели, конец — воскресенье.</p><div class="err-line" id="plan-err"></div></div></div><div class="modal-foot">${p?`<button class="btn btn-danger left" data-action="plan-del" data-id="${p.id}"><i data-lucide="trash-2"></i></button>`:''}<button class="btn btn-ghost" data-action="modal-close">Отмена</button><button class="btn btn-primary" data-action="plan-save"><i data-lucide="check"></i>Сохранить</button></div>`,{type:'plan',draft});
}
function overdueHtml(){
const od=[];state.modules.forEach(m=>m.disciplines.forEach(d=>d.items.forEach(i=>{if(i.dueDate&&diffD(i.dueDate,today())<0&&!itemDone(i))od.push({i,d,m,days:-diffD(i.dueDate,today())})})));
if(!od.length)return'';
od.sort((a,b)=>b.days-a.days);
return`<div class="overdue reveal${ui.overdueOpen?' open':''}"><div class="overdue-head"><span class="overdue-ic"><i data-lucide="alarm-clock"></i></span><b>Просроченные элементы — ${od.length}</b><button class="exp-btn" data-action="overdue-toggle"><i data-lucide="chevron-${ui.overdueOpen?'up':'down'}"></i>${ui.overdueOpen?'Свернуть':'Показать все'}</button></div>${ui.overdueOpen?`<div class="overdue-list">${od.map(x=>`<button class="overdue-row" data-action="journal-go" data-mid="${x.m.id}" data-did="${x.d.id}" data-iid="${x.i.id}"><span class="kind-chip ${x.i.type}">${x.i.type==='task'?'Задание':'Тема'}</span><span class="od-name">${esc(x.i.name)}</span><span class="od-sub hide-s">${esc(x.d.name)}</span><span class="od-days">${x.days} ${plural(x.days,['день','дня','дней'])}</span><i data-lucide="arrow-up-right"></i></button>`).join('')}</div>`:''}</div>`;
}
// #endregion
