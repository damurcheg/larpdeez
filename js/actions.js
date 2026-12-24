// #region Глобальный обработчик действий
document.addEventListener('click',e=>{
const btn=e.target.closest('[data-action]');
if(!btn)return;
const a=btn.dataset.action,ds=btn.dataset;
const m=ds.mid?findM(ds.mid):null,d=m&&ds.did?findD(m,ds.did):null,i=d&&ds.iid?findI(d,ds.iid):null;
switch(a){
case 'comp-link-open':{if(pop&&pop.anchor===btn){closePopover();break}
const limit=ds.kind==='proj'?6:3;
const meta={type:'complink',kind:ds.kind,mid:ds.mid,did:ds.did,iid:ds.iid,limit};
openPopover(btn,compLinkPopHtml(meta),'comp-pop',meta);break}
case 'comp-link-toggle':{if(!pop||pop.meta.type!=='complink')break;
const meta=pop.meta,ent=compLinkEntity(meta);if(!ent)break;
const ix=ent.compIds.indexOf(ds.cid);
if(ix>=0)ent.compIds.splice(ix,1);else if(ent.compIds.length<meta.limit)ent.compIds.push(ds.cid);
save();refreshPopover(compLinkPopHtml(meta));refreshCompLinksBox(meta);break}
case 'comp-link-done':closePopover();break;
case 'comp-unlink':{const ent=ds.kind==='proj'?(m?m.project:null):i;if(!ent)break;
ent.compIds=ent.compIds.filter(x=>x!==ds.cid);save();render();break}
case 'add-comp':{const c={id:uid(),name:'Новая компетенция',icon:'gem',color:Object.keys(COLORS)[state.competencies.length%Object.keys(COLORS).length]};
state.competencies.push(c);save();ui.focusSel=`[data-bind="comp.${c.id}.name"]`;render();break}
case 'comp-pick':{
if(pop&&pop.anchor===btn){closePopover();break}
const c=state.competencies.find(x=>x.id===ds.id);if(!c)break;
const meta={type:'compick',kind:'comp',id:c.id,current:c.icon||'gem'};
openPopover(btn,`<label class="lbl">Цвет компетенции</label>${swatchRow('comp',`data-id="${c.id}"`,c.color)}<input class="field" id="icon-filter" placeholder="Поиск по всей библиотеке Lucide…" autocomplete="off" style="margin-top:10px"><div id="icon-grid">${iconGridHtml('',c.icon||'gem')}</div>`,'icon-pop',meta);
const f=$('#icon-filter');if(f)setTimeout(()=>f.focus(),60);break}
case 'del-comp':{const c=state.competencies.find(x=>x.id===ds.id);if(!c)break;
openConfirm('Удалить компетенцию?',`«${c.name}» будет удалена вместе со всей статистикой прогресса и привязками к темам, заданиям и проектам. Восстановление невозможно.`,()=>{
state.competencies=state.competencies.filter(x=>x.id!==c.id);
state.modules.forEach(m=>{m.compTags=m.compTags.filter(id=>id!==c.id);m.project.compIds=m.project.compIds.filter(id=>id!==c.id);
m.disciplines.forEach(d=>d.items.forEach(i=>i.compIds=i.compIds.filter(id=>id!==c.id)))});
save();render();toast('Компетенция удалена',{type:'info'});},'Удалить навсегда');break}
case 'avatar-upload':{const f=$('#avatar-file');if(f)f.click();break}
case 'avatar-remove':state.profile.avatar='';save();render();break;
case 'theme':closePopover();state.theme=state.theme==='dark'?'light':'dark';applyTheme();save();renderHeader();break;
case 'set-accent':state.course.accent=mapAccent(ds.accent);applyTheme();save();render();toast('Цвет курса: '+accentPal().name,{type:'success'});break;
case 'ed-toggle':{const b=ds.block;if(b&&ui.edOpen[b]!==undefined){ui.edOpen[b]=!ui.edOpen[b];render()}break}
case 'side-prev':case 'side-next':{const mo=ui.months.side;mo.m+=a==='side-next'?1:-1;if(mo.m<0){mo.m=11;mo.y--}if(mo.m>11){mo.m=0;mo.y++}renderSideCal();break}
case 'side-pick':ui.weekAnchor=weekStart(ds.date);ui.calDay=ds.date;if(route().name==='calendar')render();else location.hash='#/calendar';break;
case 'goto-event':ui.weekAnchor=weekStart(ds.date);ui.calDay=ds.date;if(route().name==='calendar')render();else location.hash='#/calendar';break;
case 'toggle-read':{
if(!i)break;
const was=i.read;i.read=!i.read;
if(!was&&i.read&&i.type==='topic'&&i.repeatDays>0){
const exists=i.repeatEventId&&state.events.some(e=>e.id===i.repeatEventId);
if(!exists){
const ev={id:uid(),title:'Повтор: '+i.name,description:i.description,date:addD(today(),i.repeatDays),allDay:!i.dueTime,start:i.dueTime||null,end:i.dueTime?(i.dueTimeEnd||min2hm(Math.min(hm2min(i.dueTime)+60,T_END_MAX))):null,color:d.color,links:i.links.map(l=>({id:uid(),url:l.url,label:l.label})),sourceItemId:i.id};
state.events.push(ev);i.repeatEventId=ev.id;
toast('Повтор запланирован: '+dayLabel(ev.date),{type:'success'});
}}
save();checkAchievements();render();refreshEntryModal();break}
case 'open-date':{
if(pop&&pop.anchor===btn){closePopover();break}
let value,meta;
if(ds.kind==='event'){const ev=state.events.find(x=>x.id===ds.eid);if(!ev)break;value=ev.date;meta={type:'date',kind:'event',eid:ds.eid,month:value?{y:fromISO(value).getFullYear(),m:fromISO(value).getMonth()}:curMonth(),value}}
else{value=ds.kind==='proj'?(m?m.project.dueDate:null):(i?i.dueDate:null);const mo=value?{y:fromISO(value).getFullYear(),m:fromISO(value).getMonth()}:curMonth();meta={type:'date',kind:ds.kind,mid:ds.mid,did:ds.did,iid:ds.iid,month:mo,value}}
openPopover(btn,datePopHtml(meta),'',meta);break}
case 'open-time':{
if(pop&&pop.anchor===btn){closePopover();break}
let meta=null;
if(ds.eid){const ev=state.events.find(x=>x.id===ds.eid);if(!ev)break;meta={type:'timerange',eid:ev.id,start:ev.start,end:ev.end}}
else{if(!i||!i.dueDate)break;meta={type:'timerange',mid:ds.mid,did:ds.did,iid:ds.iid,start:i.dueTime||'',end:i.dueTimeEnd||''}}
openPopover(btn,timeRangePopHtml(meta),'time-range-pop',meta);
const f=$('#tr-start');if(f)setTimeout(()=>{f.focus();f.select()},60);
break}
case 'tr-save':{
if(!pop||pop.meta.type!=='timerange')break;
const meta=pop.meta,st=parseHM($('#tr-start').value),en=parseHM($('#tr-end').value);
if(!st||!en){toast('Введите время в формате ЧЧ:ММ',{type:'error'});break}
if(!okStart(st)){toast('Начало: от 08:00 до 22:30',{type:'error'});break}
if(!okEnd(en)){toast('Конец: от 08:30 до 23:00',{type:'error'});break}
if(hm2min(en)<=hm2min(st)){toast('Конец должен быть позже начала',{type:'error'});break}
if(meta.eid){const ev=state.events.find(x=>x.id===meta.eid);if(!ev)break;ev.start=st;ev.end=en;ev.allDay=false}
else{const it=findI(findD(findM(meta.mid),meta.did),meta.iid);if(!it)break;it.dueTime=st;it.dueTimeEnd=en}
save();closePopover();render();refreshEntryModal();
toast('Время назначено: '+st+'–'+en,{type:'success'});break}
case 'tr-clear':{
if(!pop||pop.meta.type!=='timerange')break;
const meta=pop.meta;
if(meta.eid){const ev=state.events.find(x=>x.id===meta.eid);if(!ev)break;ev.allDay=true;ev.start=null;ev.end=null}
else{const it=findI(findD(findM(meta.mid),meta.did),meta.iid);if(!it)break;it.dueTime=null;it.dueTimeEnd=null}
save();closePopover();render();refreshEntryModal();toast('Время убрано',{type:'info'});break}
case 'evt-date':{
if(pop&&pop.anchor===btn){closePopover();break}
const v=modalCtx.draft.date,mo=validISO(v)?{y:fromISO(v).getFullYear(),m:fromISO(v).getMonth()}:curMonth();
const meta={type:'evtdate',month:mo,value:v};
openPopover(btn,datePopHtml(meta),'',meta);break}
case 'ics-date':{
if(pop&&pop.anchor===btn){closePopover();break}
const c=modalCtx.draft,field=ds.field,v=field==='from'?c.from:c.to;
const mo=validISO(v)?{y:fromISO(v).getFullYear(),m:fromISO(v).getMonth()}:curMonth();
openPopover(btn,datePopHtml({month:mo,value:v,type:'ics'}),'',{type:'ics',field,month:mo,value:v});break}
case 'pp-prev':case 'pp-next':{if(!pop)break;const mo=pop.meta.month;mo.m+=a==='pp-next'?1:-1;if(mo.m<0){mo.m=11;mo.y--}if(mo.m>11){mo.m=0;mo.y++}refreshPopover(datePopHtml(pop.meta));break}
case 'pp-pick':case 'pp-today':case 'pp-tomorrow':{
if(!pop)break;const meta=pop.meta,date=a==='pp-today'?today():a==='pp-tomorrow'?addD(today(),1):ds.date;
closePopover();
if(meta.type==='evtdate'){modalCtx.draft.date=date;const b=$('#evt-date-btn .lbl-txt');if(b)b.textContent=fmtLong(date)}
else if(meta.type==='ics'){modalCtx.draft[meta.field]=date;refreshIcs()}
else{
if(meta.kind==='event'){const ev=state.events.find(x=>x.id===meta.eid);if(ev)ev.date=date}
else if(meta.kind==='proj'){const mm=findM(meta.mid);if(mm)mm.project.dueDate=date}
else{const ii=findI(findD(findM(meta.mid),meta.did),meta.iid);if(ii){ii.dueDate=date;if(!date)ii.dueTime=null}}
save();render();refreshEntryModal();toast('Дата назначена: '+dayLabel(date),{type:'success'})}
break}
case 'pp-clear':{
if(!pop)break;const meta=pop.meta;closePopover();
if(meta.type==='evtdate'){modalCtx.draft.date=today();const b=$('#evt-date-btn .lbl-txt');if(b)b.textContent=fmtLong(today())}
else if(meta.type==='ics'){if(meta.field==='to'){modalCtx.draft.to=null;refreshIcs()}}
else{
if(meta.kind==='proj'){const mm=findM(meta.mid);if(mm)mm.project.dueDate=null}
else{const ii=findI(findD(findM(meta.mid),meta.did),meta.iid);if(ii){ii.dueDate=null;ii.dueTime=null}}
save();render()}
break}
case 'open-icon':{
if(pop&&pop.anchor===btn){closePopover();break}
const ent=ds.kind==='module'?m:d;if(!ent)break;
const meta={type:'icon',kind:ds.kind,mid:ds.mid,did:ds.did,current:ent.icon};
openPopover(btn,`<input class="field" id="icon-filter" placeholder="Поиск по всей библиотеке Lucide…" autocomplete="off"><div id="icon-grid">${iconGridHtml('',ent.icon)}</div>`,'icon-pop',meta);
const f=$('#icon-filter');if(f)setTimeout(()=>f.focus(),60);break}
case 'pp-icon':{
if(!pop)break;const meta=pop.meta;closePopover();
if(meta.kind==='comp'){const c=state.competencies.find(x=>x.id===meta.id);if(c){c.icon=ds.icon;save();render()}break}
const ent=meta.kind==='module'?findM(meta.mid):findD(findM(meta.mid),meta.did);
if(ent){ent.icon=ds.icon;save();render()}break}
case 'sel-open':{
if(pop&&pop.anchor===btn){closePopover();break}
const meta={type:'select',sel:ds.sel};
openPopover(btn,selPopHtml(meta),'comp-pop sel-pop',meta);break}
case 'sel-pick':{
if(!pop||pop.meta.type!=='select')break;
const sel=pop.meta.sel,v=ds.value;closePopover();
if(sel==='plan-type'&&modalCtx&&modalCtx.type==='plan'){modalCtx.draft.type=v;selSetLabel('plan-type-btn',PLAN_TYPES[v].icon,PLAN_TYPES[v].label);$('#plan-mod-wrap').hidden=v!=='module';$('#plan-title-wrap').hidden=v==='module'}
else if(sel==='plan-module'&&modalCtx&&modalCtx.type==='plan'){modalCtx.draft.moduleId=v;const mm=findM(v);selSetLabel('plan-mod-btn',mm?mm.icon:'book',mm?mm.name:'Выберите модуль')}
else if(sel==='chart-scope'){ui.chart.scope=v;if(v==='course'){ui.chart.mid='';ui.chart.did=''}if(v==='module')ui.chart.did='';refreshChart()}
else if(sel==='chart-mid'){ui.chart.mid=v;ui.chart.did='';refreshChart()}
else if(sel==='chart-did'){ui.chart.did=v;refreshChart()}
break}
case 'set-color':{
if(ds.kind==='comp'){const c=state.competencies.find(x=>x.id===ds.id);if(c){c.color=mapColor(ds.color);save();render()}break}
if(ds.kind==='cover'){state.course.coverColor=mapColor(ds.color);save();render();break}
const ent=ds.kind==='module'?m:d;if(!ent)break;
ent.color=ds.color;save();render();break}
case 'add-module':{
const nm={id:uid(),name:'Новый модуль',icon:'book',color:'gray',description:'',tags:[],compTags:[],disciplines:[],project:normProject({enabled:false})};
state.modules.push(nm);save();
ui.focusSel='[data-module-name]';location.hash=`#/editor/module/${nm.id}`;break}
case 'del-module':{
const mm=findM(ds.id);if(!mm)break;
openConfirm('Удалить модуль?',`«${mm.name}» со всеми дисциплинами, темами и оценками будет удалён. Действие можно отменить.`,()=>{
mutate(()=>{state.modules=state.modules.filter(x=>x.id!==mm.id);if(route().name==='editModule')location.hash='#/editor'},'Модуль удалён')});break}
case 'add-disc':{
if(!m)break;if(m.disciplines.length>=5){toast('Максимум 5 дисциплин в модуле',{type:'info'});break}
const nd={id:uid(),name:'Новая дисциплина',icon:'book-open',color:m.color,items:[],sections:[],layout:[]};
m.disciplines.push(nd);save();ui.focusSel=`[data-bind="disc.${m.id}.${nd.id}.name"]`;render();break}
case 'del-disc':{
if(!m)break;const dd=findD(m,ds.id);if(!dd)break;
openConfirm('Удалить дисциплину?',`«${dd.name}» и всё её содержимое будут удалены. Действие можно отменить.`,()=>{
mutate(()=>{m.disciplines=m.disciplines.filter(x=>x.id!==dd.id);if(route().name==='editDisc')location.hash=`#/editor/module/${m.id}`},'Дисциплина удалена')});break}
case 'add-item':{
if(!d)break;
const ni={id:uid(),type:ds.type==='task'?'task':'topic',name:ds.type==='task'?'Новое задание':'Новая тема',description:'',links:[],read:false,dueDate:null,dueTime:null,dueTimeEnd:null,criteria:[],scores:{},gradedAt:null,compIds:[],repeatDays:null,repeatEventId:null,sectionId:null};
d.items.push(ni);d.layout.push({kind:'item',id:ni.id});ui.expanded.add(ni.id);save();
ui.focusSel=`[data-bind="item.${m.id}.${d.id}.${ni.id}.name"]`;render();break}
case 'del-item':{
if(!d)break;const it=findI(d,ds.id);if(!it)break;
mutate(()=>{
d.items=d.items.filter(x=>x.id!==it.id);
d.layout=d.layout.filter(n=>!(n.kind==='item'&&n.id===it.id));
d.sections.forEach(s=>s.items=s.items.filter(x=>x!==it.id));
ui.expanded.delete(it.id);
},`${it.type==='topic'?'Тема удалена':'Задание удалено'}`);break}
case 'expand-view':{const id=ds.iid;ui.viewExpanded.has(id)?ui.viewExpanded.delete(id):ui.viewExpanded.add(id);render();break}
case 'expand-item':ui.expanded.has(ds.id)?ui.expanded.delete(ds.id):ui.expanded.add(ds.id);render();break;
case 'move':{
const arr=sortArray(ds.list,ds.mid,ds.did);if(!arr)break;
const idx=arr.findIndex(x=>x.id===ds.id),to=idx+ +ds.dir;
if(idx<0||to<0||to>=arr.length)break;
const[t]=arr.splice(idx,1);arr.splice(to,0,t);save();render();break}
case 'add-link':case 'add-crit':case 'add-req':case 'add-pcrit':case 'add-pref':{
const p=ds.path.split('.');let bindPath,newId=uid();
if(a==='add-link'){const it=findI(findD(findM(p[0]),p[1]),p[2]);if(!it)break;it.links.push({id:newId,url:'',label:''});bindPath=`link.${p[0]}.${p[1]}.${p[2]}.${newId}.url`}
else if(a==='add-crit'){const it=findI(findD(findM(p[0]),p[1]),p[2]);if(!it)break;it.criteria.push({id:newId,text:''});bindPath=`crit.${p[0]}.${p[1]}.${p[2]}.${newId}.text`}
else if(a==='add-req'){const mm=findM(p[0]);if(!mm)break;mm.project.requirements.push({id:newId,text:''});bindPath=`preq.${p[0]}.${newId}.text`}
else if(a==='add-pcrit'){const mm=findM(p[0]);if(!mm)break;mm.project.criteria.push({id:newId,text:''});bindPath=`pcrit.${p[0]}.${newId}.text`}
else{const mm=findM(p[0]);if(!mm)break;mm.project.refs.push({id:newId,url:'',label:''});bindPath=`pref.${p[0]}.${newId}.url`}
save();ui.focusSel=`[data-bind="${bindPath}"]`;render();break}
case 'del-link':case 'del-crit':case 'del-req':case 'del-pcrit':case 'del-pref':{
const p=ds.path.split('.');
mutate(()=>{
if(a==='del-link'){const it=findI(findD(findM(p[0]),p[1]),p[2]);if(it)it.links=it.links.filter(x=>x.id!==ds.id)}
else if(a==='del-crit'){const it=findI(findD(findM(p[0]),p[1]),p[2]);if(it){it.criteria=it.criteria.filter(x=>x.id!==ds.id);delete it.scores[ds.id]}}
else if(a==='del-req'){const mm=findM(p[0]);if(mm)mm.project.requirements=mm.project.requirements.filter(x=>x.id!==ds.id)}
else if(a==='del-pcrit'){const mm=findM(p[0]);if(mm){mm.project.criteria=mm.project.criteria.filter(x=>x.id!==ds.id);delete mm.project.scores[ds.id]}}
else{const mm=findM(p[0]);if(mm)mm.project.refs=mm.project.refs.filter(x=>x.id!==ds.id)}
},'Элемент удалён');break}
case 'toggle-project':if(m){m.project.enabled=!m.project.enabled;save();render()}break;
case 'tag-del':if(m){m.tags.splice(+ds.idx,1);save();const box=$('#tags-box');if(box){box.outerHTML=tagsBoxHtml(m);icons()}}break;
case 'export':exportData();break;
case 'import':$('#file-import').click();break;
case 'open-grade':openGradeModal(ds.kind,ds.mid,ds.did,ds.iid);break;
case 'grade-set':if(modalCtx&&modalCtx.type==='grade'){modalCtx.scores[ds.cid]=+ds.val;updateGradePreview()}break;
case 'grade-save':saveGrade();break;
case 'grade-clear':{
const c=modalCtx;if(!c||c.type!=='grade')break;
const mm=findM(c.mid);if(!mm)break;
if(c.kind==='proj'){mm.project.scores={};mm.project.completedAt=null}
else{const it=findI(findD(mm,c.did),c.iid);if(it){it.scores={};it.gradedAt=null}}
save();closeModal();render();if(c.returnTo)openEntryModal(c.returnTo.ref);toast('Оценка сброшена',{type:'info'});break}
case 'cal-prev':if(isMobileCal())ui.calDay=addD(ui.calDay||today(),-1);else ui.weekAnchor=addD(ui.weekAnchor||weekStart(today()),-7);render();break;
case 'cal-next':if(isMobileCal())ui.calDay=addD(ui.calDay||today(),1);else ui.weekAnchor=addD(ui.weekAnchor||weekStart(today()),7);render();break;
case 'cal-today':ui.calScrollMem=null;if(isMobileCal())ui.calDay=today();else ui.weekAnchor=weekStart(today());render();break;
case 'cal-day-pick':ui.calDay=ds.date;ui.weekAnchor=weekStart(ds.date);render();break;
case 'cal-month-open':{
if(pop&&pop.anchor===btn){closePopover();break}
const base=isMobileCal()?(ui.calDay||today()):(ui.weekAnchor||weekStart(today()));
const d=fromISO(base);
const meta={type:'calmonth',year:d.getFullYear(),month:d.getMonth(),sy:d.getFullYear()};
openPopover(btn,calMonthPopHtml(meta),'cal-month-pop',meta);break}
case 'cal-mp-year':{if(!pop||pop.meta.type!=='calmonth')break;pop.meta.year+=+ds.dir;refreshPopover(calMonthPopHtml(pop.meta));break}
case 'cal-mp-pick':{if(!pop||pop.meta.type!=='calmonth')break;
const y=pop.meta.year,mo=+ds.m,td=fromISO(today());
const target=(y===td.getFullYear()&&mo===td.getMonth())?today():iso(new Date(y,mo,1));
closePopover();ui.calDay=target;ui.weekAnchor=weekStart(target);ui.calScrollMem=null;render();break}
case 'cal-empty':break;
case 'new-event':{const n=new Date();const st=clamp(Math.ceil((n.getHours()*60+n.getMinutes())/30)*30,DAY_START,DAY_END-60);openEventModal(null,{date:today(),start:min2hm(st),end:min2hm(st+60)});break}
case 'open-event':openEntryModal({eid:ds.id});break;
case 'open-entry':openEntryModal({mid:ds.mid,did:ds.did,iid:ds.iid});break;
case 'evt-edit':openEventModal(ds.id);break;
case 'evt-color':if(modalCtx&&modalCtx.type==='event'){modalCtx.draft.color=ds.color;document.querySelectorAll('#evt-swatches .swatch').forEach(s=>s.classList.toggle('sel',s.dataset.color===ds.color))}break;
case 'evt-save':saveEvent();break;
case 'evt-del':{
const ev=state.events.find(x=>x.id===ds.id);if(!ev)break;
closeModal();
mutate(()=>{state.events=state.events.filter(x=>x.id!==ev.id)},'Событие удалено');break}
case 'ics-open':openIcsModal();break;
case 'ics-mode':if(modalCtx&&modalCtx.type==='ics'){modalCtx.draft.useRange=ds.mode==='range';if(!modalCtx.draft.useRange){modalCtx.draft.from=today();modalCtx.draft.to=null}refreshIcs()}break;
case 'ics-clear-to':if(modalCtx&&modalCtx.type==='ics'){modalCtx.draft.to=null;refreshIcs()}break;
case 'ics-all':if(modalCtx&&modalCtx.type==='ics'){modalCtx.draft.excluded.clear();refreshIcs()}break;
case 'ics-none':if(modalCtx&&modalCtx.type==='ics'){icsCandidates().forEach(x=>modalCtx.draft.excluded.add(x.id));refreshIcs()}break;
case 'ics-download':downloadIcs();break;
case 'menu':{if(pop&&pop.anchor===btn){closePopover();break}openMenu(btn);break}
case 'menu-go':closePopover();goHash(ds.href);break;
case 'search-open':closePopover();searchState.open=true;ui.focusSel='#ms-input';goHash('#/search');break;
case 'search-back':closeSearch();if(history.length>1)history.back();else goHash('#/');break;
case 's-clear':searchState.q='';searchState.active=-1;['#hs-input','#ms-input'].forEach(s=>{const el=$(s);if(el)el.value=''});searchRefresh();break;
case 's-expand':searchState.expanded.has(ds.key)?searchState.expanded.delete(ds.key):searchState.expanded.add(ds.key);searchRefresh();break;
case 's-go':{const x=searchState.items.find(v=>v.key===ds.key);if(x)searchGo(x);break}
case 'tag-custom':{ui.tagInputOpen=ds.mid;const mm=findM(ds.mid);const box=$('#tags-box');if(box&&mm){box.outerHTML=tagsBoxHtml(mm);icons();const inp=$('#tag-input');if(inp)setTimeout(()=>inp.focus(),30)}break}
case 'ctag-open':{
if(!m)break;if(pop&&pop.anchor===btn){closePopover();break}
const avail=state.competencies.filter(c=>!m.compTags.includes(c.id));
openPopover(btn,`<label class="lbl">Компетенция как тег</label><div class="comp-pick">${avail.length?avail.map(c=>`<button class="comp-pick-row pc-${c.color}" data-action="ctag-add" data-mid="${m.id}" data-cid="${c.id}"><span class="dot" style="background:var(--pc-accent)"></span><span>${esc(c.name)}</span></button>`).join(''):'<div class="hint" style="padding:8px">Все компетенции уже добавлены или не созданы.</div>'}</div>`,'comp-pop',{type:'ctag'});break}
case 'ctag-add':{
if(!m)break;if(m.tags.length+m.compTags.length>=6){toast('Максимум 6 тегов',{type:'info'});break}
if(!m.compTags.includes(ds.cid))m.compTags.push(ds.cid);save();closePopover();
const box=$('#tags-box');if(box){box.outerHTML=tagsBoxHtml(m);icons()}break}
case 'ctag-del':{if(!m)break;m.compTags=m.compTags.filter(x=>x!==ds.cid);save();const box=$('#tags-box');if(box){box.outerHTML=tagsBoxHtml(m);icons()}break}
case 'journal-go':ui.scrollSel='#item-'+ds.iid;goHash(`#/module/${ds.mid}/discipline/${ds.did}`);break;
case 'heat-day':{
if(pop&&pop.anchor===btn){closePopover();break}
const dsx=btn.dataset.date,mins=dayMinutes(dsx),n=daySessions(dsx);
openPopover(btn,`<label class="lbl">${fmtLong(dsx)}</label><div style="display:flex;flex-direction:column;gap:6px;font-size:13px"><b>${mins?fmtMins(mins):'Обучения не было'}</b><span class="hint">${n} ${plural(n,['учебная сессия','учебные сессии','учебных сессий'])}${!mins&&state.studyDays.includes(dsx)?' · ручная отметка':''}</span></div>`,'',{type:'heat'});break}
case 'sess-ask':{
if(state.activeSession){openSessModal();break}
const cont=ds.mid?findM(ds.mid):null;
openModal(`<div class="modal-head"><h3>Начать учебную сессию?</h3><button class="icon-btn plain sm" data-action="modal-close"><i data-lucide="x"></i></button></div><div class="modal-body"><p style="color:var(--ink2);font-size:14px">Таймер посчитает время обучения и добавит его в активность дня. Сессия переживёт перезагрузку страницы и переходы между разделами.${cont?'<br><br>После старта откроется модуль «'+esc(cont.name)+'».':''}</p></div><div class="modal-foot"><button class="btn btn-ghost" data-action="modal-close">Отмена</button><button class="btn btn-primary" data-action="sess-start" ${cont?`data-mid="${cont.id}"`:''}><i data-lucide="play"></i>Начать</button></div>`,{type:'sessask'});break}
case 'sess-start':{const mid=ds.mid;startSession();if(mid)goHash('#/module/'+mid);break}
case 'sess-open':openSessModal();break;
case 'sess-stop':stopSession();break;
case 'sess-note-close':hideSessNote();break;
case 'sec-toggle':ui.secOpen.has(ds.id)?ui.secOpen.delete(ds.id):ui.secOpen.add(ds.id);render();break;
case 'add-section':{
if(!d)break;const s={id:uid(),name:'Новый раздел',items:[]};
d.sections.push(s);d.layout.push({kind:'section',id:s.id});save();
ui.focusSel=`[data-bind="sec.${m.id}.${d.id}.${s.id}.name"]`;render();break}
case 'del-section':{
if(!d)break;const s=d.sections.find(x=>x.id===ds.id);if(!s)break;
openConfirm('Удалить раздел?',`Раздел «${s.name}» будет удалён. Его темы и задания останутся в дисциплине — на месте раздела.`,()=>{
mutate(()=>{
const idx=d.layout.findIndex(n=>n.kind==='section'&&n.id===s.id);
const back=s.items.map(id=>({kind:'item',id}));
d.layout.splice(idx<0?d.layout.length:idx,1,...back);
d.sections=d.sections.filter(x=>x.id!==s.id);
d.items.forEach(i=>{if(i.sectionId===s.id)i.sectionId=null});
},'Раздел удалён')});break}
case 'layout-move':{
if(!d)break;
const arr=ds.sid?((d.sections.find(x=>x.id===ds.sid)||{}).items):d.layout;
if(!arr)break;
const idx=ds.sid?arr.indexOf(ds.id):arr.findIndex(n=>n.id===ds.id&&n.kind===(ds.kind==='section'?'section':'item'));
const to=idx+ +ds.dir;
if(idx<0||to<0||to>=arr.length)break;
const t=arr.splice(idx,1)[0];arr.splice(to,0,t);save();render();break}
case 'toggle-repeat':{if(!i)break;i.repeatDays=i.repeatDays?null:7;save();render();break}
case 'inbox-add':openInboxModal();break;
case 'inbox-edit':openInboxModal(ds.id);break;
case 'inb-type':if(modalCtx&&modalCtx.type==='inbox'){modalCtx.draft.type=ds.type;document.querySelectorAll('[data-action="inb-type"]').forEach(b=>b.classList.toggle('sel',b.dataset.type===ds.type));const cw=$('#inb-crit-wrap');if(cw)cw.hidden=ds.type!=='task'}break;
case 'inb-link-add':if(modalCtx&&modalCtx.type==='inbox'){modalCtx.draft.links.push({id:uid(),url:'',label:''});$('#inb-links').innerHTML=draftLinksHtml(modalCtx.draft.links,'data-inb-link');icons()}break;
case 'inb-link-del':if(modalCtx&&modalCtx.type==='inbox'){modalCtx.draft.links=modalCtx.draft.links.filter(x=>x.id!==ds.id);$('#inb-links').innerHTML=draftLinksHtml(modalCtx.draft.links,'data-inb-link');icons()}break;
case 'inb-crit-add':if(modalCtx&&modalCtx.type==='inbox'){modalCtx.draft.criteria.push({id:uid(),text:''});$('#inb-crits').innerHTML=inbCritsHtml(modalCtx.draft.criteria);icons();const inp=$('#inb-crits').querySelector('.sub-row:last-child input');if(inp)inp.focus()}break;
case 'inb-crit-del':if(modalCtx&&modalCtx.type==='inbox'){modalCtx.draft.criteria=modalCtx.draft.criteria.filter(x=>x.id!==ds.id);$('#inb-crits').innerHTML=inbCritsHtml(modalCtx.draft.criteria);icons()}break;
case 'inb-save':{
const c=modalCtx;if(!c||c.type!=='inbox')break;const dr=c.draft;
if(!dr.name.trim()){const er=$('#inb-err');er.textContent='Введите название';er.classList.add('show');break}
dr.links=dr.links.filter(l=>l.url.trim());dr.criteria=(dr.criteria||[]).filter(c=>c.text.trim());if(dr.type!=='task')dr.criteria=[];
if(dr.id){const ix=state.inbox.findIndex(x=>x.id===dr.id);if(ix>=0)state.inbox[ix]=Object.assign({},state.inbox[ix],dr,{name:dr.name.trim()})}
else state.inbox.unshift({id:uid(),type:dr.type,name:dr.name.trim(),description:dr.description,links:dr.links,criteria:dr.criteria,createdAt:Date.now()});
save();closeModal();render();toast('Материал сохранён во входящих',{type:'success'});break}
case 'inbox-del':{
const x=state.inbox.find(v=>v.id===ds.id);if(!x)break;
openConfirm('Удалить материал?',`«${x.name}» будет удалён окончательно, без возможности восстановления.`,()=>{state.inbox=state.inbox.filter(v=>v.id!==x.id);save();render();toast('Материал удалён',{type:'info'})},'Удалить навсегда');break}
case 'inbox-sort':{
const x=state.inbox.find(v=>v.id===ds.id);if(!x)break;
ui.inboxSort={id:x.id,dest:null,open:new Set(state.modules.map(mm=>mm.id))};
openModal(`<div class="modal-head"><h3>Куда положить?</h3><button class="icon-btn plain sm" data-action="modal-close"><i data-lucide="x"></i></button></div><div class="modal-body"><div class="inbox-drag-card" draggable="true" id="inbox-drag-card"><i data-lucide="${x.type==='task'?'clipboard-list':'book-open'}"></i><div><span class="kind-chip ${x.type}">${x.type==='task'?'Задание':'Тема'}</span><b>${esc(x.name)}</b></div></div><p class="hint" style="margin:10px 0">Перетащите карточку на линию вставки или просто нажмите на нужное место. Порядок существующих элементов не меняется.</p><div class="inbox-tree" id="inbox-tree"></div></div><div class="modal-foot"><button class="btn btn-ghost" data-action="modal-close">Отмена</button><button class="btn btn-primary" id="inbox-save-btn" data-action="inbox-place" disabled><i data-lucide="check"></i>Сохранить</button></div>`,{type:'inboxsort'},true);
refreshInboxTree();break}
case 'inbox-toggle':{const st=ui.inboxSort;if(!st)break;st.open.has(ds.key)?st.open.delete(ds.key):st.open.add(ds.key);refreshInboxTree();break}
case 'inbox-slot':{if(!ui.inboxSort)break;ui.inboxSort.dest=ds.dest;refreshInboxTree();break}
case 'inbox-place':{
const st=ui.inboxSort;if(!st||!st.dest)break;
const x=state.inbox.find(v=>v.id===st.id);if(!x)break;
const parts=st.dest.split('|'),mid=parts[0],did=parts[1],sid=parts[2],idx=+parts[3];
const dd=findD(findM(mid),did);if(!dd)break;
const ni=normItem({id:uid(),type:x.type,name:x.name,description:x.description,links:x.links,criteria:x.criteria||[]});
dd.items.push(ni);
if(sid){const sec=dd.sections.find(s=>s.id===sid);if(sec)sec.items.splice(idx,0,ni.id)}
else dd.layout.splice(idx,0,{kind:'item',id:ni.id});
ni.sectionId=sid||null;
state.inbox=state.inbox.filter(v=>v.id!==x.id);
save();closeModal();render();
toast(`«${x.name}» добавлен в «${dd.name}»`,{type:'success',action:{label:'Открыть',fn(){ui.scrollSel='#item-'+ni.id;goHash(`#/module/${mid}/discipline/${did}`)}}});break}
case 'fav-toggle':{
const k=ds.key,ix=state.favorites.findIndex(f=>f.key===k);
if(ix>=0){state.favorites.splice(ix,1);toast('Убрано из избранного',{type:'info'})}
else{state.favorites.unshift({key:k,addedAt:Date.now()});toast('Добавлено в избранное',{type:'success'})}
save();render();refreshEntryModal();break}
case 'fav-expand':ui.favExpand.has(ds.key)?ui.favExpand.delete(ds.key):ui.favExpand.add(ds.key);render();break;
case 'fav-go':ui.scrollSel=ds.scroll;break;
case 'fav-go-event':{const ev=state.events.find(x=>x.id===ds.eid);if(!ev)break;ui.weekAnchor=weekStart(ev.date);ui.calDay=ev.date;goHash('#/calendar');break}
case 'plan-add':openPlanModal();break;
case 'plan-edit':openPlanModal(ds.id);break;
case 'plan-save':{
const c=modalCtx;if(!c||c.type!=='plan')break;const dr=c.draft;
if(dr.type==='module'&&!findM(dr.moduleId)){const er=$('#plan-err');er.textContent='Выберите модуль';er.classList.add('show');break}
let from=weekStart(dr.from),to=weekStart(dr.to);if(diffD(to,from)<0){const t=from;from=to;to=t}
const np={id:dr.id||uid(),type:dr.type,moduleId:dr.type==='module'?dr.moduleId:null,title:dr.title,from,to};
if(dr.id){const ix=state.plan.findIndex(x=>x.id===dr.id);if(ix>=0)state.plan[ix]=np}else state.plan.push(np);
save();closeModal();render();toast('Период сохранён',{type:'success'});break}
case 'plan-del':{
const p=state.plan.find(x=>x.id===ds.id);if(!p)break;
closeModal();mutate(()=>{state.plan=state.plan.filter(x=>x.id!==p.id)},'Период удалён');break}
case 'overdue-toggle':ui.overdueOpen=!ui.overdueOpen;render();break;
case 'home-active-toggle':ui.homeActiveOpen=!ui.homeActiveOpen;render();break;
case 'home-done-toggle':ui.homeDoneOpen=!ui.homeDoneOpen;render();break;
case 'home-proj-info':homeProjInfoModal();break;
case 'home-proj-fav':{
const k=ds.key,ix=state.favorites.findIndex(f=>f.key===k);
if(ix>=0){state.favorites.splice(ix,1);toast('Убрано из избранного',{type:'info'})}
else{state.favorites.unshift({key:k,addedAt:Date.now()});toast('Добавлено в избранное',{type:'success'})}
save();closeModal();render();break}
case 'home-proj-go':{closeModal();const m=findM(ds.mid);if(m)goHash('#/module/'+m.id);break}
case 'ach-toggle':ui.achOpen=!ui.achOpen;render();break;
case 'comp-toggle':ui.compOpen=!ui.compOpen;syncCompPanel();break;
case 'evlink-add':if(modalCtx&&modalCtx.type==='event'){modalCtx.draft.links.push({id:uid(),url:'',label:''});$('#ev-links').innerHTML=draftLinksHtml(modalCtx.draft.links,'data-evlink');icons()}break;
case 'evlink-del':if(modalCtx&&modalCtx.type==='event'){modalCtx.draft.links=modalCtx.draft.links.filter(x=>x.id!==ds.id);$('#ev-links').innerHTML=draftLinksHtml(modalCtx.draft.links,'data-evlink');icons()}break;
case 'modal-close':closeModal();break;
case 'modal-overlay':if(e.target===btn)closeModal();break;
case 'modal-ok':{const c=modalCtx;closeModal();if(c&&c.fn)c.fn();break}
}
});
// #endregion
// #region Закрытие поповеров при скролле и ресайзе
document.addEventListener('pointerdown',e=>{
if(!pop)return;
if(pop.el.classList.contains('wp-pop')){if(e.target===pop.el)closePopover();return}
if(!pop.el.contains(e.target)&&!pop.anchor.contains(e.target))closePopover();
},true);
addEventListener('scroll',e=>{if(pop&&!(e.target instanceof Node&&pop.el.contains(e.target)))closePopover()},true);
addEventListener('resize',()=>closePopover());
// #endregion
