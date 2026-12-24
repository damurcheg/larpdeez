'use strict';
/* ============================================================
   LARPDEEZ · inbox
   Входящие (разделы, перенос в курс, DnD), избранное с порядком,
   учебный план и week-picker.
   ============================================================ */

/* ---------- Входящие: разметка ---------- */
function ensureInbox(){
  if(!Array.isArray(state.inboxSections))state.inboxSections=[];
  const ids=new Set(state.inboxSections.map(s=>s.id));
  state.inbox.forEach(x=>{if(!x.sectionId||!ids.has(x.sectionId))x.sectionId=null});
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
  const secHtml=state.inboxSections.map(s=>{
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
<p class="hint fav-hint"><i data-lucide="move" style="width:13px;height:13px"></i>Перетаскивайте карточки за ручку — в разделы и обратно. «В модуль» переносит элемент в дисциплину.</p>
<div class="inb-root" id="inb-root">
${root.map(x=>inbSlot('',x.id)+inboxCardHtml(x)).join('')}
${inbSlot('','')}
${!root.length&&!state.inboxSections.length?'<div class="empty reveal"><i data-lucide="inbox"></i><p>Входящие пусты. Складывайте сюда материалы, чтобы рассортировать позже.</p><button class="btn btn-primary" data-action="inbox-add"><i data-lucide="plus"></i>Добавить</button></div>':''}
</div>
${secHtml}
</div>`;
}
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

/* ---------- Входящие: разделы ---------- */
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

/* ---------- Входящие: модалка материала ---------- */
function inbCritsHtml(cr){
  return(cr||[]).map((c,i)=>`<div class="sub-row"><span class="sub-num">Критерий ${i+1}</span><input class="field" data-inb-crit="${c.id}.text" value="${esc(c.text)}" placeholder="Формулировка…"><button class="icon-btn plain sm danger" data-action="inb-crit-del" data-id="${c.id}" aria-label="Удалить"><i data-lucide="trash-2"></i></button></div>`).join('');
}
function openInboxModal(id){
  const x=id?state.inbox.find(v=>v.id===id):null;
  const draft=x?JSON.parse(JSON.stringify(x)):{id:null,type:'topic',name:'',description:'',links:[],criteria:[]};
  if(!Array.isArray(draft.criteria))draft.criteria=[];
  openModal(`<div class="modal-head"><h3>${x?'Редактировать материал':'Новый материал'}</h3><button class="icon-btn plain sm" data-action="modal-close"><i data-lucide="x"></i></button></div><div class="modal-body"><div class="form-stack"><div><label class="lbl">Название</label><input class="field" data-inb="name" value="${esc(draft.name)}" data-autofocus placeholder="Что за материал?"></div><div><label class="lbl">Тип</label><div class="ics-modes"><button class="ics-mode${draft.type==='topic'?' sel':''}" data-action="inb-type" data-type="topic"><i data-lucide="book-open"></i>Тема</button><button class="ics-mode${draft.type==='task'?' sel':''}" data-action="inb-type" data-type="task"><i data-lucide="clipboard-list"></i>Задание</button></div></div><div><label class="lbl">Описание</label><textarea class="field" rows="3" data-inb="description">${esc(draft.description)}</textarea></div><div id="inb-crit-wrap" ${draft.type!=='task'?'hidden':''}><label class="lbl">Критерии оценивания</label><div class="sub-list" id="inb-crits">${inbCritsHtml(draft.criteria)}</div><button class="add-line" data-action="inb-crit-add" style="margin-top:8px"><i data-lucide="plus"></i>Добавить критерий</button><p class="hint" style="margin-top:8px">Каждый критерий оценивается от 1 до 5.</p></div><div><label class="lbl">Ссылки</label><div id="inb-links">${draftLinksHtml(draft.links,'data-inb-link')}</div><button class="add-line" data-action="inb-link-add" style="margin-top:8px"><i data-lucide="plus"></i>Добавить ссылку</button></div><div class="err-line" id="inb-err"></div></div></div><div class="modal-foot"><button class="btn btn-ghost" data-action="modal-close">Отмена</button><button class="btn btn-primary" data-action="inb-save"><i data-lucide="check"></i>Сохранить</button></div>`,{type:'inbox',draft},true);
}

/* ---------- Перенос материала в курс: дерево ---------- */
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
      if(dp){
        let html=inboxSlot(m.id,d.id,null,0),n=0;
        discEntries(d).forEach(e=>{
          if(e.kind==='section'){
            const sk=dk+'/'+e.s.id,so=st.open.has(sk);
            html+=`<div class="it-sec"><button class="it-row" data-action="inbox-toggle" data-key="${sk}"><i data-lucide="chevron-${so?'down':'right'}"></i><span class="sec-ic" style="width:26px;height:26px"><i data-lucide="folder"></i></span><b>${esc(e.s.name)}</b></button>`;
            if(so){
              let s=inboxSlot(m.id,d.id,e.s.id,0);
              e.items.forEach((i,j)=>{s+=`<div class="it-leaf"><i data-lucide="${i.type==='task'?'clipboard-list':'book-open'}"></i>${esc(i.name)}</div>`+inboxSlot(m.id,d.id,e.s.id,j+1)});
              html+=`<div class="it-children">${s}</div>`;
            }
            html+='</div>';
          }else{
            html+=`<div class="it-leaf"><i data-lucide="${e.i.type==='task'?'clipboard-list':'book-open'}"></i>${esc(e.i.name)}</div>`;
            n++;html+=inboxSlot(m.id,d.id,null,n);
          }
        });
        inner=`<div class="it-children it-disc">${html}</div>`;
      }
      return`<div class="it-node pc-${d.color}"><button class="it-row" data-action="inbox-toggle" data-key="${dk}"><i data-lucide="chevron-${dp?'down':'right'}"></i><span class="row-ic"><i data-lucide="${d.icon}"></i></span><b>${esc(d.name)}</b></button>${inner}</div>`;
    }).join('')}</div>`:''}</div>`;
  }).join('');
}
function refreshInboxTree(){
  const t=$('#inbox-tree');
  if(t){t.innerHTML=inboxTreeHtml();icons();bindInboxDnd()}
  const b=$('#inbox-save-btn');if(b)b.disabled=!ui.inboxSort.dest;
}
function bindInboxDnd(){
  const card=$('#inbox-drag-card');if(!card)return;
  card.ondragstart=e=>{try{e.dataTransfer.setData('text/plain','inbox')}catch{};document.body.classList.add('inbox-dragging')};
  card.ondragend=()=>document.body.classList.remove('inbox-dragging');
  const tree=$('#inbox-tree');if(!tree)return;
  tree.querySelectorAll('.inbox-slot').forEach(s=>{
    s.ondragover=e=>{e.preventDefault();s.classList.add('hover')};
    s.ondragleave=()=>s.classList.remove('hover');
    s.ondrop=e=>{e.preventDefault();ui.inboxSort.dest=s.dataset.dest;refreshInboxTree()};
  });
}

/* ---------- Избранное ---------- */
function favoritesPage(){
  const list=state.favorites.map(f=>({f,t:favTarget(f.key)})).filter(x=>x.t);
  return`<div class="page"><a class="back-link" href="#/"><i data-lucide="arrow-left"></i>Главная</a><div class="page-head"><div class="page-head-title"><h1>Избранное</h1><span class="count-badge">${list.length}</span></div></div>${list.length?`<p class="hint fav-hint"><i data-lucide="move" style="width:13px;height:13px"></i>Перетаскивайте карточки за ручку — порядок сохраняется.</p><div class="fav-grid" id="fav-grid">${list.map(({f,t},i)=>favCardHtml(f,t,i)).join('')}</div>`:`<div class="empty reveal"><i data-lucide="star"></i><p>Отмечайте звёздочкой модули, дисциплины, темы, задания, проекты и события — они соберутся здесь.</p></div>`}</div>`;
}
function favCardHtml(f,t,i){
  const open=ui.favExpand.has(f.key),big=t.kind==='module'||t.kind==='disc',proj=t.kind==='project';
  const g=t.kind==='task'&&t.criteria&&t.criteria.length?calcGrade(t.criteria,t.scores):null;
  const grip=`<button class="fav-grip" title="Перетащить, чтобы изменить порядок" aria-label="Переместить карточку"><i data-lucide="grip-vertical"></i></button>`;
  const go=t.kind==='event'
    ?`<button class="btn btn-soft sm" data-action="fav-go-event" data-eid="${t.eid}"><i data-lucide="arrow-up-right"></i>Открыть</button>`
    :`<a class="btn btn-soft sm" href="${t.href}" ${t.scroll?`data-action="fav-go" data-scroll="${t.scroll}"`:''}><i data-lucide="arrow-up-right"></i>Открыть</a>`;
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
}

/* ---------- Учебный план ---------- */
const PLAN_TYPES={
  module:{label:'Модуль',icon:'book',color:null},
  exam:{label:'Экзаменационная неделя',icon:'stamp',color:'wine'},
  conf:{label:'Конференц-неделя',icon:'users',color:'amber'},
  project:{label:'Проектная неделя',icon:'rocket',color:'azure'}
};
function planColor(p){return p.type==='module'?((findM(p.moduleId)||{}).color||'gray'):PLAN_TYPES[p.type].color}
function planTitle(p){return p.type==='module'?((findM(p.moduleId)||{}).name||'Модуль удалён'):(p.title||PLAN_TYPES[p.type].label)}
function planPage(){
  const periods=[...state.plan].sort((a,b)=>a.from<b.from?-1:1);let weeks='';
  if(periods.length){
    const from=periods[0].from,to=periods.reduce((a,p)=>p.to>a?p.to:a,periods[0].to),curW=weekStart(today());
    for(let w=from;diffD(w,to)<=0;w=addD(w,7)){
      const covering=periods.filter(p=>diffD(w,p.from)>=0&&diffD(p.to,w)>=0),a=fromISO(w),b=fromISO(addD(w,6));
      weeks+=`<div class="plan-week${w===curW?' now':''}"><div class="pw-num"><b>Н${isoWeekNum(w)}</b><span>${a.getDate()} ${MON_S[a.getMonth()]} – ${b.getDate()} ${MON_S[b.getMonth()]}</span></div><div class="pw-bars">${covering.length?covering.map(p=>{
        const m=p.type==='module'?findM(p.moduleId):null,title=esc(planTitle(p));
        const link=m?`<a class="pw-link" href="#/module/${m.id}">${title}</a>`:`<b class="pw-link">${title}</b>`;
        return`<div class="pw-bar pc-${planColor(p)}"><i data-lucide="${PLAN_TYPES[p.type].icon}"></i><div class="pw-main">${link}<span class="pw-type">${PLAN_TYPES[p.type].label}</span></div><span class="pw-acts"><button class="pw-act" data-action="plan-edit" data-id="${p.id}" title="Изменить период" aria-label="Изменить период"><i data-lucide="pencil"></i></button><button class="pw-act danger" data-action="plan-del" data-id="${p.id}" title="Удалить период" aria-label="Удалить период"><i data-lucide="trash-2"></i></button></span></div>`;
      }).join(''):'<span class="pw-free">свободная неделя</span>'}</div></div>`;
    }
  }
  return`<div class="page"><a class="back-link" href="#/"><i data-lucide="arrow-left"></i>Главная</a><div class="page-head"><h1>Учебный план</h1><button class="btn btn-primary" data-action="plan-add"><i data-lucide="plus"></i>Период</button></div>${periods.length?`<div class="panel plan-timeline reveal">${weeks}</div><p class="hint" style="margin-top:10px">Конференц-неделя — сдачи и экзамены. Проектная — работа над проектами и защита. План не создаёт событий календаря.</p>`:`<div class="empty reveal"><i data-lucide="calendar-range"></i><p>Спланируйте семестр: модули, экзаменационные, конференц- и проектные недели.</p><button class="btn btn-primary" data-action="plan-add"><i data-lucide="plus"></i>Создать период</button></div>`}</div>`;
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

/* ---------- Избранное: DnD-порядок ---------- */
let favDrag=null,favSuppress=false;
function favCleanup(){
  if(!favDrag)return;
  clearTimeout(favDrag.arm);
  if(favDrag.ghost)favDrag.ghost.remove();
  if(favDrag.card)favDrag.card.classList.remove('fav-src');
  document.querySelectorAll('.fav-drop-before,.fav-drop-after').forEach(el=>el.classList.remove('fav-drop-before','fav-drop-after'));
  document.body.classList.remove('fav-dragging');
  favDrag=null;
}
function favActivate(){
  const d=favDrag;if(!d||d.active)return;
  d.active=true;favSuppress=true;
  document.body.classList.add('fav-dragging');
  try{d.grip.setPointerCapture(d.pid)}catch{}
  const r=d.card.getBoundingClientRect();
  const gh=d.card.cloneNode(true);
  gh.classList.add('fav-ghost');gh.classList.remove('reveal');
  gh.style.width=r.width+'px';gh.style.left=r.left+'px';gh.style.top=r.top+'px';
  document.body.appendChild(gh);
  d.ghost=gh;d.gw=r.width;d.gh=r.height;
  d.card.classList.add('fav-src');
  if(d.touch&&navigator.vibrate)try{navigator.vibrate(15)}catch{}
}
function favTargetIndex(x,y){
  const cards=[...document.querySelectorAll('#fav-grid .fav-card')].filter(c=>c!==favDrag.card);
  let idx=cards.length;
  for(let i=0;i<cards.length;i++){
    const r=cards[i].getBoundingClientRect();
    if(y<r.top){idx=i;break}
    if(y<=r.bottom&&x<r.left+r.width/2){idx=i;break}
  }
  return{cards,idx};
}
document.addEventListener('pointerdown',e=>{
  if(route().name!=='favorites'||favDrag)return;
  const grip=e.target.closest('.fav-grip');if(!grip)return;
  const card=grip.closest('.fav-card');if(!card||!card.dataset.fkey)return;
  favDrag={key:card.dataset.fkey,card,grip,pid:e.pointerId,x0:e.clientX,y0:e.clientY,touch:e.pointerType==='touch',active:false,ghost:null,idx:-1};
  if(favDrag.touch)favDrag.arm=setTimeout(()=>{if(favDrag&&!favDrag.active)favActivate()},260);
},true);
document.addEventListener('pointermove',e=>{
  const d=favDrag;if(!d||e.pointerId!==d.pid)return;
  if(!d.active){
    const dist=Math.hypot(e.clientX-d.x0,e.clientY-d.y0);
    if(dist>(d.touch?8:5))favActivate();else return;
  }
  e.preventDefault();
  d.ghost.style.left=(e.clientX-d.gw/2)+'px';
  d.ghost.style.top=(e.clientY-d.gh/2)+'px';
  const{cards,idx}=favTargetIndex(e.clientX,e.clientY);
  d.idx=idx;
  document.querySelectorAll('.fav-drop-before,.fav-drop-after').forEach(el=>el.classList.remove('fav-drop-before','fav-drop-after'));
  if(!cards.length)return;
  if(idx<cards.length)cards[idx].classList.add('fav-drop-before');
  else cards[cards.length-1].classList.add('fav-drop-after');
});
document.addEventListener('pointerup',e=>{
  const d=favDrag;if(!d||e.pointerId!==d.pid)return;
  if(!d.active){favCleanup();return}
  const key=d.key,idx=d.idx;
  favCleanup();
  setTimeout(()=>{favSuppress=false},350);
  if(idx<0)return;
  const moved=state.favorites.find(f=>f.key===key);if(!moved)return;
  const keys=state.favorites.map(f=>f.key).filter(k=>k!==key);
  keys.splice(Math.min(idx,keys.length),0,key);
  state.favorites.sort((a,b)=>keys.indexOf(a.key)-keys.indexOf(b.key));
  save();render();
  toast('Порядок избранного сохранён',{type:'success',duration:2200});
});
document.addEventListener('pointercancel',()=>favCleanup());
document.addEventListener('click',e=>{if(favSuppress){favSuppress=false;e.stopPropagation();e.preventDefault()}},true);

/* ---------- Входящие: DnD между разделами ---------- */
let inbDrag=null;
function inbCleanup(){
  if(!inbDrag)return;
  clearTimeout(inbDrag.arm);
  if(inbDrag.ghost)inbDrag.ghost.remove();
  if(inbDrag.card)inbDrag.card.classList.remove('inb-src');
  document.querySelectorAll('.inb-slot.hover').forEach(el=>el.classList.remove('hover'));
  document.querySelectorAll('.inb-sec-head.drop-on').forEach(el=>el.classList.remove('drop-on'));
  document.body.classList.remove('inb-dragging');
  inbDrag=null;
}
function inbActivate(){
  const d=inbDrag;if(!d||d.active)return;
  d.active=true;document.body.classList.add('inb-dragging');
  try{d.grip.setPointerCapture(d.pid)}catch{}
  const r=d.card.getBoundingClientRect();
  const g=d.card.cloneNode(true);g.classList.add('inb-ghost');g.style.width=Math.min(r.width,340)+'px';
  document.body.appendChild(g);d.ghost=g;d.gw=Math.min(r.width,340);
  d.card.classList.add('inb-src');
  if(d.touch&&navigator.vibrate)try{navigator.vibrate(15)}catch{}
}
document.addEventListener('pointerdown',e=>{
  if(route().name!=='inbox'||inbDrag)return;
  const grip=e.target.closest('.inb-grip');if(!grip)return;
  const card=grip.closest('.inbox-card');if(!card)return;
  inbDrag={id:grip.dataset.inbid,card,grip,pid:e.pointerId,x0:e.clientX,y0:e.clientY,touch:e.pointerType==='touch',active:false,dest:null};
  if(inbDrag.touch)inbDrag.arm=setTimeout(()=>{if(inbDrag&&!inbDrag.active)inbActivate()},260);
},true);
document.addEventListener('pointermove',e=>{
  const d=inbDrag;if(!d||e.pointerId!==d.pid)return;
  if(!d.active){
    const dist=Math.hypot(e.clientX-d.x0,e.clientY-d.y0);
    if(d.touch){if(dist>10)inbCleanup();return}
    if(dist>5)inbActivate();else return;
  }
  e.preventDefault();
  d.ghost.style.left=(e.clientX-d.gw/2)+'px';
  d.ghost.style.top=(e.clientY-24)+'px';
  if(e.clientY<90)scrollBy(0,-10);else if(e.clientY>innerHeight-70)scrollBy(0,10);
  document.querySelectorAll('.inb-slot.hover').forEach(el=>el.classList.remove('hover'));
  document.querySelectorAll('.inb-sec-head.drop-on').forEach(el=>el.classList.remove('drop-on'));
  d.dest=null;
  const els=document.elementsFromPoint(e.clientX,e.clientY);
  const slot=els.find(el=>el.classList&&el.classList.contains('inb-slot'));
  if(slot){slot.classList.add('hover');d.dest={sec:slot.dataset.inbsec||null,before:slot.dataset.inbbefore||null};return}
  const head=els.find(el=>el.classList&&el.classList.contains('inb-sec-head'));
  if(head){head.classList.add('drop-on');d.dest={sec:head.dataset.inbsec||null,before:null}}
});
document.addEventListener('pointerup',e=>{
  const d=inbDrag;if(!d||e.pointerId!==d.pid)return;
  const dest=d.active?d.dest:null,id=d.id;
  inbCleanup();
  if(dest)inboxMove(id,dest.sec,dest.before);
});
document.addEventListener('pointercancel',()=>inbCleanup());

/* ---------- Действия: входящие ---------- */
act('inbox-add',()=>openInboxModal());
act('inbox-edit',(btn,ds)=>openInboxModal(ds.id));
act('inb-type',(btn,ds)=>{
  if(!modalCtx||modalCtx.type!=='inbox')return;
  modalCtx.draft.type=ds.type;
  document.querySelectorAll('[data-action="inb-type"]').forEach(b=>b.classList.toggle('sel',b.dataset.type===ds.type));
  const cw=$('#inb-crit-wrap');if(cw)cw.hidden=ds.type!=='task';
});
act('inb-link-add',()=>{
  if(!modalCtx||modalCtx.type!=='inbox')return;
  modalCtx.draft.links.push({id:uid(),url:'',label:''});
  $('#inb-links').innerHTML=draftLinksHtml(modalCtx.draft.links,'data-inb-link');icons();
});
act('inb-link-del',(btn,ds)=>{
  if(!modalCtx||modalCtx.type!=='inbox')return;
  modalCtx.draft.links=modalCtx.draft.links.filter(x=>x.id!==ds.id);
  $('#inb-links').innerHTML=draftLinksHtml(modalCtx.draft.links,'data-inb-link');icons();
});
act('inb-crit-add',()=>{
  if(!modalCtx||modalCtx.type!=='inbox')return;
  modalCtx.draft.criteria.push({id:uid(),text:''});
  $('#inb-crits').innerHTML=inbCritsHtml(modalCtx.draft.criteria);icons();
  const inp=$('#inb-crits').querySelector('.sub-row:last-child input');if(inp)inp.focus();
});
act('inb-crit-del',(btn,ds)=>{
  if(!modalCtx||modalCtx.type!=='inbox')return;
  modalCtx.draft.criteria=modalCtx.draft.criteria.filter(x=>x.id!==ds.id);
  $('#inb-crits').innerHTML=inbCritsHtml(modalCtx.draft.criteria);icons();
});
act('inb-save',()=>{
  const c=modalCtx;if(!c||c.type!=='inbox')return;
  const dr=c.draft;
  if(!dr.name.trim()){const er=$('#inb-err');if(er){er.textContent='Введите название';er.classList.add('show')}return}
  dr.links=dr.links.filter(l=>l.url.trim());
  dr.criteria=(dr.criteria||[]).filter(x=>x.text.trim());
  if(dr.type!=='task')dr.criteria=[];
  if(dr.id){const ix=state.inbox.findIndex(x=>x.id===dr.id);if(ix>=0)state.inbox[ix]=Object.assign({},state.inbox[ix],dr,{name:dr.name.trim()})}
  else state.inbox.unshift({id:uid(),type:dr.type,name:dr.name.trim(),description:dr.description,links:dr.links,criteria:dr.criteria,createdAt:Date.now(),sectionId:null});
  save();closeModal();render();toast('Материал сохранён во входящих',{type:'success'});
});
act('inbox-del',(btn,ds)=>{
  const x=state.inbox.find(v=>v.id===ds.id);if(!x)return;
  openConfirm('Удалить материал?',`«${x.name}» будет удалён без возможности восстановления.`,()=>{
    state.inbox=state.inbox.filter(v=>v.id!==x.id);save();render();toast('Материал удалён',{type:'info'});
  },'Удалить навсегда');
});
act('inbox-sort',(btn,ds)=>{
  const x=state.inbox.find(v=>v.id===ds.id);if(!x)return;
  ui.inboxSort={id:x.id,dest:null,open:new Set(state.modules.map(m=>m.id))};
  openModal(`<div class="modal-head"><h3>Куда положить?</h3><button class="icon-btn plain sm" data-action="modal-close"><i data-lucide="x"></i></button></div><div class="modal-body"><div class="inbox-drag-card" draggable="true" id="inbox-drag-card"><i data-lucide="${x.type==='task'?'clipboard-list':'book-open'}"></i><div><span class="kind-chip ${x.type}">${x.type==='task'?'Задание':'Тема'}</span><b>${esc(x.name)}</b></div></div><p class="hint" style="margin:10px 0">Перетащите карточку на линию вставки или нажмите на нужное место. Порядок существующих элементов не меняется.</p><div class="inbox-tree" id="inbox-tree"></div></div><div class="modal-foot"><button class="btn btn-ghost" data-action="modal-close">Отмена</button><button class="btn btn-primary" id="inbox-save-btn" data-action="inbox-place" disabled><i data-lucide="check"></i>Сохранить</button></div>`,{type:'inboxsort'},true);
  refreshInboxTree();
});
act('inbox-toggle',(btn,ds)=>{
  const st=ui.inboxSort;if(!st)return;
  st.open.has(ds.key)?st.open.delete(ds.key):st.open.add(ds.key);
  refreshInboxTree();
});
act('inbox-slot',(btn,ds)=>{if(!ui.inboxSort)return;ui.inboxSort.dest=ds.dest;refreshInboxTree()});
act('inbox-place',()=>{
  const st=ui.inboxSort;if(!st||!st.dest)return;
  const x=state.inbox.find(v=>v.id===st.id);if(!x)return;
  const parts=st.dest.split('|'),mid=parts[0],did=parts[1],sid=parts[2],idx=+parts[3];
  const dd=findD(findM(mid),did);if(!dd)return;
  const ni=normItem({id:uid(),type:x.type,name:x.name,description:x.description,links:x.links,criteria:x.criteria||[]});
  dd.items.push(ni);
  if(sid){const sec=dd.sections.find(s=>s.id===sid);if(sec)sec.items.splice(idx,0,ni.id)}
  else dd.layout.splice(idx,0,{kind:'item',id:ni.id});
  ni.sectionId=sid||null;
  state.inbox=state.inbox.filter(v=>v.id!==x.id);
  save();closeModal();render();
  toast(`«${x.name}» добавлен в «${dd.name}»`,{type:'success',action:{label:'Открыть',fn(){ui.scrollSel='#item-'+ni.id;goHash(`#/module/${mid}/discipline/${did}`)}}});
});
act('inbsec-add',()=>openInboxSectionModal());
act('inbsec-edit',(btn,ds)=>openInboxSectionModal(ds.id));
act('inbsec-save',(btn,ds)=>{
  ensureInbox();
  const inp=$('#inbsec-name'),v=inp?inp.value.trim():'';
  if(!v){const er=$('#inbsec-err');if(er){er.textContent='Введите название';er.classList.add('show')}return}
  if(ds.id){const s=state.inboxSections.find(x=>x.id===ds.id);if(s)s.name=v}
  else state.inboxSections.push({id:uid(),name:v});
  save();closeModal();render();
});
act('inbsec-del',(btn,ds)=>{
  const s=state.inboxSections.find(x=>x.id===ds.id);if(!s)return;
  openConfirm('Удалить раздел?',`Раздел «${s.name}» будет удалён. Его элементы вернутся в общий список входящих.`,()=>{
    mutate(()=>{
      state.inbox.forEach(x=>{if(x.sectionId===s.id)x.sectionId=null});
      state.inboxSections=state.inboxSections.filter(x=>x.id!==s.id);
    },'Раздел удалён');
  });
});
act('inbsec-move',(btn,ds)=>openInboxSectionMove(ds.id));
act('inbsec-dest',(btn,ds)=>{closeModal();inboxSectionTransfer(ds.id,ds.mid,ds.did)});

/* ---------- Действия: избранное ---------- */
act('fav-expand',(btn,ds)=>{ui.favExpand.has(ds.key)?ui.favExpand.delete(ds.key):ui.favExpand.add(ds.key);render()});
act('fav-go',(btn,ds)=>{ui.scrollSel=ds.scroll});
act('fav-go-event',(btn,ds)=>{
  const ev=state.events.find(x=>x.id===ds.eid);if(!ev)return;
  ui.weekAnchor=weekStart(ev.date);ui.calDay=ev.date;goHash('#/calendar');
});

/* ---------- Действия: учебный план и week-picker ---------- */
act('plan-add',()=>openPlanModal());
act('plan-edit',(btn,ds)=>openPlanModal(ds.id));
act('plan-save',()=>{
  const c=modalCtx;if(!c||c.type!=='plan')return;
  const dr=c.draft;
  if(dr.type==='module'&&!findM(dr.moduleId)){const er=$('#plan-err');if(er){er.textContent='Выберите модуль';er.classList.add('show')}return}
  let from=weekStart(dr.from),to=weekStart(dr.to);
  if(diffD(to,from)<0){const t=from;from=to;to=t}
  const np={id:dr.id||uid(),type:dr.type,moduleId:dr.type==='module'?dr.moduleId:null,title:dr.title,from,to};
  if(dr.id){const ix=state.plan.findIndex(x=>x.id===dr.id);if(ix>=0)state.plan[ix]=np}else state.plan.push(np);
  save();closeModal();render();toast('Период сохранён',{type:'success'});
});
act('plan-del',(btn,ds)=>{
  const p=state.plan.find(x=>x.id===ds.id);if(!p)return;
  closeModal();mutate(()=>{state.plan=state.plan.filter(x=>x.id!==p.id)},'Период удалён');
});
act('wp-open',(btn,ds)=>{
  if(pop&&pop.anchor===btn){closePopover();return}
  if(!modalCtx||modalCtx.type!=='plan')return;
  const v=modalCtx.draft[ds.field],w=weekStart(validISO(v)?v:today());
  const mo={y:fromISO(w).getFullYear(),m:fromISO(w).getMonth()};
  openPopover(btn,weekPickHtml({month:mo,value:w}),'wp-pop',{type:'weekpick',field:ds.field,month:mo,value:w});
});
act('wp-prev',()=>{
  if(!pop||pop.meta.type!=='weekpick')return;
  const mo=pop.meta.month;mo.m--;if(mo.m<0){mo.m=11;mo.y--}
  refreshPopover(weekPickHtml(pop.meta));
});
act('wp-next',()=>{
  if(!pop||pop.meta.type!=='weekpick')return;
  const mo=pop.meta.month;mo.m++;if(mo.m>11){mo.m=0;mo.y++}
  refreshPopover(weekPickHtml(pop.meta));
});
function wpApply(w){
  if(!pop||pop.meta.type!=='weekpick')return;
  const meta=pop.meta;closePopover();
  if(modalCtx&&modalCtx.type==='plan'){
    modalCtx.draft[meta.field]=w;
    const lbl=$(meta.field==='from'?'#plan-from-lbl':'#plan-to-lbl');
    if(lbl)lbl.textContent=weekRangeLabel(w);
  }
}
act('wp-pick',(btn,ds)=>wpApply(ds.week));
act('wp-today',()=>wpApply(weekStart(today())));