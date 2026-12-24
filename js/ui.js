// #region Всплывающие окна (поповеры)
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
// #endregion
// #region Модальные окна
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
// #endregion
// #region Уведомления и конфетти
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
const ctx=c.getContext('2d');
const p=accentPal();
const cols=[p.a,'#E68150','#7C94E9','#DF77AC','#DBAF3D','#67B57B'];
const ps=Array.from({length:64},()=>({x,y,vx:(Math.random()-.5)*10,vy:-Math.random()*9-3,s:Math.random()*6+4,r:Math.random()*Math.PI,vr:(Math.random()-.5)*.3,c:cols[Math.random()*cols.length|0],l:70+Math.random()*30}));
let f=0;
(function tick(){ctx.clearRect(0,0,c.width,c.height);let alive=false;
for(const q of ps){if(q.l<=0)continue;alive=true;q.l--;q.x+=q.vx;q.y+=q.vy;q.vy+=.28;q.r+=q.vr;
ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.r);ctx.globalAlpha=Math.min(1,q.l/30);ctx.fillStyle=q.c;ctx.fillRect(-q.s/2,-q.s/2,q.s,q.s*.62);ctx.restore()}
if(alive&&f++<170)requestAnimationFrame(tick);else c.remove()})();
}
// #endregion

// #region Подсказки (единый набор определений и слушателей)
function showTip(html,x,y){let t=$('#float-tip');if(!t){t=document.createElement('div');t.id='float-tip';document.body.appendChild(t)}t.innerHTML=html;t.classList.add('on');const w=t.offsetWidth,h=t.offsetHeight;t.style.left=clamp(x+14,8,innerWidth-w-8)+'px';t.style.top=(y-h-12<8?y+18:y-h-12)+'px'}
function hideTip(){const t=$('#float-tip');if(t)t.classList.remove('on')}
document.addEventListener('pointerover',e=>{const el=e.target.closest('[data-tip]');if(el)showTip(el.dataset.tip,e.clientX,e.clientY)});
document.addEventListener('pointermove',e=>{const el=e.target.closest('[data-tip]');if(el)showTip(el.dataset.tip,e.clientX,e.clientY);else hideTip()});
document.addEventListener('pointerout',e=>{if(e.target.closest('[data-tip]'))hideTip()});
addEventListener('scroll',hideTip,true);
// #endregion
