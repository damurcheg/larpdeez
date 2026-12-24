'use strict';
/* ---------- Поповеры ---------- */
let pop=null;
function closePopover(){
  if(pop){pop.el.remove();pop=null}
  const s=$('#menu-scrim');
  if(s&&!s.dataset.closing){s.dataset.closing='1';s.classList.remove('on');setTimeout(()=>s.remove(),180)}
  const b=$('#menu-btn');if(b)b.setAttribute('aria-expanded','false');
}
function openPopover(anchor,html,cls,meta){
  closePopover();
  const el=document.createElement('div');el.className='popover '+(cls||'');el.innerHTML=html;
  document.body.appendChild(el);pop={el,anchor,meta:meta||{}};
  icons();positionPopover();requestAnimationFrame(()=>el.classList.add('open'));
}
function positionPopover(){
  if(!pop)return;
  if(pop.el.classList.contains('wp-pop'))return;
  const r=pop.anchor.getBoundingClientRect(),el=pop.el;
  const w=el.offsetWidth,h=el.offsetHeight;
  let x=clamp(r.left,10,innerWidth-w-10),y=r.bottom+8;
  if(y+h>innerHeight-10)y=Math.max(10,r.top-h-8);
  el.style.left=x+'px';el.style.top=y+'px';
}
function refreshPopover(html){if(!pop)return;pop.el.innerHTML=html;icons();positionPopover()}
document.addEventListener('pointerdown',e=>{
  if(!pop)return;
  if(pop.el.classList.contains('wp-pop')){if(e.target===pop.el)closePopover();return}
  if(!pop.el.contains(e.target)&&!pop.anchor.contains(e.target))closePopover();
},true);
addEventListener('scroll',e=>{if(pop&&!(e.target instanceof Node&&pop.el.contains(e.target)))closePopover()},true);
addEventListener('resize',()=>closePopover());

/* ---------- Модалки ---------- */
let modalCtx=null;
function openModal(html,ctx,wide){
  closePopover();modalCtx=ctx;
  const root=$('#modal-root');
  root.innerHTML=`<div class="modal-overlay" data-action="modal-overlay"><div class="modal${wide?' wide':''}" role="dialog" aria-modal="true">${html}</div></div>`;
  icons();document.body.classList.add('no-scroll');
  requestAnimationFrame(()=>{const o=root.firstElementChild;if(o)o.classList.add('open')});
  const f=root.querySelector('[data-autofocus]');if(f)setTimeout(()=>f.focus(),80);
}
function closeModal(){
  const root=$('#modal-root'),o=root.firstElementChild;
  modalCtx=null;if(!o)return;
  o.classList.remove('open');
  setTimeout(()=>{root.innerHTML='';document.body.classList.remove('no-scroll')},180);
}
function openConfirm(title,text,fn,okLabel='Удалить'){
  openModal(`<div class="modal-head"><h3>${esc(title)}</h3><button class="icon-btn plain sm" data-action="modal-close" aria-label="Закрыть"><i data-lucide="x"></i></button></div>
<div class="modal-body"><p style="color:var(--ink2);font-size:14px">${esc(text)}</p></div>
<div class="modal-foot"><button class="btn btn-ghost" data-action="modal-close">Отмена</button><button class="btn btn-danger" data-action="modal-ok" style="background:var(--danger-bg)">${esc(okLabel)}</button></div>`,{type:'confirm',fn});
}
act('modal-close',()=>closeModal());
act('modal-overlay',(btn,ds,e)=>{if(e.target===btn)closeModal()});
act('modal-ok',()=>{const c=modalCtx;closeModal();if(c&&c.fn)c.fn()});

/* ---------- Тосты и конфетти ---------- */
function toast(msg,{type='info',action=null,duration=4200}={}){
  const el=document.createElement('div');el.className=`toast t-${type}`;
  const ic=type==='success'?'circle-check':type==='error'?'triangle-alert':'info';
  el.innerHTML=`<i data-lucide="${ic}"></i><span>${esc(msg)}</span>${action?`<button class="toast-act">${esc(action.label)}</button>`:''}<button class="toast-x" aria-label="Закрыть"><i data-lucide="x"></i></button>`;
  $('#toasts').appendChild(el);icons();
  requestAnimationFrame(()=>el.classList.add('show'));
  const kill=()=>{el.classList.remove('show');setTimeout(()=>el.remove(),260)};
  const tm=setTimeout(kill,duration);
  el.querySelector('.toast-x').onclick=()=>{clearTimeout(tm);kill()};
  if(action)el.querySelector('.toast-act').onclick=()=>{clearTimeout(tm);kill();action.fn()};
}
function confetti(x=innerWidth/2,y=innerHeight*.3){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const c=document.createElement('canvas');c.className='confetti';c.width=innerWidth;c.height=innerHeight;document.body.appendChild(c);
  const ctx=c.getContext('2d'),p=accentPal();
  const cols=[p.a,'#E68150','#7C94E9','#DF77AC','#DBAF3D','#67B57B'];
  const ps=Array.from({length:64},()=>({x,y,vx:(Math.random()-.5)*10,vy:-Math.random()*9-3,s:Math.random()*6+4,r:Math.random()*Math.PI,vr:(Math.random()-.5)*.3,c:cols[Math.random()*cols.length|0],l:70+Math.random()*30}));
  let f=0;
  (function tick(){ctx.clearRect(0,0,c.width,c.height);let alive=false;
    for(const q of ps){if(q.l<=0)continue;alive=true;q.l--;q.x+=q.vx;q.y+=q.vy;q.vy+=.28;q.r+=q.vr;
      ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.r);ctx.globalAlpha=Math.min(1,q.l/30);ctx.fillStyle=q.c;ctx.fillRect(-q.s/2,-q.s/2,q.s,q.s*.62);ctx.restore()}
    if(alive&&f++<170)requestAnimationFrame(tick);else c.remove()})();
}

/* ---------- Подсказки ---------- */
function showTip(html,x,y){
  let t=$('#float-tip');if(!t){t=document.createElement('div');t.id='float-tip';document.body.appendChild(t)}
  t.innerHTML=html;t.classList.add('on');
  const w=t.offsetWidth,h=t.offsetHeight;
  t.style.left=clamp(x+14,8,innerWidth-w-8)+'px';
  t.style.top=(y-h-12<8?y+18:y-h-12)+'px';
}
function hideTip(){const t=$('#float-tip');if(t)t.classList.remove('on')}
document.addEventListener('pointerover',e=>{const el=e.target.closest('[data-tip]');if(el)showTip(el.dataset.tip,e.clientX,e.clientY)});
document.addEventListener('pointermove',e=>{const el=e.target.closest('[data-tip]');if(el)showTip(el.dataset.tip,e.clientX,e.clientY);else hideTip()});
document.addEventListener('pointerout',e=>{if(e.target.closest('[data-tip]'))hideTip()});
addEventListener('scroll',hideTip,true);

/* ---------- Общие компоненты разметки ---------- */
function themeBtn(extra){return`<button class="icon-btn theme-toggle${extra?' '+extra:''}" data-action="theme" title="Тема" aria-label="Переключить тему"><i data-lucide="${state.theme==='dark'?'sun':'moon'}"></i></button>`}
function letterChip(g){const l=letterOf(g);return`<span class="letter lt-${l}">${l}</span>`}
function swatchRow(kind,ids,current){
  return`<div class="swatches" role="radiogroup" aria-label="Цвет">${Object.keys(COLORS).map(c=>`<button class="swatch pc-${c}${c===current?' sel':''}" data-action="set-color" data-kind="${kind}" ${ids} data-color="${c}" title="${COLORS[c]}" aria-label="${COLORS[c]}"></button>`).join('')}</div>`;
}
function accentOptions(){
  const cur=state.course.accent||'yellow';
  return`<div class="accent-options">${Object.entries(ACCENTS).map(([k,v])=>`<button class="accent-opt${k===cur?' sel':''}" data-action="set-accent" data-accent="${k}"><span class="dot" style="background:linear-gradient(135deg,${v.a},${v.b})"></span>${v.name}<span class="check"><i data-lucide="check"></i></span></button>`).join('')}</div>`;
}
function miniCal(month,{marks,sel,prefix,counts}){
  marks=marks||new Set();counts=counts||new Map();
  const first=new Date(month.y,month.m,1),start=(first.getDay()+6)%7,days=new Date(month.y,month.m+1,0).getDate(),t=today();
  let cells='';
  for(let i=0;i<start;i++)cells+='<span class="mc-cell"></span>';
  for(let d=1;d<=days;d++){
    const ds=iso(new Date(month.y,month.m,d));
    const cls=['mc-cell'];if(marks.has(ds))cls.push('series');if(ds===t)cls.push('today');if(ds===sel)cls.push('sel');
    const n=counts.get(ds)||0;
    const dots=n>0?`<span class="mc-dots">${Array.from({length:Math.min(n,3)},()=>'<i class="mc-ev"></i>').join('')}${n>3?'<i class="mc-more">+</i>':''}</span>`:'';
    cells+=`<button class="${cls.join(' ')}" data-action="${prefix}-pick" data-date="${ds}"><span class="mc-num">${d}</span>${dots}</button>`;
  }
  return`<div class="mini-cal"><div class="mc-head"><button class="icon-btn plain sm" data-action="${prefix}-prev" aria-label="Предыдущий месяц"><i data-lucide="chevron-left"></i></button><span class="mc-title">${MONTHS[month.m]} <em>${month.y}</em></span><button class="icon-btn plain sm" data-action="${prefix}-next" aria-label="Следующий месяц"><i data-lucide="chevron-right"></i></button></div><div class="mc-grid mc-wd">${WD.map(w=>`<span>${w}</span>`).join('')}</div><div class="mc-grid">${cells}</div></div>`;
}
function linkChip(l){
  const label=l.label||hostOf(l.url)||'Ссылка';
  return`<a class="link-chip" href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener noreferrer" title="${esc(l.url)}"><i data-lucide="link-2"></i><span>${esc(label)}</span><i data-lucide="arrow-up-right"></i></a>`;
}
function dueChip(kind,ids,date,done){
  const over=date&&diffD(date,today())<0&&!done;
  return`<button class="due-chip${date?' set':''}${over?' over':''}" data-action="open-date" data-kind="${kind}" ${ids} title="${date?fmtLong(date)+(over?' · просрочено':''):'Назначить дату'}"><i data-lucide="${over?'alarm-clock':'calendar'}"></i>${date?dayLabel(date):'дата'}</button>`;
}
function timeChip(ids,date,time,end){
  const label=time?(end?time+'–'+end:time):'время';
  return`<button class="time-chip${time?' set':''}" data-action="open-time" ${ids} ${date?'':'disabled'} title="${date?(time?'Изменить время':'Добавить время'):'Сначала назначьте дату'}"><i data-lucide="clock"></i>${label}</button>`;
}
function gradeChipBtn(g,kind,ids){
  return`<button class="grade-chip" data-action="open-grade" data-kind="${kind}" ${ids} title="${g.g.toFixed(1)} · ${g.pct}% · изменить">${letterChip(g.g)}<span class="g-val">${g.g.toFixed(1)}</span></button>`;
}
function arrows(list,ids,id,idx,len){
  return`<span class="row-arrows"><button data-action="move" data-list="${list}" ${ids} data-id="${id}" data-dir="-1" ${idx===0?'disabled':''} aria-label="Вверх"><i data-lucide="chevron-up"></i></button><button data-action="move" data-list="${list}" ${ids} data-id="${id}" data-dir="1" ${idx===len-1?'disabled':''} aria-label="Вниз"><i data-lucide="chevron-down"></i></button></span>`;
}
function linksEditor(items,path,addAct,delAct,bindKind){
  return`<div class="sub-list">${items.map((l,i)=>`<div class="sub-row two"><span class="sub-num">Ссылка ${i+1}</span><input class="field" data-bind="${bindKind}.${path}.${l.id}.url" value="${esc(l.url)}" placeholder="https://…" inputmode="url"><input class="field" data-bind="${bindKind}.${path}.${l.id}.label" value="${esc(l.label)}" placeholder="Подпись"><button class="icon-btn plain sm danger" data-action="${delAct}" data-path="${path}" data-id="${l.id}" aria-label="Удалить ссылку"><i data-lucide="trash-2"></i></button></div>`).join('')}<button class="add-line" data-action="${addAct}" data-path="${path}"><i data-lucide="plus"></i>Добавить ссылку</button></div>`;
}
function textListEditor(items,path,addAct,delAct,label,bindKind){
  return`<div class="sub-list">${items.map((c,i)=>`<div class="sub-row"><span class="sub-num">${label} ${i+1}</span><input class="field" data-bind="${bindKind}.${path}.${c.id}.text" value="${esc(c.text)}" placeholder="Формулировка…"><button class="icon-btn plain sm danger" data-action="${delAct}" data-path="${path}" data-id="${c.id}" aria-label="Удалить"><i data-lucide="trash-2"></i></button></div>`).join('')}<button class="add-line" data-action="${addAct}" data-path="${path}"><i data-lucide="plus"></i>Добавить</button></div>`;
}
function draftLinksHtml(links,attr){
  return links.map(l=>`<div class="sub-row two" style="margin-bottom:8px"><input class="field" ${attr}="${l.id}.url" value="${esc(l.url)}" placeholder="https://…" inputmode="url"><input class="field" ${attr}="${l.id}.label" value="${esc(l.label)}" placeholder="Подпись"><button class="icon-btn plain sm danger" data-action="${attr==='data-evlink'?'evlink-del':'inb-link-del'}" data-id="${l.id}"><i data-lucide="trash-2"></i></button></div>`).join('');
}
function modTagsHtml(m){
  return m.compTags.map(id=>state.competencies.find(c=>c.id===id)).filter(Boolean).map(c=>`<span class="chip pc-${c.color}"><i data-lucide="${c.icon||'gem'}"></i>${esc(c.name)}</span>`).join('')+m.tags.map(t=>`<span class="chip">${esc(t)}</span>`).join('');
}

/* ---------- Пикер иконок: вся библиотека Lucide ---------- */
function iconCountHtml(q){
  const total=iconCatalog().length,n=iconEntries(q).length;
  return q?`<span>найдено <b>${n}</b> из ${total}</span><span>Lucide</span>`:`<span>всего <b>${total}</b></span><span>Lucide</span>`;
}
function iconGridHtml(filter,current,shown){
  const list=iconEntries(filter),lim=shown||ICON_PAGE;
  if(!list.length)return`<div class="hint" style="grid-column:1/-1;padding:12px;text-align:center">Ничего не найдено</div>`;
  const btns=list.slice(0,lim).map(([n,l])=>`<button data-action="pp-icon" data-icon="${n}" class="${n===current?'sel':''}" title="${esc(l)}" aria-label="${esc(l)}"><i data-lucide="${n}"></i></button>`).join('');
  const more=list.length>lim?`<button class="icon-more" data-action="icon-more">Ещё ${Math.min(ICON_PAGE,list.length-lim)} · показано ${lim} из ${list.length}</button>`:'';
  return btns+more;
}
function iconPickerHtml(current,colorHtml){
  return (colorHtml||'')+`<input class="field" id="icon-filter" placeholder="Поиск иконки…" autocomplete="off"${colorHtml?' style="margin-top:10px"':''}>
<div class="icon-count" id="icon-count">${iconCountHtml('')}</div>
<div id="icon-grid">${iconGridHtml('',current,ICON_PAGE)}</div>`;
}
function refreshIconPicker(q){
  if(!pop)return;
  pop.meta.shown=ICON_PAGE;
  const c=$('#icon-count'),g=$('#icon-grid');
  if(c)c.innerHTML=iconCountHtml(q);
  if(g)g.innerHTML=iconGridHtml(q,pop.meta.current,pop.meta.shown);
  icons();
}
act('icon-more',()=>{
  if(!pop)return;
  pop.meta.shown=(pop.meta.shown||ICON_PAGE)+ICON_PAGE;
  const q=($('#icon-filter')||{}).value||'';
  const g=$('#icon-grid');if(g)g.innerHTML=iconGridHtml(q,pop.meta.current,pop.meta.shown);
  icons();
});

/* ---------- Аватар ---------- */
function readAvatar(file){return new Promise((res,rej)=>{
  if(!file||!/^image\//.test(file.type))return rej(new Error('Нужен файл изображения'));
  const img=new Image(),url=URL.createObjectURL(file);
  img.onload=()=>{const s=128,c=document.createElement('canvas');c.width=c.height=s;const r=Math.max(s/img.width,s/img.height);c.getContext('2d').drawImage(img,(s-img.width*r)/2,(s-img.height*r)/2,img.width*r,img.height*r);URL.revokeObjectURL(url);res(c.toDataURL('image/jpeg',.82))};
  img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error('Не удалось прочитать изображение'))};
  img.src=url})}
function avatarHtml(size,cls){
  const p=state.profile,initials=(p.name||'Студент').trim().split(/\s+/).slice(0,2).map(w=>w[0].toUpperCase()).join('');
  return p.avatar?`<img class="avatar ${cls||''}" style="width:${size}px;height:${size}px" src="${p.avatar}" alt="">`:`<span class="avatar avatar-ph ${cls||''}" style="width:${size}px;height:${size}px;font-size:${Math.round(size*.36)}px">${esc(initials)}</span>`;
}
act('avatar-upload',()=>{const f=$('#avatar-file');if(f)f.click()});
act('avatar-remove',()=>{state.profile.avatar='';save();render()});

/* ---------- Избранное ---------- */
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
function favBtn(key,cls){
  const on=isFav(key),t=favTarget(key),pc=t&&t.color?' pc-'+t.color:'';
  return`<button class="icon-btn sm fav-btn${on?' fav-on':''}${pc} ${cls||''}" data-action="fav-toggle" data-key="${key}" title="${on?'Убрать из избранного':'В избранное'}" aria-pressed="${on}"><i data-lucide="star"></i></button>`;
}
act('fav-toggle',(btn,ds)=>{
  const k=ds.key,ix=state.favorites.findIndex(f=>f.key===k);
  if(ix>=0){state.favorites.splice(ix,1);toast('Убрано из избранного',{type:'info'})}
  else{state.favorites.unshift({key:k,addedAt:Date.now()});toast('Добавлено в избранное',{type:'success'})}
  save();render();refreshEntryModal();
});

/* ---------- Шапка ---------- */
function menuBtn(){return`<button class="icon-btn m-only" id="menu-btn" data-action="menu" title="Меню" aria-label="Меню" aria-haspopup="true" aria-expanded="false"><i data-lucide="menu"></i></button>`}
function renderHeader(){
  const r=route(),ed=r.name.startsWith('edit');
  const narrow=['editCourse','editModule','editDisc','disc'].includes(r.name);
  $('#topbar-bar').classList.toggle('narrow',narrow);
  $('#foot').classList.toggle('narrow',narrow);
  $('#foot').hidden=r.name==='calendar'&&matchMedia('(max-width:760px)').matches;
  const g=gpa();
  $('#bar-actions').innerHTML=ed
    ?`${sessPillHtml()}<a class="btn btn-soft" href="#/"><i data-lucide="log-out"></i><span class="hide-s">Выйти из редактора</span></a>${themeBtn('hide-s')}${menuBtn()}`
    :`${sessPillHtml()}<a class="gpa-pill" href="#/passport" title="Образовательный паспорт"><span class="gpa-label">GPA</span><b>${g?g.toFixed(1):'—'}</b>${g?letterChip(g):''}</a>
<a class="icon-btn hide-s${r.name==='calendar'?' active':''}" href="#/calendar" title="Календарь" aria-label="Календарь"><i data-lucide="calendar-days"></i></a>
<a class="icon-btn hide-s${r.name==='favorites'?' active':''}" href="#/favorites" title="Избранное" aria-label="Избранное"><i data-lucide="star"></i></a>
<a class="icon-btn hide-s" href="#/editor" title="Редактор курса" aria-label="Редактор курса"><i data-lucide="settings-2"></i></a>${themeBtn('hide-s')}${menuBtn()}`;
  icons();sessTickFn();
}
act('theme',()=>{closePopover();state.theme=state.theme==='dark'?'light':'dark';applyTheme();save();renderHeader()});

/* ---------- Пикеры даты и времени ---------- */
function datePopHtml(meta){
  return miniCal(meta.month,{sel:meta.value,prefix:'pp'})+`<div class="pop-foot"><span style="display:flex;gap:6px"><button class="btn btn-ghost sm" data-action="pp-today">Сегодня</button><button class="btn btn-ghost sm" data-action="pp-tomorrow">Завтра</button></span>${meta.value?'<button class="btn btn-ghost sm" data-action="pp-clear" style="color:var(--danger)">Убрать дату</button>':''}</div>`;
}
function timeRangePopHtml(meta){
  return`<label class="lbl">${meta.eid?'Время события':'Время выполнения'}</label>
<div class="time-sel"><div><label class="lbl">Начало</label><input class="field time-input" id="tr-start" value="${esc(meta.start||'')}" placeholder="08:00" inputmode="numeric" maxlength="5" autocomplete="off"></div><div><label class="lbl">Конец</label><input class="field time-input" id="tr-end" value="${esc(meta.end||'')}" placeholder="09:00" inputmode="numeric" maxlength="5" autocomplete="off"></div></div>
<p class="hint" style="margin-top:8px">08:00–22:30 · конец до 23:00</p>
<div class="pop-foot">${meta.eid?'<span></span>':'<button class="btn btn-ghost sm" data-action="tr-clear" style="color:var(--danger)">Без времени</button>'}<button class="btn btn-primary sm" data-action="tr-save">Готово</button></div>`;
}
act('open-date',(btn,ds)=>{
  if(pop&&pop.anchor===btn){closePopover();return}
  let value,meta;
  if(ds.kind==='event'){
    const ev=state.events.find(x=>x.id===ds.eid);if(!ev)return;value=ev.date;
    meta={type:'date',kind:'event',eid:ds.eid,month:value?{y:fromISO(value).getFullYear(),m:fromISO(value).getMonth()}:curMonth(),value};
  }else{
    const m=findM(ds.mid),i=findI(findD(m,ds.did),ds.iid);
    value=ds.kind==='proj'?(m?m.project.dueDate:null):(i?i.dueDate:null);
    const mo=value?{y:fromISO(value).getFullYear(),m:fromISO(value).getMonth()}:curMonth();
    meta={type:'date',kind:ds.kind,mid:ds.mid,did:ds.did,iid:ds.iid,month:mo,value};
  }
  openPopover(btn,datePopHtml(meta),'',meta);
});
act('open-time',(btn,ds)=>{
  if(pop&&pop.anchor===btn){closePopover();return}
  let meta=null;
  if(ds.eid){const ev=state.events.find(x=>x.id===ds.eid);if(!ev)return;meta={type:'timerange',eid:ev.id,start:ev.start,end:ev.end}}
  else{const i=findI(findD(findM(ds.mid),ds.did),ds.iid);if(!i||!i.dueDate)return;meta={type:'timerange',mid:ds.mid,did:ds.did,iid:ds.iid,start:i.dueTime||'',end:i.dueTimeEnd||''}}
  openPopover(btn,timeRangePopHtml(meta),'time-range-pop',meta);
  const f=$('#tr-start');if(f)setTimeout(()=>{f.focus();f.select()},60);
});
act('tr-save',()=>{
  if(!pop||pop.meta.type!=='timerange')return;
  const meta=pop.meta,st=parseHM($('#tr-start').value),en=parseHM($('#tr-end').value);
  if(!st||!en){toast('Введите время в формате ЧЧ:ММ',{type:'error'});return}
  if(!okStart(st)){toast('Начало: от 08:00 до 22:30',{type:'error'});return}
  if(!okEnd(en)){toast('Конец: от 08:30 до 23:00',{type:'error'});return}
  if(hm2min(en)<=hm2min(st)){toast('Конец должен быть позже начала',{type:'error'});return}
  if(meta.eid){const ev=state.events.find(x=>x.id===meta.eid);if(!ev)return;ev.start=st;ev.end=en;ev.allDay=false}
  else{const it=findI(findD(findM(meta.mid),meta.did),meta.iid);if(!it)return;it.dueTime=st;it.dueTimeEnd=en}
  save();closePopover();render();refreshEntryModal();
  toast('Время: '+st+'–'+en,{type:'success'});
});
act('tr-clear',()=>{
  if(!pop||pop.meta.type!=='timerange')return;
  const meta=pop.meta;
  if(meta.eid){const ev=state.events.find(x=>x.id===meta.eid);if(!ev)return;ev.allDay=true;ev.start=null;ev.end=null}
  else{const it=findI(findD(findM(meta.mid),meta.did),meta.iid);if(!it)return;it.dueTime=null;it.dueTimeEnd=null}
  save();closePopover();render();refreshEntryModal();toast('Время убрано',{type:'info'});
});
act('pp-prev',()=>{if(!pop)return;const mo=pop.meta.month;mo.m--;if(mo.m<0){mo.m=11;mo.y--}refreshPopover(datePopHtml(pop.meta))});
act('pp-next',()=>{if(!pop)return;const mo=pop.meta.month;mo.m++;if(mo.m>11){mo.m=0;mo.y++}refreshPopover(datePopHtml(pop.meta))});
function ppApply(date){
  const meta=pop.meta;closePopover();
  if(meta.type==='evtdate'){modalCtx.draft.date=date;const b=$('#evt-date-btn .lbl-txt');if(b)b.textContent=fmtLong(date);return}
  if(meta.type==='ics'){modalCtx.draft[meta.field]=date;refreshIcs();return}
  if(meta.kind==='event'){const ev=state.events.find(x=>x.id===meta.eid);if(ev)ev.date=date}
  else if(meta.kind==='proj'){const mm=findM(meta.mid);if(mm)mm.project.dueDate=date}
  else{const ii=findI(findD(findM(meta.mid),meta.did),meta.iid);if(ii){ii.dueDate=date;if(!date)ii.dueTime=null}}
  save();render();refreshEntryModal();toast('Дата: '+dayLabel(date),{type:'success'});
}
act('pp-pick',(btn,ds)=>{if(pop)ppApply(ds.date)});
act('pp-today',()=>{if(pop)ppApply(today())});
act('pp-tomorrow',()=>{if(pop)ppApply(addD(today(),1))});
act('pp-clear',()=>{
  if(!pop)return;const meta=pop.meta;closePopover();
  if(meta.type==='evtdate'){modalCtx.draft.date=today();const b=$('#evt-date-btn .lbl-txt');if(b)b.textContent=fmtLong(today())}
  else if(meta.type==='ics'){if(meta.field==='to'){modalCtx.draft.to=null;refreshIcs()}}
  else{
    if(meta.kind==='proj'){const mm=findM(meta.mid);if(mm)mm.project.dueDate=null}
    else{const ii=findI(findD(findM(meta.mid),meta.did),meta.iid);if(ii){ii.dueDate=null;ii.dueTime=null}}
    save();render();
  }
});

/* ---------- Учебная сессия ---------- */
let sessMilestone=0,sessTick=null;
function sessElapsed(){return state.activeSession?Date.now()-state.activeSession.startedAt:0}
function fmtClock(ms){const s=Math.floor(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),ss=s%60;return(h?pad(h)+':':'')+pad(m)+':'+pad(ss)}
function sessPillHtml(){const on=!!state.activeSession;return`<button class="sess-pill" id="sess-pill" data-action="sess-open" title="Учебная сессия" ${on?'':'hidden'}><i data-lucide="timer"></i><b id="sess-time">${on?fmtClock(sessElapsed()):'00:00'}</b></button>`}
function startSession(){
  if(state.activeSession)return;
  state.activeSession={startedAt:Date.now()};sessMilestone=0;
  save();closeModal();renderHeader();render();toast('Сессия началась — таймер в шапке',{type:'success'});
}
function stopSession(){
  const a=state.activeSession;if(!a)return;
  const end=Date.now(),minutes=Math.round((end-a.startedAt)/60000);
  state.sessions.push({id:uid(),startedAt:a.startedAt,endedAt:end,minutes});state.activeSession=null;
  const day=iso(new Date(end));
  if(minutes>=1&&!state.studyDays.includes(day)){state.studyDays.push(day);state.studyDays.sort()}
  save();closeModal();hideSessNote();renderHeader();render();checkAchievements();
  toast(minutes>=1?'Сессия завершена · '+fmtMins(minutes):'Сессия короче минуты — не засчитана',{type:minutes>=1?'success':'info',duration:5000});
  if(minutes>=10)confetti();
}
function openSessModal(){
  if(!state.activeSession)return;
  const st=new Date(state.activeSession.startedAt);
  openModal(`<div class="modal-head"><h3>Учебная сессия</h3><button class="icon-btn plain sm" data-action="modal-close"><i data-lucide="x"></i></button></div>
<div class="modal-body" style="text-align:center"><div class="sess-big mono" id="sess-modal-time">${fmtClock(sessElapsed())}</div>
<p class="hint" style="margin-top:8px">Начало в ${pad(st.getHours())}:${pad(st.getMinutes())} · ${fmtLong(iso(st))}</p>
<p class="hint" style="margin-top:10px">Завершение засчитает время в активность (от 1 минуты).</p></div>
<div class="modal-foot"><button class="btn btn-ghost" data-action="modal-close">Продолжить</button><button class="btn btn-primary" data-action="sess-stop"><i data-lucide="square"></i>Завершить</button></div>`,{type:'session'});
}
function sessTickFn(){
  const on=!!state.activeSession,pill=$('#sess-pill');
  if(!pill)return;
  pill.hidden=!on;
  if(on){
    const t=fmtClock(sessElapsed());
    const el=$('#sess-time');if(el)el.textContent=t;
    const home=$('#home-sess-time');if(home)home.textContent=t;
    const mt=$('#sess-modal-time');if(mt)mt.textContent=t;
    const m=Math.floor(sessElapsed()/1800000);
    if(m>sessMilestone){sessMilestone=m;showSessNote(m)}
  }
}
function startSessTicker(){if(sessTick)clearInterval(sessTick);sessMilestone=Math.floor(sessElapsed()/1800000);sessTick=setInterval(sessTickFn,1000);sessTickFn()}
function showSessNote(m){
  hideSessNote();
  const el=document.createElement('div');el.id='sess-note';
  el.innerHTML=`<i data-lucide="bell-ring"></i><span>${fmtMins(m*30)} — вы в потоке!</span><button data-action="sess-note-close" aria-label="Закрыть"><i data-lucide="x"></i></button>`;
  document.body.appendChild(el);icons();requestAnimationFrame(()=>el.classList.add('on'));
  el._t=setTimeout(hideSessNote,15000);
}
function hideSessNote(){const el=$('#sess-note');if(el){clearTimeout(el._t);el.classList.remove('on');setTimeout(()=>el.remove(),200)}}
act('sess-ask',(btn,ds)=>{
  if(state.activeSession){openSessModal();return}
  const cont=ds.mid?findM(ds.mid):null;
  openModal(`<div class="modal-head"><h3>Начать учебную сессию?</h3><button class="icon-btn plain sm" data-action="modal-close"><i data-lucide="x"></i></button></div>
<div class="modal-body"><p style="color:var(--ink2);font-size:14px">Таймер посчитает время и добавит его в активность дня. Сессия переживёт перезагрузку.${cont?'<br><br>Откроется модуль «'+esc(cont.name)+'».':''}</p></div>
<div class="modal-foot"><button class="btn btn-ghost" data-action="modal-close">Отмена</button><button class="btn btn-primary" data-action="sess-start" ${cont?`data-mid="${cont.id}"`:''}><i data-lucide="play"></i>Начать</button></div>`,{type:'sessask'});
});
act('sess-start',(btn,ds)=>{const mid=ds.mid;startSession();if(mid)goHash('#/module/'+mid)});
act('sess-open',()=>openSessModal());
act('sess-stop',()=>stopSession());
act('sess-note-close',()=>hideSessNote());