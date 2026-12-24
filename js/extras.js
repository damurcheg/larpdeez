// #region Избранное: произвольный порядок карточек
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
// #endregion
// #region Доработки: normalize-обёртка, обработчики, drag входящих, viewport
const ldzNormalizeBase=normalize;
normalize=function(r){
const s=ldzNormalizeBase(r);
const seen=new Set();
s.inboxSections=(r&&Array.isArray(r.inboxSections)?r.inboxSections:[]).map(x=>(x&&typeof x==='object'&&x.id&&!seen.has(String(x.id))&&seen.add(String(x.id)))?{id:String(x.id),name:str(x.name,'Раздел').slice(0,60)}:null).filter(Boolean);
const secIds=new Set(s.inboxSections.map(x=>x.id));
s.inbox.forEach(x=>{if(!x.sectionId||!secIds.has(x.sectionId))x.sectionId=null});
return s;
};
// Модалки: реальная высота viewport (клавиатура iOS)
function ldzVV(){const h=window.visualViewport?Math.round(visualViewport.height):innerHeight;document.documentElement.style.setProperty('--vvh',h+'px')}
if(window.visualViewport){visualViewport.addEventListener('resize',ldzVV);visualViewport.addEventListener('scroll',ldzVV)}
addEventListener('resize',ldzVV);ldzVV();
// Новые действия (журнал, week-picker, разделы входящих)
document.addEventListener('click',e=>{
const btn=e.target.closest('[data-action]');if(!btn)return;
const a=btn.dataset.action,ds=btn.dataset;
switch(a){
case 'jr-open':openEntryModal({mid:ds.mid,did:ds.did,iid:ds.iid});break;
case 'wp-open':{
if(pop&&pop.anchor===btn){closePopover();break}
if(!modalCtx||modalCtx.type!=='plan')break;
const v=modalCtx.draft[ds.field],w=weekStart(validISO(v)?v:today());
const mo={y:fromISO(w).getFullYear(),m:fromISO(w).getMonth()};
openPopover(btn,weekPickHtml({month:mo,value:w}),'wp-pop',{type:'weekpick',field:ds.field,month:mo,value:w});break}
case 'wp-prev':case 'wp-next':{
if(!pop||pop.meta.type!=='weekpick')break;
const mo=pop.meta.month;mo.m+=a==='wp-next'?1:-1;if(mo.m<0){mo.m=11;mo.y--}if(mo.m>11){mo.m=0;mo.y++}
refreshPopover(weekPickHtml(pop.meta));break}
case 'wp-pick':case 'wp-today':{
if(!pop||pop.meta.type!=='weekpick')break;
const meta=pop.meta,w=a==='wp-today'?weekStart(today()):ds.week;
closePopover();
if(modalCtx&&modalCtx.type==='plan'){modalCtx.draft[meta.field]=w;const lbl=$(meta.field==='from'?'#plan-from-lbl':'#plan-to-lbl');if(lbl)lbl.textContent=weekRangeLabel(w)}
break}
case 'inbsec-add':openInboxSectionModal();break;
case 'inbsec-edit':openInboxSectionModal(ds.id);break;
case 'inbsec-save':{
ensureInbox();
const inp=$('#inbsec-name'),v=inp?inp.value.trim():'';
if(!v){const er=$('#inbsec-err');if(er){er.textContent='Введите название';er.classList.add('show')}break}
if(ds.id){const s=state.inboxSections.find(x=>x.id===ds.id);if(s)s.name=v}
else state.inboxSections.push({id:uid(),name:v});
save();closeModal();render();break}
case 'inbsec-del':{
const s=state.inboxSections.find(x=>x.id===ds.id);if(!s)break;
openConfirm('Удалить раздел?',`Раздел «${s.name}» будет удалён. Его элементы вернутся в общий список входящих.`,()=>{
mutate(()=>{state.inbox.forEach(x=>{if(x.sectionId===s.id)x.sectionId=null});state.inboxSections=state.inboxSections.filter(x=>x.id!==s.id)},'Раздел удалён')});break}
case 'inbsec-up':case 'inbsec-down':{
const i=state.inboxSections.findIndex(x=>x.id===ds.id),to=i+(a==='inbsec-down'?1:-1);
if(i<0||to<0||to>=state.inboxSections.length)break;
const[t]=state.inboxSections.splice(i,1);state.inboxSections.splice(to,0,t);save();render();break}
case 'inbsec-move':openInboxSectionMove(ds.id);break;
case 'inbsec-dest':closeModal();inboxSectionTransfer(ds.id,ds.mid,ds.did);break;
}
});
// Drag входящих: карточки между разделами и общим списком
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
// #endregion
