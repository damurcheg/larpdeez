'use strict';
const searchState={q:'',open:false,active:-1,items:[],expanded:new Set()};
const searchSoon=debounce(()=>searchRefresh(),120);

function positionSearchDrop(){
  const drop=$('#hs-drop'),box=$('#hsearch');
  if(!drop||!box||!drop.classList.contains('on'))return;
  const r=box.getBoundingClientRect();
  if(r.width<=0)return;
  const w=Math.min(r.width,innerWidth-20);
  drop.style.width=w+'px';
  drop.style.left=clamp(r.left,10,Math.max(10,innerWidth-w-10))+'px';
  drop.style.top=(r.bottom+8)+'px';
  drop.style.maxHeight=Math.max(180,innerHeight-r.bottom-20)+'px';
}
addEventListener('scroll',()=>{if(searchState.open)positionSearchDrop()},true);
addEventListener('resize',()=>{if(searchState.open)positionSearchDrop()});

/* ---------- Нечёткое сопоставление ---------- */
const normSearch=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9\s]/g,' ').replace(/\s+/g,' ').trim();
function prefixDist(a,b,max){
  const la=a.length,lb=b.length;
  if(la-lb>max)return max+1;
  let prev=new Array(lb+1),cur=new Array(lb+1);
  for(let j=0;j<=lb;j++)prev[j]=j;
  for(let i=1;i<=la;i++){
    cur[0]=i;let best=i;
    for(let j=1;j<=lb;j++){
      cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
      if(cur[j]<best)best=cur[j];
    }
    if(best>max)return max+1;
    const t=prev;prev=cur;cur=t;
  }
  return Math.min.apply(null,prev);
}
function bestPrefixDist(words,q){
  if(q.length<3)return null;
  const allow=q.length<=4?1:2;
  let best=null;
  for(const w of words){
    if(w.length<3)continue;
    const d=prefixDist(q,w,allow);
    if(d>allow)continue;
    if(d>=2&&w[0]!==q[0])continue;
    if(best===null||d<best)best=d;
  }
  return best;
}
function scoreOne(e,p){
  const t=normSearch(e.title),words=t.split(' ').filter(Boolean);
  let s=0;
  if(t===p)s=1200;
  else if(t.startsWith(p))s=1000-Math.min(60,t.length-p.length);
  else if(words.some(w=>w.startsWith(p)))s=900;
  else if(t.includes(p))s=760;
  else{const d=bestPrefixDist(words,p);if(d!==null)s=700-d*70}
  if(!s){
    const mod=normSearch(e.mod),disc=normSearch(e.disc);
    if(mod.includes(p))s=380;
    else if(disc.includes(p))s=360;
    else if(normSearch(e.extra).includes(p))s=330;
    else if(normSearch(e.desc).includes(p))s=300;
    else{const d2=bestPrefixDist((mod+' '+disc).split(' ').filter(Boolean),p);if(d2!==null)s=280-d2*60}
  }else{
    if(normSearch(e.mod).includes(p))s+=50;
    if(normSearch(e.disc).includes(p))s+=40;
  }
  return s;
}
function scoreEntry(e,nq){
  const parts=nq.split(' ').filter(Boolean);
  if(!parts.length)return 0;
  let total=0;
  for(const p of parts){const s=scoreOne(e,p);if(!s)return 0;total+=s}
  return total;
}
function searchRun(q){
  const nq=normSearch(q);
  if(nq.length<2)return[];
  const out=[];
  searchIndex().forEach(e=>{const s=scoreEntry(e,nq);if(s>0)out.push(Object.assign({},e,{score:s}))});
  out.sort((a,b)=>b.score-a.score||a.title.length-b.title.length||a.title.localeCompare(b.title,'ru'));
  return out.slice(0,40);
}

/* ---------- Индекс и разметка ---------- */
function searchIndex(){
  const out=[];
  state.modules.forEach(m=>{
    out.push({key:'m-'+m.id,kind:'module',id:m.id,mid:m.id,did:null,title:m.name,mod:'',disc:'',color:m.color,icon:m.icon,desc:m.description,links:[],extra:''});
    m.disciplines.forEach(d=>{
      out.push({key:'d-'+m.id+'-'+d.id,kind:'disc',id:d.id,mid:m.id,did:d.id,title:d.name,mod:m.name,disc:d.name,color:d.color,icon:d.icon,desc:'',links:[],extra:''});
      d.sections.forEach(s=>out.push({key:'s-'+m.id+'-'+d.id+'-'+s.id,kind:'section',id:s.id,sid:s.id,mid:m.id,did:d.id,title:s.name,mod:m.name,disc:d.name,color:d.color,icon:'folder',desc:'',links:[],extra:'раздел · '+s.items.length+' эл.'}));
      d.items.forEach(i=>out.push({key:'i-'+i.id,kind:i.type,id:i.id,sid:i.sectionId||null,mid:m.id,did:d.id,title:i.name,mod:m.name,disc:d.name,color:d.color,icon:i.type==='task'?'clipboard-list':'book-open',desc:i.description,links:i.links,extra:i.sectionId?'раздел · '+((d.sections.find(s=>s.id===i.sectionId)||{}).name||''):''}));
    });
  });
  state.inboxSections.forEach(s=>out.push({key:'inbs-'+s.id,kind:'inbox-section',id:s.id,title:s.name,mod:'',disc:'входящие',color:state.course.coverColor,icon:'folder',desc:'',links:[],extra:'раздел входящих'}));
  state.inbox.forEach(x=>{const sec=x.sectionId?state.inboxSections.find(s=>s.id===x.sectionId):null;out.push({key:'inb-'+x.id,kind:'inbox',id:x.id,title:x.name,mod:'',disc:sec?'раздел · '+sec.name:'входящие',color:state.course.coverColor,icon:x.type==='task'?'clipboard-list':'book-open',desc:x.description,links:x.links||[],extra:sec?'раздел · '+sec.name:'входящие'})});
  state.events.forEach(e=>out.push({key:'e-'+e.id,kind:'event',id:e.id,title:e.title,mod:'',disc:'',color:e.color,icon:'calendar',desc:e.description,links:e.links||[],date:e.date,start:e.start,end:e.end,allDay:e.allDay,extra:fmtLong(e.date)+' '+(e.allDay?'весь день':e.start)}));
  return out;
}
function searchHl(text,q){
  const t=String(text||''),i=q?t.toLowerCase().indexOf(q.toLowerCase()):-1;
  if(i<0)return esc(t);
  return esc(t.slice(0,i))+'<mark class="s-hl">'+esc(t.slice(i,i+q.length))+'</mark>'+esc(t.slice(i+q.length));
}
function searchItemHtml(x,q,i){
  const open=searchState.expanded.has(x.key);
  const KIND_LABELS={topic:'Тема',task:'Задание',event:'Событие',module:'Модуль',disc:'Дисциплина',section:'Раздел',inbox:'Входящие','inbox-section':'Раздел'};
  const sub=x.kind==='event'?(fmtLong(x.date)+' · '+(x.allDay?'весь день':x.start+'–'+x.end)):(x.mod||x.disc?(x.mod?(x.mod+(x.disc?' · '+x.disc:'')):x.disc):x.extra);
  const kind=`<span class="kind-chip ${x.kind}">${KIND_LABELS[x.kind]||x.kind}</span>`;
  let body='';
  if(open){
    if(x.kind==='event')body=`<p class="s-desc">${esc(x.desc)||'<span style="opacity:.6">Без описания</span>'}</p><div class="s-meta"><i data-lucide="calendar"></i>${fmtLong(x.date)}<i data-lucide="clock"></i>${x.allDay?'Весь день':x.start+'–'+x.end}</div>${x.links&&x.links.length?`<div class="links-row">${x.links.map(l=>linkChip(l)).join('')}</div>`:''}`;
    else body=`<p class="s-desc">${esc(x.desc)||'<span style="opacity:.6">Описание не добавлено.</span>'}</p>${x.links&&x.links.length?`<div class="links-row">${x.links.map(l=>linkChip(l)).join('')}</div>`:''}`;
  }
  return`<div class="s-item pc-${x.color}${i===searchState.active?' active':''}" data-key="${x.key}">
<div class="s-head"><span class="s-ic"><i data-lucide="${x.icon}"></i></span>
<span class="s-main"><b class="s-title">${searchHl(x.title,q)}</b><span class="s-sub">${esc(sub)}</span></span>${kind}</div>
<div class="s-actions">
<button class="btn btn-soft sm" data-action="s-expand" data-key="${x.key}" aria-expanded="${open}"><i data-lucide="chevron-${open?'up':'down'}"></i>${open?'Свернуть':'Раскрыть'}</button>
<button class="btn btn-soft sm" data-action="s-go" data-key="${x.key}"><i data-lucide="arrow-up-right"></i>Перейти</button>
</div>${open?`<div class="s-body">${body}</div>`:''}</div>`;
}
function searchResultsHtml(q,res){
  const v=q.trim();
  if(v.length<2)return'<div class="s-empty">Введите минимум 2 символа — ищем по темам, заданиям и событиям.</div>';
  if(!res.length)return`<div class="s-empty">Ничего не найдено по запросу «${esc(v)}».</div>`;
  return`<div class="s-count">${res.length} ${plural(res.length,['результат','результата','результатов'])}</div>`+res.map((x,i)=>searchItemHtml(x,v,i)).join('');
}
function searchRefresh(){
  const q=searchState.q||'';
  const res=q.trim().length>=2?searchRun(q):[];
  searchState.items=res;
  if(searchState.active>=res.length)searchState.active=-1;
  const html=searchResultsHtml(q,res);
  const drop=$('#hs-drop');
  if(drop){const st=drop.scrollTop;drop.innerHTML=html;drop.scrollTop=st;const box=$('#hsearch');const visible=box&&box.getBoundingClientRect().width>0;drop.classList.toggle('on',searchState.open&&q.trim().length>=2&&visible);positionSearchDrop()}
  const list=$('#ms-results');
  if(list){const st=list.scrollTop;list.innerHTML=html;list.scrollTop=st}
  ['#hs-clear','#ms-clear'].forEach(s=>{const b=$(s);if(b)b.hidden=!q});
  icons();
}
function closeSearch(){searchState.open=false;searchState.active=-1;const d=$('#hs-drop');if(d)d.classList.remove('on')}
function goHash(h){if(location.hash===h)render({top:true});else location.hash=h}
function searchGo(x){
  closeSearch();closePopover();
  const inp=$('#hs-input');if(inp)inp.blur();
  if(x.kind==='event'){ui.weekAnchor=weekStart(x.date);ui.calDay=x.date;goHash('#/calendar');return}
  if(x.kind==='module'){goHash('#/module/'+x.mid);return}
  if(x.kind==='disc'){goHash('#/module/'+x.mid+'/discipline/'+x.did);return}
  if(x.kind==='section'||x.kind==='task'||x.kind==='topic'){
    ui.scrollSel=x.kind==='section'?'#sec-'+x.id:'#item-'+x.id;
    goHash('#/module/'+x.mid+'/discipline/'+x.did);return}
  if(x.kind==='inbox'||x.kind==='inbox-section'){goHash('#/inbox');return}
}
function searchPage(){
  return`<div class="page search-page">
<div class="sp-bar">
<button class="icon-btn" data-action="search-back" title="Назад" aria-label="Назад"><i data-lucide="arrow-left"></i></button>
<div class="hsearch">
<span class="hs-ic"><i data-lucide="search"></i></span>
<input id="ms-input" class="hs-input" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Темы, задания, события" aria-label="Поиск" value="${esc(searchState.q)}">
<button class="hs-clear" id="ms-clear" data-action="s-clear" type="button" aria-label="Очистить" hidden><i data-lucide="x"></i></button>
</div>
</div>
<div id="ms-results"></div>
</div>`;
}
function afterSearch(){const inp=$('#ms-input');if(inp)inp.value=searchState.q;searchRefresh()}

/* ---------- Мобильное меню ---------- */
function menuHtml(){
  const dark=state.theme==='dark';
  return`<nav class="menu-list" aria-label="Меню">
<button class="menu-profile" data-action="menu-go" data-href="#/passport" title="Открыть образовательный паспорт">${avatarHtml(34)}<span class="mp-main"><b>${esc(state.profile.name)||'Студент'}</b><span>${esc(state.profile.specialization)||'Профиль не заполнен'}</span></span><span class="mp-chev"><i data-lucide="chevron-right"></i></span></button>
<div class="menu-sep"></div>
<button class="menu-item" data-action="search-open"><i data-lucide="search"></i><span>Поиск</span></button>
<button class="menu-item" data-action="menu-go" data-href="#/calendar"><i data-lucide="calendar-days"></i><span>Календарь</span></button>
<button class="menu-item" data-action="menu-go" data-href="#/favorites"><i data-lucide="star"></i><span>Избранное</span></button>
<button class="menu-item" data-action="menu-go" data-href="#/inbox"><i data-lucide="inbox"></i><span>Входящие${state.inbox.length?' · '+state.inbox.length:''}</span></button>
<button class="menu-item" data-action="menu-go" data-href="#/plan"><i data-lucide="calendar-range"></i><span>Учебный план</span></button>
<button class="menu-item" data-action="menu-go" data-href="#/passport"><i data-lucide="graduation-cap"></i><span>Паспорт</span></button>
<button class="menu-item" data-action="menu-go" data-href="#/editor"><i data-lucide="settings-2"></i><span>Настройки</span></button>
<div class="menu-sep"></div>
<button class="menu-item" data-action="theme"><i data-lucide="${dark?'sun':'moon'}"></i><span>${dark?'Светлая тема':'Тёмная тема'}</span></button>
</nav>`;
}
function openMenu(btn){
  openPopover(btn,menuHtml(),'menu-pop',{type:'menu'});
  const old=$('#menu-scrim');if(old)old.remove();
  const scrim=document.createElement('div');
  scrim.id='menu-scrim';
  scrim.addEventListener('click',ev=>{ev.preventDefault();ev.stopPropagation();closePopover()});
  document.body.appendChild(scrim);
  requestAnimationFrame(()=>scrim.classList.add('on'));
  btn.setAttribute('aria-expanded','true');
  if(pop){
    const r=btn.getBoundingClientRect(),w=pop.el.offsetWidth;
    pop.el.style.left=Math.max(10,Math.min(r.right-w,innerWidth-w-10))+'px';
    pop.el.style.top=(r.bottom+8)+'px';
  }
}

/* ---------- Слушатели поиска ---------- */
document.addEventListener('focusin',e=>{
  if(e.target.id==='hs-input'&&(searchState.q||'').trim().length>=2){searchState.open=true;searchRefresh()}
});
document.addEventListener('pointerdown',e=>{
  if(!searchState.open)return;
  const box=$('#hsearch'),drop=$('#hs-drop');
  if(box&&box.contains(e.target))return;
  if(drop&&drop.contains(e.target))return;
  closeSearch();
},true);
document.addEventListener('keydown',e=>{
  const id=e.target&&e.target.id;
  if(id!=='hs-input'&&id!=='ms-input'){if(e.key==='Escape'&&searchState.open)closeSearch();return}
  if(e.key==='Escape'){e.preventDefault();closeSearch();e.target.blur();return}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    if(!searchState.items.length)return;
    e.preventDefault();
    const n=searchState.items.length;
    searchState.active=e.key==='ArrowDown'?(searchState.active+1)%n:(searchState.active<=0?n-1:searchState.active-1);
    searchState.open=true;searchRefresh();
    const el=document.querySelector('.s-item.active');if(el)el.scrollIntoView({block:'nearest'});
    return;
  }
  if(e.key==='Enter'){e.preventDefault();const x=searchState.items[searchState.active>=0?searchState.active:0];if(x)searchGo(x)}
});

/* ---------- Действия поиска и меню ---------- */
act('menu',(btn)=>{if(pop&&pop.anchor===btn){closePopover();return}openMenu(btn)});
act('menu-go',(btn,ds)=>{closePopover();goHash(ds.href)});
act('search-open',()=>{closePopover();searchState.open=true;ui.focusSel='#ms-input';goHash('#/search')});
act('search-back',()=>{closeSearch();if(history.length>1)history.back();else goHash('#/')});
act('s-clear',()=>{searchState.q='';searchState.active=-1;['#hs-input','#ms-input'].forEach(s=>{const el=$(s);if(el)el.value=''});searchRefresh()});
act('s-expand',(btn,ds)=>{searchState.expanded.has(ds.key)?searchState.expanded.delete(ds.key):searchState.expanded.add(ds.key);searchRefresh()});
act('s-go',(btn,ds)=>{const x=searchState.items.find(v=>v.key===ds.key);if(x)searchGo(x)});