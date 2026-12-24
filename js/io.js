// #region Импорт и экспорт JSON
function exportData(){
try{
const payload={app:'larpdeez',version:3,exportedAt:new Date().toISOString(),data:state};
const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`larpdeez-${today()}.json`;
document.body.appendChild(a);a.click();a.remove();
setTimeout(()=>URL.revokeObjectURL(a.href),4000);
toast('Резервная копия выгружена',{type:'success'});
}catch{toast('Не удалось выгрузить данные',{type:'error'})}
}
async function importFile(file){
if(!file)return;
let parsed;
try{parsed=JSON.parse(await file.text())}
catch{toast('Файл повреждён: это не корректный JSON. Данные не изменены.',{type:'error',duration:6000});return}
const raw=parsed&&typeof parsed==='object'&&parsed.data?parsed.data:parsed;
if(!raw||typeof raw!=='object'||Array.isArray(raw)||(!Array.isArray(raw.modules)&&!raw.course)){
toast('Файл не похож на резервную копию larpdeez. Данные не изменены.',{type:'error',duration:6000});return;
}
let next;
try{next=normalize(raw)}catch{toast('Не удалось разобрать структуру файла. Данные не изменены.',{type:'error'});return}
openConfirm('Импортировать данные?',`В файле: ${next.modules.length} ${plural(next.modules.length,['модуль','модуля','модулей'])}, ${next.events.length} ${plural(next.events.length,['событие','события','событий'])}. Текущие данные будут заменены.`,()=>{
state=next;applyTheme();
if(!save()){toast('Данные импортированы, но не поместились в хранилище целиком.',{type:'error',duration:7000})}
ui.weekAnchor=null;location.hash='#/';render({top:true});
toast('Импорт завершён',{type:'success'});
},'Импортировать');
}
// #endregion

// #region Drag-and-drop сортировка
let dragCtx=null;
function clearDropMarks(){document.querySelectorAll('.drop-before').forEach(x=>x.classList.remove('drop-before'));document.querySelectorAll('.drop-end').forEach(x=>x.classList.remove('drop-end'))}
function sortArray(list,mid,did){
if(list==='modules')return state.modules;
if(list==='discs'){const m=findM(mid);return m?m.disciplines:null}
if(list==='items'){const d=findD(findM(mid),did);return d?d.items:null}
return null;
}
function applyOrder(list,mid,did,ids){const arr=sortArray(list,mid,did);if(!arr)return;arr.sort((a,b)=>ids.indexOf(a.id)-ids.indexOf(b.id));save();render()}
function dragAllowed(target){
if(!dragCtx)return false;
if(dragCtx.list==='modules'||dragCtx.list==='discs')return target.dataset.sortlist===dragCtx.list;
if(dragCtx.mid!==target.dataset.mid||dragCtx.did!==target.dataset.did)return false;
const tl=target.dataset.sortlist;
if(dragCtx.kind==='section')return tl==='layout';
return tl==='layout'||tl==='secitems';
}
function removeFromContainers(d,id,kind){
if(kind==='section'){d.layout=d.layout.filter(n=>!(n.kind==='section'&&n.id===id));return}
d.layout=d.layout.filter(n=>!(n.kind==='item'&&n.id===id));
d.sections.forEach(s=>s.items=s.items.filter(x=>x!==id));
}
function applyLayoutDrop(d,target,dragId,kind,beforeId){
removeFromContainers(d,dragId,kind);
if(target.dataset.sortlist==='secitems'){
const sec=d.sections.find(s=>s.id===target.dataset.sid);if(!sec)return;
const idx=beforeId?sec.items.indexOf(beforeId):sec.items.length;
sec.items.splice(idx<0?sec.items.length:idx,0,dragId);
}else{
const node={kind,id:dragId};
const idx=beforeId?d.layout.findIndex(n=>n.id===beforeId&&n.kind===(kind==='section'?'section':'item')):-1;
if(idx>=0)d.layout.splice(idx,0,node);else d.layout.push(node);
}
const owner={};d.sections.forEach(s=>s.items.forEach(id=>owner[id]=s.id));
d.items.forEach(i=>i.sectionId=owner[i.id]||null);
save();render();
}
document.addEventListener('dragstart',e=>{
const h=e.target.closest&&e.target.closest('[data-drag]');if(!h)return;
const listEl=h.closest('[data-sortlist]');if(!listEl)return;
dragCtx={id:h.dataset.drag,list:listEl.dataset.sortlist,kind:h.dataset.dragkind||'item',mid:listEl.dataset.mid,did:listEl.dataset.did};
try{e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',h.dataset.drag)}catch{}
const card=listEl.querySelector(`:scope > [data-drag="${h.dataset.drag}"]`);
if(card)requestAnimationFrame(()=>card.classList.add('dragging'));
});
document.addEventListener('dragover',e=>{
if(!dragCtx)return;
const list=e.target.closest&&e.target.closest('[data-sortlist]');
if(!list||!dragAllowed(list))return;
e.preventDefault();clearDropMarks();
const cards=[...list.querySelectorAll(':scope > [data-drag]')].filter(c=>c.dataset.drag!==dragCtx.id);
const after=cards.find(c=>{const r=c.getBoundingClientRect();return e.clientY<r.top+r.height/2});
if(after)after.classList.add('drop-before');else list.classList.add('drop-end');
});
document.addEventListener('drop',e=>{
if(!dragCtx)return;
const list=e.target.closest&&e.target.closest('[data-sortlist]');
if(!list||!dragAllowed(list)){clearDropMarks();return}
e.preventDefault();
const before=list.querySelector(':scope > .drop-before');
const mid=list.dataset.mid,did=list.dataset.did,l=list.dataset.sortlist,ctx=dragCtx;
clearDropMarks();dragCtx=null;
if(l==='modules'||l==='discs'||l==='items'){
const ids=[...list.querySelectorAll(':scope > [data-drag]')].map(c=>c.dataset.drag).filter(id=>id!==ctx.id);
if(before)ids.splice(ids.indexOf(before.dataset.drag),0,ctx.id);else ids.push(ctx.id);
applyOrder(l,mid,did,ids);
}else{
const d=findD(findM(mid),did);if(!d)return;
applyLayoutDrop(d,list,ctx.id,ctx.kind,before?before.dataset.drag:null);
}
});
document.addEventListener('dragend',()=>{clearDropMarks();document.querySelectorAll('.dragging').forEach(x=>x.classList.remove('dragging'));dragCtx=null});
// #endregion

// #region Привязка полей (автосохранение без перерендера)
function applyBind(path,val,el){
const p=path.split('.'),k=p.shift();
if(k==='course'){state.course[p[0]]=val}
else if(k==='profile'){state.profile[p[0]]=p[0]==='bio'?val.slice(0,200):val}
else if(k==='comp'){const c=state.competencies.find(x=>x.id===p[0]);if(c)c.name=val.slice(0,40)}
else if(k==='module'){const m=findM(p[0]);if(!m)return;m[p[1]]=p[1]==='description'?val.slice(0,200):val}
else if(k==='disc'){const d=findD(findM(p[0]),p[1]);if(d)d[p[2]]=val}
else if(k==='sec'){const d=findD(findM(p[0]),p[1]);const s=d&&d.sections.find(x=>x.id===p[2]);if(s)s.name=val}
else if(k==='item'){const i=findI(findD(findM(p[0]),p[1]),p[2]);if(i)i[p[3]]=p[3]==='repeatDays'?(+val>0?clamp(Math.round(+val),1,365):null):val}
else if(k==='link'||k==='ilink'){const i=findI(findD(findM(p[0]),p[1]),p[2]);const l=i&&i.links.find(x=>x.id===p[3]);if(l)l[p[4]]=val}
else if(k==='crit'){const i=findI(findD(findM(p[0]),p[1]),p[2]);const c=i&&i.criteria.find(x=>x.id===p[3]);if(c)c.text=val}
else if(k==='proj'){const m=findM(p[0]);if(m)m.project[p[1]]=val}
else if(k==='preq'||k==='pcrit'){const m=findM(p[0]);if(!m)return;const arr=k==='preq'?m.project.requirements:m.project.criteria;const it=arr.find(x=>x.id===p[1]);if(it)it.text=val}
else if(k==='pref'){const m=findM(p[0]);const r=m&&m.project.refs.find(x=>x.id===p[1]);if(r)r[p[2]]=val}
if(el&&el.dataset.counter){const c=$(el.dataset.counter);if(c)c.textContent=`${val.length} / ${el.maxLength>0?el.maxLength:'∞'}`}
}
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
if(e.target.id==='icon-filter'&&pop){const g=$('#icon-grid');if(g){g.innerHTML=iconGridHtml(e.target.value,pop.meta.current);icons()}}
});
document.addEventListener('focusout',e=>{const t=e.target.closest('.time-input');if(!t)return;const p=parseHM(t.value);if(p)t.value=p;});
document.addEventListener('change',e=>{
if(e.target.id==='avatar-file'){const f=e.target.files[0];e.target.value='';readAvatar(f).then(url=>{state.profile.avatar=url;save();render();toast('Аватар обновлён',{type:'success'})}).catch(err=>toast(err.message,{type:'error'}));return}
if(e.target.hasAttribute('data-evt-allday')&&modalCtx&&modalCtx.type==='event'){modalCtx.draft.allDay=e.target.checked;document.querySelectorAll('.time-sel .time-input').forEach(i=>i.disabled=e.target.checked);const lbl=e.target.closest('.evt-toggle');if(lbl)lbl.classList.toggle('on',e.target.checked);icons();return}
const ics=e.target.closest('input[data-ics-id]');
if(ics&&modalCtx&&modalCtx.type==='ics'){
ics.checked?modalCtx.draft.excluded.delete(ics.dataset.icsId):modalCtx.draft.excluded.add(ics.dataset.icsId);
const row=ics.closest('.ics-row');if(row)row.classList.toggle('on',ics.checked);
const c=$('#ics-count');if(c)c.textContent=icsSelected().length}
});
// #endregion
// #region Клавиатура
document.addEventListener('keydown',e=>{
if(e.key==='Escape'){
if(e.target&&e.target.id==='tag-input'){ui.tagInputOpen=null;const m=findM(e.target.dataset.mid);const box=$('#tags-box');if(box&&m){box.outerHTML=tagsBoxHtml(m);icons()}e.target.blur();return}
if(pop)closePopover();else if(modalCtx)closeModal();return}
if(e.target.id==='tag-input'){
const m=findM(e.target.dataset.mid);if(!m)return;
if(e.key==='Enter'||e.key===','){
e.preventDefault();
const v=e.target.value.trim().replace(/^#/,'').slice(0,16);
if(!v)return;
if(m.tags.length+m.compTags.length>=6){toast('Максимум 6 тегов',{type:'info'});return}
if(m.tags.includes(v)){e.target.value='';return}
m.tags.push(v);save();ui.tagInputOpen=null;
const box=$('#tags-box');if(box){box.outerHTML=tagsBoxHtml(m);icons()}
}else if(e.key==='Backspace'&&!e.target.value&&m.tags.length){
m.tags.pop();save();
const box=$('#tags-box');if(box){box.outerHTML=tagsBoxHtml(m);icons();const inp=$('#tag-input');if(inp)inp.focus()}
}
}
});
// #endregion
// #region Разметка пикеров даты и времени
function timeRangePopHtml(meta){
return`<label class="lbl">${meta.eid?'Время события':'Время выполнения'}</label>
<div class="time-sel"><div><label class="lbl">Начало</label><input class="field time-input" id="tr-start" value="${esc(meta.start||'')}" placeholder="08:00" inputmode="numeric" maxlength="5" autocomplete="off"></div><div><label class="lbl">Конец</label><input class="field time-input" id="tr-end" value="${esc(meta.end||'')}" placeholder="09:00" inputmode="numeric" maxlength="5" autocomplete="off"></div></div>
<p class="hint" style="margin-top:8px">Начало 08:00–22:30 · конец 08:30–23:00</p>
<div class="pop-foot">${meta.eid?'<span></span>':'<button class="btn btn-ghost sm" data-action="tr-clear" style="color:var(--danger)">Без времени</button>'}<button class="btn btn-primary sm" data-action="tr-save">Готово</button></div>`;
}
function datePopHtml(meta){
return miniCal(meta.month,{sel:meta.value,prefix:'pp'})+`<div class="pop-foot"><span style="display:flex;gap:6px"><button class="btn btn-ghost sm" data-action="pp-today">Сегодня</button><button class="btn btn-ghost sm" data-action="pp-tomorrow">Завтра</button></span>${meta.value?'<button class="btn btn-ghost sm" data-action="pp-clear" style="color:var(--danger)">Убрать дату</button>':''}</div>`;
}
// #endregion
