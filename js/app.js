'use strict';
/* ---------- Роутер ---------- */
function route(){
  const p=location.hash.replace(/^#\/?/,'').split('/').filter(Boolean);
  if(!p.length)return{name:'home'};
  if(p[0]==='stats'||p[0]==='passport')return{name:'passport'};
  if(p[0]==='journal')return{name:'journal'};
  if(p[0]==='inbox')return{name:'inbox'};
  if(p[0]==='favorites')return{name:'favorites'};
  if(p[0]==='plan')return{name:'plan'};
  if(p[0]==='calendar')return{name:'calendar'};
  if(p[0]==='search')return{name:'search'};
  if(p[0]==='editor'){
    if(p[1]==='module'&&p[2])return{name:'editModule',mid:p[2]};
    if(p[1]==='discipline'&&p[2]&&p[3])return{name:'editDisc',mid:p[2],did:p[3]};
    return{name:'editCourse'};
  }
  if(p[0]==='module'&&p[1]){
    if(p[2]==='discipline'&&p[3])return{name:'disc',mid:p[1],did:p[3]};
    return{name:'module',mid:p[1]};
  }
  return{name:'home'};
}
function notFound(){return`<div class="page"><div class="empty" style="margin-top:30px"><i data-lucide="compass"></i><p>Страница не найдена — возможно, элемент был удалён.</p><a class="btn btn-primary" href="#/">На главную</a></div></div>`}

/* ---------- Общий рендер ---------- */
function render(opts={}){
  const y=scrollY;
  closePopover();closeSearch();
  if(pageCleanup){pageCleanup();pageCleanup=null}
  ensureV4();
  renderHeader();
  const r=route();let html='';
  const app=$('#app');
  app.classList.toggle('narrow',['editCourse','editModule','editDisc','disc'].includes(r.name));
  if(r.name==='home')html=homePage();
  else if(r.name==='passport')html=passportPage();
  else if(r.name==='journal')html=journalPage();
  else if(r.name==='inbox')html=inboxPage();
  else if(r.name==='favorites')html=favoritesPage();
  else if(r.name==='plan')html=planPage();
  else if(r.name==='calendar')html=calendarPage();
  else if(r.name==='search')html=searchPage();
  else if(r.name==='editCourse')html=editCoursePage();
  else if(r.name==='editModule'){const m=findM(r.mid);html=m?editModulePage(m):notFound()}
  else if(r.name==='editDisc'){const m=findM(r.mid),d=findD(m,r.did);html=m&&d?editDiscPage(m,d):notFound()}
  else if(r.name==='module'){const m=findM(r.mid);html=m?modulePage(m):notFound()}
  else if(r.name==='disc'){const m=findM(r.mid),d=findD(m,r.did);html=m&&d?discPage(m,d):notFound()}
  app.innerHTML=html;icons();
  bindCloudPanel();
  if(r.name==='calendar')afterCalendar();
  if(r.name==='search')afterSearch();
  if(r.name==='passport')afterPassport();
  const ctxM=r.mid?findM(r.mid):null;
  const ctxColor=r.name==='module'&&ctxM?ctxM.color:(r.name==='disc'&&ctxM?(findD(ctxM,r.did)||{}).color:null);
  if(ctxColor)document.documentElement.dataset.ctx=ctxColor;else delete document.documentElement.dataset.ctx;
  if(ui.scrollSel){const el=app.querySelector(ui.scrollSel);if(el){el.scrollIntoView({block:'center'});el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),1600)}ui.scrollSel=null}
  if(ui.focusSel){const f=app.querySelector(ui.focusSel);if(f){f.focus();if(f.select)try{f.select()}catch{}}ui.focusSel=null}
  scrollTo(0,opts.top?0:y);
  document.title=r.name==='home'?`larpdeez — ${state.course.name||'учебное пространство'}`:'larpdeez';
}

/* ---------- Кастомные селекты (план + график) ---------- */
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
act('sel-open',(btn,ds)=>{
  if(pop&&pop.anchor===btn){closePopover();return}
  const meta={type:'select',sel:ds.sel};
  openPopover(btn,selPopHtml(meta),'comp-pop sel-pop',meta);
});
act('sel-pick',(btn,ds)=>{
  if(!pop||pop.meta.type!=='select')return;
  const sel=pop.meta.sel,v=ds.value;closePopover();
  if(sel==='plan-type'&&modalCtx&&modalCtx.type==='plan'){
    modalCtx.draft.type=v;selSetLabel('plan-type-btn',PLAN_TYPES[v].icon,PLAN_TYPES[v].label);
    const mw=$('#plan-mod-wrap');if(mw)mw.hidden=v!=='module';
    const tw=$('#plan-title-wrap');if(tw)tw.hidden=v==='module';
  }else if(sel==='plan-module'&&modalCtx&&modalCtx.type==='plan'){
    modalCtx.draft.moduleId=v;const mm=findM(v);selSetLabel('plan-mod-btn',mm?mm.icon:'book',mm?mm.name:'Выберите модуль');
  }else if(sel==='chart-scope'){ui.chart.scope=v;if(v==='course'){ui.chart.mid='';ui.chart.did=''}if(v==='module')ui.chart.did='';refreshChart()}
  else if(sel==='chart-mid'){ui.chart.mid=v;ui.chart.did='';refreshChart()}
  else if(sel==='chart-did'){ui.chart.did=v;refreshChart()}
});

/* ---------- Реальная высота вьюпорта (клавиатура мобилок) ---------- */
function ldzVV(){const h=window.visualViewport?Math.round(visualViewport.height):innerHeight;document.documentElement.style.setProperty('--vvh',h+'px')}
if(window.visualViewport){visualViewport.addEventListener('resize',ldzVV);visualViewport.addEventListener('scroll',ldzVV)}
addEventListener('resize',ldzVV);ldzVV();

/* ---------- Глобальное делегирование: клик ---------- */
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-action]');
  if(!btn)return;
  const fn=Actions[btn.dataset.action];
  if(fn)fn(btn,btn.dataset,e);
});

/* ---------- Глобальное делегирование: ввод ---------- */
document.addEventListener('input',e=>{
  if(e.target.id==='hs-input'||e.target.id==='ms-input'){searchState.q=e.target.value;searchState.open=true;searchState.active=-1;searchSoon();return}
  const ti=e.target.closest('.time-input');
  if(ti){let v=ti.value.replace(/\D/g,'').slice(0,4);if(v.length>=3)v=v.slice(0,v.length-2)+':'+v.slice(v.length-2);ti.value=v}
  const b=e.target.closest('[data-bind]');
  if(b){applyBind(b.dataset.bind,b.value,b);saveSoon();return}
  const ev=e.target.closest('[data-evt]');
  if(ev&&modalCtx&&modalCtx.type==='event'){modalCtx.draft[ev.dataset.evt]=ev.value;const err=$('#evt-err');if(err)err.classList.remove('show');return}
  const evl=e.target.closest('[data-evlink]');
  if(evl&&modalCtx&&modalCtx.type==='event'){const[lid,f]=evl.dataset.evlink.split('.');const l=modalCtx.draft.links.find(x=>x.id===lid);if(l)l[f]=evl.value;return}
  const ib=e.target.closest('[data-inb]');
  if(ib&&modalCtx&&modalCtx.type==='inbox'){modalCtx.draft[ib.dataset.inb]=ib.value;return}
  const ibl=e.target.closest('[data-inb-link]');
  if(ibl&&modalCtx&&modalCtx.type==='inbox'){const[lid,f]=ibl.dataset.inbLink.split('.');const l=modalCtx.draft.links.find(x=>x.id===lid);if(l)l[f]=ibl.value;return}
  const ibc=e.target.closest('[data-inb-crit]');
  if(ibc&&modalCtx&&modalCtx.type==='inbox'){const[cid,f]=ibc.dataset.inbCrit.split('.');const c=(modalCtx.draft.criteria||[]).find(x=>x.id===cid);if(c)c[f]=ibc.value;return}
  const pl=e.target.closest('[data-plan]');
  if(pl&&modalCtx&&modalCtx.type==='plan'){modalCtx.draft[pl.dataset.plan]=pl.value;return}
  if(e.target.id==='icon-filter'&&pop)refreshIconPicker(e.target.value);
});
document.addEventListener('focusout',e=>{const t=e.target.closest('.time-input');if(!t)return;const p=parseHM(t.value);if(p)t.value=p});

/* ---------- Глобальное делегирование: смена значений ---------- */
document.addEventListener('change',e=>{
  if(e.target.id==='avatar-file'){const f=e.target.files[0];e.target.value='';readAvatar(f).then(url=>{state.profile.avatar=url;save();render();toast('Аватар обновлён',{type:'success'})}).catch(err=>toast(err.message,{type:'error'}));return}
  if(e.target.hasAttribute('data-evt-allday')&&modalCtx&&modalCtx.type==='event'){modalCtx.draft.allDay=e.target.checked;document.querySelectorAll('.time-sel .time-input').forEach(i=>i.disabled=e.target.checked);const lbl=e.target.closest('.evt-toggle');if(lbl)lbl.classList.toggle('on',e.target.checked);icons();return}
  const ics=e.target.closest('input[data-ics-id]');
  if(ics&&modalCtx&&modalCtx.type==='ics'){
    ics.checked?modalCtx.draft.excluded.delete(ics.dataset.icsId):modalCtx.draft.excluded.add(ics.dataset.icsId);
    const row=ics.closest('.ics-row');if(row)row.classList.toggle('on',ics.checked);
    const c=$('#ics-count');if(c)c.textContent=icsSelected().length;
  }
});

/* ---------- Глобальная клавиатура ---------- */
document.addEventListener('keydown',e=>{
  if(tagKey(e))return; // теги модуля: Escape / Enter / запятая / Backspace
  if(e.key==='Escape'){
    if(pop)closePopover();
    else if(modalCtx)closeModal();
  }
});

/* ---------- Инициализация ---------- */
async function init(){
  load();applyTheme();
  document.body.insertAdjacentHTML('beforeend',achDefsHtml());
  $('#file-import').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';importFile(f)});
  const remote=await GH.boot();
  if(remote){state=normalize(remote);try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}}
  applyTheme();
  addEventListener('hashchange',()=>{closeModal();render({top:true})});
  addEventListener('visibilitychange',()=>{if(document.hidden){if(GH.dirty)GH.pushNow()}else GH.pull()});
  addEventListener('beforeunload',()=>{try{localStorage.setItem(KEY,JSON.stringify(state))}catch{};if(GH.dirty)GH.pushNow()});
  render({top:true});
  startSessTicker();
  if(GH.dirty)GH.pushNow();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();