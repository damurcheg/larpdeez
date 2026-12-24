// #region Общие компоненты разметки
function themeBtn(extra){return`<button class="icon-btn theme-toggle${extra?' '+extra:''}" data-action="theme" title="Переключить тему" aria-label="Переключить тему"><i data-lucide="${state.theme==='dark'?'sun':'moon'}"></i></button>`}
function letterChip(g){const l=letterOf(g);return`<span class="letter lt-${l}">${l}</span>`}
function swatchRow(kind,ids,current){
return`<div class="swatches" role="radiogroup" aria-label="Цвет">${Object.keys(COLORS).map(c=>`<button class="swatch pc-${c}${c===current?' sel':''}" data-action="set-color" data-kind="${kind}" ${ids} data-color="${c}" title="${COLORS[c]}" aria-label="${COLORS[c]}"></button>`).join('')}</div>`;
}
function accentOptions(){
const cur=state.course.accent||'yellow';
return`<div class="accent-options">${Object.entries(ACCENTS).map(([k,v])=>`<button class="accent-opt${k===cur?' sel':''}" data-action="set-accent" data-accent="${k}"><span class="dot" style="background:linear-gradient(135deg,${v.a},${v.b})"></span>${v.name}<span class="check"><i data-lucide="check"></i></span></button>`).join('')}</div>`;
}
// Пикер иконок: вся библиотека Lucide (динамически из window.lucide.icons), с поиском и счётчиком.
// Фолбэк на встроенный список ICONS, если библиотека ещё не догрузилась.
function lucideIconNames(){
try{
const src=window.lucide&&window.lucide.icons;
if(!src||!Object.keys(src).length)return null;
return Object.keys(src).map(pascalName=>{
// PascalCase → kebab-case (названия data-lucide)
return pascalName.replace(/([a-z0-9])([A-Z])/g,'$1-$2').replace(/([A-Z]+)([A-Z][a-z])/g,'$1-$2').toLowerCase();
});
}catch{return null}
}
function iconListAll(){
const dyn=lucideIconNames();
if(dyn)return[...new Set(dyn)].sort();
return[...new Set(ICONS.map(i=>i[0]))].sort();
}
const ACH_RAR_LBL={common:'common',uncommon:'uncommon',rare:'rare'};
function iconGridHtml(filter,current){
const q=(filter||'').trim().toLowerCase();
const all=iconListAll();
const list=q?all.filter(n=>n.includes(q)):all;
const counter=`<div class="icon-count" id="icon-count">${list.length} / ${all.length}</div>`;
if(!list.length)return counter+`<div class="hint" style="grid-column:1/-1;padding:12px;text-align:center">Ничего не найдено</div>`;
return counter+list.slice(0,400).map(n=>`<button data-action="pp-icon" data-icon="${n}" class="${n===current?'sel':''}" title="${n}" aria-label="${n}"><i data-lucide="${n}"></i></button>`).join('')+(list.length>400?`<div class="hint" style="grid-column:1/-1;padding:8px;text-align:center">Показаны первые 400 — уточните запрос</div>`:'');
}
function miniCal(month,{marks,due,sel,prefix,counts}){
marks=marks||new Set();due=due||new Set();counts=counts||new Map();
const first=new Date(month.y,month.m,1),start=(first.getDay()+6)%7,days=new Date(month.y,month.m+1,0).getDate(),t=today();
let cells='';
for(let i=0;i<start;i++)cells+='<span class="mc-cell"></span>';
for(let d=1;d<=days;d++){
const ds=iso(new Date(month.y,month.m,d));
const cls=['mc-cell'];if(marks.has(ds))cls.push('series');if(ds===t)cls.push('today');if(ds===sel)cls.push('sel');
const evCount=counts.get(ds)||0;
const dots=evCount>0?`<span class="mc-dots">${Array.from({length:Math.min(evCount,3)},()=>'<i class="mc-ev"></i>').join('')}${evCount>3?'<i class="mc-more">+</i>':''}</span>`:'';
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
return`<button class="due-chip${date?' set':''}${over?' over':''}" data-action="open-date" data-kind="${kind}" ${ids} title="${date?'Срок: '+fmtLong(date)+(over?' · просрочено':''):'Назначить дату'}"><i data-lucide="${over?'alarm-clock':'calendar'}"></i>${date?dayLabel(date):'дата'}</button>`;
}
function timeChip(ids,date,time,end){
const label=time?(end?time+'–'+end:time):'время';
return`<button class="time-chip${time?' set':''}" data-action="open-time" ${ids} ${date?'':'disabled'} title="${date?(time?'Время: '+label+' · изменить':'Добавить время выполнения'):'Сначала назначьте дату'}"><i data-lucide="clock"></i>${label}</button>`;
}
function gradeChipBtn(g,kind,ids){
return`<button class="grade-chip" data-action="open-grade" data-kind="${kind}" ${ids} title="Оценка ${g.g.toFixed(1)} · ${g.pct}% · изменить">${letterChip(g.g)}<span class="g-val">${g.g.toFixed(1)}</span></button>`;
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
// #endregion
// #region Шапка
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
function applyTheme(){
document.documentElement.dataset.theme=state.theme;
document.documentElement.dataset.accent=state.course.accent||'yellow';
document.documentElement.style.colorScheme=state.theme;
const bg=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()||(state.theme==='dark'?'#141310':'#F5F3EC');
const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=bg;
const sb=document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');if(sb)sb.content='black-translucent';
}
// #endregion
// #region Роутер и общий рендер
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
let pageCleanup=null;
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
function notFound(){return`<div class="page"><div class="empty" style="margin-top:30px"><i data-lucide="compass"></i><p>Страница не найдена — возможно, элемент был удалён.</p><a class="btn btn-primary" href="#/">На главную</a></div></div>`}
// #endregion
