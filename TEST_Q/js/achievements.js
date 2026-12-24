'use strict';
/* ---------- Статистика для наград ---------- */
function achStats(){
  const infos=state.modules.map(m=>moduleInfo(m)),cs=compStats();
  let read=0,graded=0;
  state.modules.forEach(m=>m.disciplines.forEach(d=>d.items.forEach(i=>{
    if(i.type==='topic'&&i.read)read++;
    if(i.type==='task'&&calcGrade(i.criteria,i.scores))graded++;
  })));
  return{
    read,graded,
    modsDone:infos.filter(x=>x.done).length,
    modsTotal:state.modules.length,
    discsDone:discsDoneCount(),
    best:bestStreak(),
    mins:totalMinutes(),
    sessions:state.sessions.length,
    gpa:gpa(),
    gradedN:collectGrades().length,
    projects:state.modules.filter(m=>m.project.enabled&&calcGrade(m.project.criteria,m.project.scores)).length,
    compMax:cs.length?Math.max(...cs.map(c=>c.pct)):0,
    compTopics:cs.length?Math.max(...cs.map(c=>c.topicsDone)):0
  };
}

/* ---------- Каталог наград: 24 (было 25, удалена «Ритм») ---------- */
const ACH=[
  {id:'t1',icon:'sprout',name:'Первые шаги',desc:'Первая изученная тема',tier:'emerald',shape:'circle',test:s=>s.read>=1},
  {id:'t10',icon:'book-open',name:'Книжный червь',desc:'10 изученных тем',tier:'teal',shape:'squircle',test:s=>s.read>=10},
  {id:'t50',icon:'library',name:'Живая библиотека',desc:'50 изученных тем',tier:'gold',shape:'shield',test:s=>s.read>=50},
  {id:'g1',icon:'clipboard-check',name:'Начало пути',desc:'Первое оценённое задание',tier:'bronze',shape:'hex',test:s=>s.graded>=1},
  {id:'g10',icon:'hammer',name:'Практик',desc:'10 выполненных заданий',tier:'coral',shape:'octagon',test:s=>s.graded>=10},
  {id:'g25',icon:'anvil',name:'Мастерская',desc:'25 выполненных заданий',tier:'gold',shape:'banner',test:s=>s.graded>=25},
  {id:'m1',icon:'flag',name:'Финиш модуля',desc:'Первый завершённый модуль',tier:'azure',shape:'pentagon',test:s=>s.modsDone>=1},
  {id:'m3',icon:'route',name:'Марафонец',desc:'3 завершённых модуля',tier:'indigo',shape:'diamond',test:s=>s.modsDone>=3},
  {id:'mall',icon:'crown',name:'Курс закрыт',desc:'Все модули курса завершены',tier:'rare',shape:'star',test:s=>s.modsTotal>0&&s.modsDone===s.modsTotal},
  {id:'d1',icon:'badge-check',name:'Дисциплина сдана',desc:'Первая освоенная дисциплина',tier:'azure',shape:'circle',test:s=>s.discsDone>=1},
  {id:'d5',icon:'shapes',name:'Широкий профиль',desc:'5 освоенных дисциплин',tier:'indigo',shape:'hex',test:s=>s.discsDone>=5},
  {id:'s3',icon:'flame-kindling',name:'Разогрев',desc:'Серия 3 дня',tier:'coral',shape:'squircle',test:s=>s.best>=3},
  {id:'s7',icon:'flame',name:'Системность',desc:'Серия 7 дней',tier:'amber',shape:'octagon',test:s=>s.best>=7},
  {id:'s30',icon:'zap',name:'Железная воля',desc:'Серия 30 дней',tier:'rare',shape:'burst',test:s=>s.best>=30},
  {id:'h1',icon:'clock',name:'Первый час',desc:'1 час обучения',tier:'violet',shape:'diamond',test:s=>s.mins>=60},
  {id:'h10',icon:'hourglass',name:'Погружение',desc:'10 часов обучения',tier:'violet',shape:'pentagon',test:s=>s.mins>=600},
  {id:'h50',icon:'brain',name:'Глубокая работа',desc:'50 часов обучения',tier:'rare',shape:'star',test:s=>s.mins>=3000},
  {id:'gpa4',icon:'star',name:'Отличник',desc:'GPA ≥ 4.0 при 3+ оценках',tier:'silver',shape:'shield',test:s=>s.gpa>=4&&s.gradedN>=3},
  {id:'gpa45',icon:'award',name:'Сумма кум лауде',desc:'GPA ≥ 4.5 при 5+ оценках',tier:'rare',shape:'burst',test:s=>s.gpa>=4.5&&s.gradedN>=5},
  {id:'p1',icon:'presentation',name:'Защита',desc:'Первый завершённый проект',tier:'azure',shape:'shield',test:s=>s.projects>=1},
  {id:'p3',icon:'briefcase',name:'Портфель',desc:'3 завершённых проекта',tier:'gold',shape:'hex',test:s=>s.projects>=3},
  {id:'res',icon:'search',name:'Исследователь',desc:'5 изученных тем одной компетенции',tier:'emerald',shape:'octagon',test:s=>s.compTopics>=5},
  {id:'c50',icon:'trending-up',name:'Половина пути',desc:'Компетенция освоена на 50%',tier:'teal',shape:'diamond',test:s=>s.compMax>=50},
  {id:'c90',icon:'gem',name:'Эксперт',desc:'Компетенция освоена на 90%',tier:'rare',shape:'star',test:s=>s.compMax>=90}
];

function checkAchievements(silent){
  if(!state)return;
  const s=achStats(),fresh=[];
  ACH.forEach(a=>{if(!state.achievements[a.id]&&a.test(s)){state.achievements[a.id]=new Date().toISOString();fresh.push(a)}});
  if(!fresh.length)return;
  save();
  if(!silent){
    const a=fresh[0];
    toast('Достижение: '+a.name+(fresh.length>1?' (+ ещё '+(fresh.length-1)+')':''),{type:'success',duration:6000});
    confetti(innerWidth*.5,innerHeight*.35);
    const p=$('#ach-panel');
    if(p){p.innerHTML=achPanelHtml();icons();sizeAch()}
  }
}

/* ---------- Палитры металлов и камней ---------- */
const ACH_PAL={
  gold:['#FFF6D8','#F7CE5B','#C98A16','#7A4E06'],
  silver:['#FFFFFF','#DCE3EC','#9AA6B6','#5A6472'],
  bronze:['#FFE2C4','#E0A063','#A9662C','#6A3A12'],
  emerald:['#DFFCE9','#5FD69A','#1E9A63','#0B5236'],
  azure:['#E2F4FF','#6FC2F0','#2179B8','#0C4468'],
  indigo:['#E6E7FF','#8C8FF0','#4245B8','#22246A'],
  violet:['#F3E6FF','#BE8CF5','#7A3FC0','#3E1A6B'],
  coral:['#FFE6DA','#FF9A6B','#D2542A','#7A2A12'],
  rose:['#FFE3EE','#FF8FB4','#C93F70','#75143C'],
  teal:['#DDFBF6','#5FD8CB','#189A90','#0A4E4A'],
  amber:['#FFF0D2','#FFC463','#C97A12','#7A4406'],
  rare:['#FFFFFF','#C9F158','#7C3AED','#2A0E63'],
  lock:['#EDEFF3','#C3C8D1','#8A9099','#4A4F58']
};
const ACH_SHAPES={
  circle:'M50 5A45 45 0 1 1 50 95A45 45 0 1 1 50 5Z',
  squircle:'M50 5C80 5 95 20 95 50C95 80 80 95 50 95C20 95 5 80 5 50C5 20 20 5 50 5Z',
  shield:'M50 4L88 17V49C88 72 71 88 50 96C29 88 12 72 12 49V17Z',
  hex:'M50 4L89 27V73L50 96L11 73V27Z',
  octagon:'M32 5H68L95 32V68L68 95H32L5 68V32Z',
  banner:'M16 8H84V70L50 94L16 70Z',
  pentagon:'M50 4L95 37L78 92H22L5 37Z',
  diamond:'M50 3L96 50L50 97L4 50Z',
  star:'M50 3L61.8 33.8L94.7 35.5L69 56.2L77.6 88L50 70L22.4 88L31 56.2L5.3 35.5L38.2 33.8Z',
  burst:'M50 2L58.3 19.1L74 10.4L72.6 27.4L89.6 26L80.9 41.7L98 50L80.9 58.3L89.6 74L72.6 72.6L74 89.6L58.3 80.9L50 98L41.7 80.9L26 89.6L27.4 72.6L10.4 74L19.1 58.3L2 50L19.1 41.7L10.4 26L27.4 27.4L26 10.4L41.7 19.1Z'
};
function achPal(tier){return ACH_PAL[tier]||ACH_PAL.gold}

/* ---------- Генератор объёмной медали ---------- */
function achObjHtml(a,idx,unlocked){
  const id='ao'+idx,pal=unlocked?achPal(a.tier):ACH_PAL.lock;
  const[hi,mid,lo,deep]=pal;
  const d=ACH_SHAPES[a.shape]||ACH_SHAPES.circle;
  const icon=unlocked?a.icon:'lock';
  const rare=unlocked&&a.tier==='rare';
  const face='translate(50 50) scale(.86) translate(-50 -50)';
  const rim='translate(50 50) scale(.93) translate(-50 -50)';
  const mint='translate(50 50) scale(.76) translate(-50 -50)';
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const holoGrad=rare?`<linearGradient id="${id}h" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#C9F158" stop-opacity="0"/>
<stop offset=".26" stop-color="#C9F158" stop-opacity=".55"/>
<stop offset=".44" stop-color="#7C3AED" stop-opacity=".5"/>
<stop offset=".6" stop-color="#6BA4FF" stop-opacity=".5"/>
<stop offset=".78" stop-color="#FF8FB4" stop-opacity=".45"/>
<stop offset="1" stop-color="#C9F158" stop-opacity="0"/>
${still?'':'<animateTransform attributeName="gradientTransform" type="rotate" from="0 .5 .5" to="360 .5 .5" dur="6s" repeatCount="indefinite"/>'}
</linearGradient>`:'';
  return`<span class="ach-medal shape-${a.shape}" data-tier="${a.tier}" data-unlocked="${unlocked?1:0}">
<svg class="ach-obj" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
<defs>
<linearGradient id="${id}b" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="${hi}"/><stop offset=".38" stop-color="${mid}"/><stop offset="1" stop-color="${deep}"/></linearGradient>
<linearGradient id="${id}f" x1=".2" y1=".05" x2=".8" y2="1"><stop offset="0" stop-color="${hi}"/><stop offset=".3" stop-color="${mid}"/><stop offset=".78" stop-color="${lo}"/><stop offset="1" stop-color="${deep}"/></linearGradient>
<radialGradient id="${id}s" cx=".32" cy=".2" r=".72"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".5" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="${id}g" cx=".7" cy=".88" r=".62"><stop offset="0" stop-color="${hi}" stop-opacity=".5"/><stop offset="1" stop-color="${hi}" stop-opacity="0"/></radialGradient>
<linearGradient id="${id}e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".45" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="${deep}" stop-opacity=".5"/></linearGradient>
${holoGrad}
</defs>
<path d="${d}" fill="url(#${id}b)"/>
<path d="${d}" fill="url(#${id}f)" transform="${face}"/>
<path d="${d}" fill="url(#${id}g)" transform="${face}"/>
${rare?`<path class="ach-holo-path" d="${d}" fill="url(#${id}h)" transform="${face}"/>`:''}
<path d="${d}" fill="url(#${id}s)" transform="${face}"/>
<path d="${d}" fill="none" stroke="url(#${id}e)" stroke-width="2.4" transform="${rim}"/>
<path d="${d}" fill="none" stroke="${deep}" stroke-opacity=".35" stroke-width="1.2"/>
${unlocked?`<path d="${d}" fill="none" stroke="${hi}" stroke-opacity=".3" stroke-width=".8" stroke-dasharray="2 3" transform="${mint}"/>`:''}
</svg>
<span class="ach-ic"><i data-lucide="${icon}"></i></span>
<span class="ach-shine"></span>
</span>`;
}
function achDefsHtml(){
  return`<svg class="ach-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>
<linearGradient id="ldzIc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f2f4f8"/><stop offset="1" stop-color="#cfd6e0"/></linearGradient>
<linearGradient id="ldzIcL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6fa"/><stop offset="1" stop-color="#b9c0cb"/></linearGradient>
</defs></svg>`;
}

/* ---------- 3D-tilt: одно делегирование на document ---------- */
let achTiltEl=null,achTiltRaf=null,achRX=0,achRY=0,achTRX=0,achTRY=0;
function achTiltTick(){
  if(!achTiltEl){achTiltRaf=null;return}
  achRX+=(achTRX-achRX)*.18;achRY+=(achTRY-achRY)*.18;
  achTiltEl.style.transform=`perspective(900px) rotateX(${achRX.toFixed(2)}deg) rotateY(${achRY.toFixed(2)}deg)`;
  if(Math.abs(achTRX-achRX)<.2&&Math.abs(achTRY-achRY)<.2&&achTRX===0&&achTRY===0){
    achTiltEl.style.transform='';achTiltEl=null;achTiltRaf=null;return;
  }
  achTiltRaf=requestAnimationFrame(achTiltTick);
}
function achTiltReset(){
  achTRX=0;achTRY=0;
  if(achTiltEl){achTiltEl.style.setProperty('--mx','34%');achTiltEl.style.setProperty('--my','26%')}
  if(!achTiltRaf)achTiltRaf=requestAnimationFrame(achTiltTick);
}
document.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const card=e.target.closest&&e.target.closest('.ach');
  const medal=card?card.querySelector('.ach-medal'):null;
  if(!medal){if(achTiltEl)achTiltReset();return}
  if(achTiltEl!==medal){if(achTiltEl)achTiltEl.style.transform='';achTiltEl=medal;achRX=0;achRY=0}
  const r=card.getBoundingClientRect();
  const dx=(e.clientX-(r.left+r.width/2))/(r.width/2);
  const dy=(e.clientY-(r.top+r.height/2))/(r.height/2);
  achTRY=clamp(dx*18,-22,22);achTRX=clamp(-dy*14,-16,16);
  medal.style.setProperty('--mx',clamp((e.clientX-r.left)/r.width*100,0,100).toFixed(1)+'%');
  medal.style.setProperty('--my',clamp((e.clientY-r.top)/r.height*100,0,100).toFixed(1)+'%');
  if(!achTiltRaf)achTiltRaf=requestAnimationFrame(achTiltTick);
},{passive:true});
document.addEventListener('pointerleave',()=>achTiltReset());
addEventListener('scroll',()=>{if(achTiltEl)achTiltReset()},true);

/* ---------- Панель достижений ---------- */
function achPanelHtml(){
  const got=ACH.filter(a=>state.achievements[a.id]).length;
  return`<div class="panel-title"><i data-lucide="trophy"></i>Достижения<span class="count-badge">${got}/${ACH.length}</span><span class="ach-prog"><span class="bar" style="--p:${ACH.length?got/ACH.length:0}"><i></i></span></span></div>
<div class="ach-clip${ui.achOpen?' open':''}" id="ach-clip"><div class="ach-grid" id="ach-grid">${ACH.map((a,i)=>{
    const un=state.achievements[a.id];
    return`<div class="ach${un?' unlocked':' locked'} tier-${a.tier}" data-ach="${a.id}" data-tip="${esc(a.desc)}${un?`<span class='tt-sub'>Получено ${fmtLong(un.slice(0,10))}</span>`:`<span class='tt-sub'>Ещё закрыто</span>`}">${achObjHtml(a,i,!!un)}<b>${esc(a.name)}</b><span class="ach-date">${un?fmtLong(un.slice(0,10)):'закрыто'}</span></div>`;
  }).join('')}</div></div>
<div class="ach-foot"><span class="hint">${ui.achOpen?'Полная коллекция наград':'Листайте ленту вбок'}</span><button class="exp-btn" data-action="ach-toggle" id="ach-toggle"><i data-lucide="chevron-${ui.achOpen?'up':'down'}"></i>${ui.achOpen?'Свернуть':'Все награды'}</button></div>`;
}
function sizeAch(){const c=$('#ach-clip');if(c)c.classList.toggle('open',ui.achOpen)}
act('ach-toggle',()=>{ui.achOpen=!ui.achOpen;render()});