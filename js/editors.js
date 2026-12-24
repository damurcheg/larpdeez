'use strict';
/* ---------- Общие блоки редактора ---------- */
function storageMeter(){
  let size=0;try{size=new Blob([JSON.stringify(state)]).size}catch{}
  const p=clamp(size/(5*1024*1024),0,1);
  return`<div class="hint">Занято в localStorage: <b class="mono">${(size/1024).toFixed(0)} КБ</b> из ~5 МБ</div><div class="meter${p>.8?' warn':''}" style="--p:${p}"><i></i></div>`;
}
function edCollapse(id,icon,title,inner,open){
  return`<div class="panel ed-section ed-collapse reveal${open?' open':''}">
<button class="ed-collapse-head" data-action="ed-toggle" data-block="${id}" aria-expanded="${open}">
<span class="ec-ic"><i data-lucide="${icon}"></i></span><b>${title}</b>
<span class="ec-hint">${open?'Свернуть':'Раскрыть'}</span><i data-lucide="chevron-${open?'up':'down'}"></i>
</button>
${open?`<div class="ed-collapse-body">${inner}</div>`:''}
</div>`;
}

/* ---------- Компетенции: привязки ---------- */
function compLinkEntity(meta){
  if(meta.kind==='proj'){const m=findM(meta.mid);return m?m.project:null}
  return findI(findD(findM(meta.mid),meta.did),meta.iid);
}
function compLinksHtml(ids,limit,kind,attrs){
  const boxId='cl-'+kind+'-'+attrs.replace(/[^a-z0-9]/gi,'');
  const sel=(ids||[]).map(id=>state.competencies.find(c=>c.id===id)).filter(Boolean);
  return`<div class="tag-box" id="${boxId}">${sel.map(c=>`<span class="tag pc-${c.color}"><i data-lucide="${c.icon||'gem'}" style="width:12px;height:12px"></i>${esc(c.name)}<button data-action="comp-unlink" data-cid="${c.id}" data-kind="${kind}" ${attrs} aria-label="Убрать"><i data-lucide="x"></i></button></span>`).join('')}${sel.length<limit?`<button class="add-line" data-action="comp-link-open" data-kind="${kind}" ${attrs} style="height:28px;padding:0 11px"><i data-lucide="plus"></i>Добавить компетенцию</button>`:`<span class="hint">лимит ${limit}</span>`}</div>`;
}
function compLinkPopHtml(meta){
  const ent=compLinkEntity(meta);if(!ent)return'';
  if(!state.competencies.length)return`<div class="hint" style="padding:10px;max-width:240px">Сначала создайте компетенции в редакторе курса.</div><div class="pop-foot"><span></span><a class="btn btn-soft sm" href="#/editor">Открыть редактор</a></div>`;
  return`<label class="lbl">Компетенции · до ${meta.limit}</label><div class="comp-pick">${state.competencies.map(c=>{const on=ent.compIds.includes(c.id);return`<button class="comp-pick-row pc-${c.color}${on?' on':''}" data-action="comp-link-toggle" data-cid="${c.id}" ${!on&&ent.compIds.length>=meta.limit?'disabled':''}><span class="dot" style="background:var(--pc-accent)"></span><span>${esc(c.name)}</span>${on?'<i data-lucide="check"></i>':''}</button>`}).join('')}</div><div class="pop-foot"><span></span><button class="btn btn-primary sm" data-action="comp-link-done">Готово</button></div>`;
}
function refreshCompLinksBox(meta){
  const ent=compLinkEntity(meta);if(!ent)return;
  const attrs=meta.kind==='proj'?`data-mid="${meta.mid}"`:`data-mid="${meta.mid}" data-did="${meta.did}" data-iid="${meta.iid}"`;
  const box=document.getElementById('cl-'+meta.kind+'-'+attrs.replace(/[^a-z0-9]/gi,''));
  if(box){box.outerHTML=compLinksHtml(ent.compIds,meta.limit,meta.kind,attrs);icons()}
}

/* ---------- Редактор курса ---------- */
function editCoursePage(){
  const infoInner=`<div class="form-stack">
<div><label class="lbl" for="c-name">Название курса</label><input id="c-name" class="field" data-bind="course.name" value="${esc(state.course.name)}" placeholder="Например: Продуктовый дизайн"></div>
<div><label class="lbl" for="c-desc">Описание</label><textarea id="c-desc" class="field" data-bind="course.description" rows="3" placeholder="О чём этот курс">${esc(state.course.description)}</textarea></div>
<div><label class="lbl">Акцент интерфейса</label>${accentOptions()}<p class="hint" style="margin-top:8px">Влияет на весь интерфейс и аватар-заглушку. Цвета модулей независимы.</p></div>
<div><label class="lbl">Обложка курса</label>${swatchRow('cover','',state.course.coverColor)}
<div class="hero-cover pc-${state.course.coverColor}" style="height:110px;border-radius:14px;margin-top:14px;border:1px solid var(--border)"></div></div>
</div>`;
  const profileInner=`<p class="hint" style="margin-bottom:14px">Имя и аватар видны в паспорте и меню.</p>
<div class="profile-bento">
<div class="pb-av">${avatarHtml(84)}
<input type="file" id="avatar-file" accept="image/*" hidden>
<div class="profile-av-btns">
<button class="btn btn-soft sm" data-action="avatar-upload"><i data-lucide="upload"></i>Загрузить</button>
${state.profile.avatar?'<button class="btn btn-ghost sm av-del" data-action="avatar-remove"><i data-lucide="trash-2"></i>Убрать</button>':''}
</div><span class="hint">Заглушка — в акценте курса</span></div>
<div class="pb-fields">
<div><label class="lbl">Имя</label><input class="field" data-bind="profile.name" value="${esc(state.profile.name)}" placeholder="Как вас зовут"></div>
<div><label class="lbl">Специализация</label><input class="field" data-bind="profile.specialization" value="${esc(state.profile.specialization)}" placeholder="Product Design"></div>
<div class="pb-bio"><label class="lbl">О себе</label><textarea class="field" rows="2" maxlength="200" data-bind="profile.bio" data-counter="#bio-count" placeholder="Пара слов о себе">${esc(state.profile.bio)}</textarea><div class="counter" id="bio-count">${state.profile.bio.length} / 200</div></div>
</div>
</div>`;
  return`<div class="page">
<a class="back-link" href="#/"><i data-lucide="arrow-left"></i>Главная</a>
<div class="page-head"><h1>Редактор курса</h1><span class="autosave"><i data-lucide="check"></i>Автосохранение</span></div>
${edCollapse('info','file-text','Основная информация',infoInner,ui.edOpen.info)}
${edCollapse('profile','user-round','Персональный профиль',profileInner,ui.edOpen.profile)}
<div class="panel ed-section reveal" style="--d:70ms">
<div class="panel-title"><i data-lucide="layers"></i>Структура курса</div>
<p class="hint" style="margin-bottom:12px">Перетаскивайте модули за ручку. Название и иконка меняются прямо в карточке.</p>
<div class="sort-list" data-sortlist="modules">
${state.modules.map((m,i)=>moduleTreeHtml(m,i)).join('')}
</div>
<button class="add-line" data-action="add-module" style="margin-top:12px"><i data-lucide="plus"></i>Добавить модуль</button>
</div>
<div class="panel ed-section reveal" style="--d:140ms">
<div class="panel-title"><i data-lucide="gem"></i>Компетенции</div>
<p class="hint" style="margin-bottom:12px">Привязывайте к темам, заданиям и проектам. Прогресс: тема +1, задание +1, проект +3.</p>
<div class="comp-ed-grid">${state.competencies.map(c=>`<div class="sort-row comp-ed-row pc-${c.color}">
<button class="row-ic" data-action="comp-pick" data-id="${c.id}" title="Иконка и цвет"><i data-lucide="${c.icon||'gem'}"></i></button>
<input class="field inline" data-bind="comp.${c.id}.name" value="${esc(c.name)}" placeholder="Название компетенции">
<button class="icon-btn plain sm danger" data-action="del-comp" data-id="${c.id}" title="Удалить компетенцию"><i data-lucide="trash-2"></i></button>
</div>`).join('')}</div>
<button class="add-line" data-action="add-comp" style="margin-top:12px"><i data-lucide="plus"></i>Добавить компетенцию</button>
</div>
<div class="panel ed-section reveal" style="--d:180ms">
<div class="panel-title"><i data-lucide="hard-drive"></i>Данные</div>
${storageMeter()}
<p class="hint">Экспорт сохраняет всё в один JSON: курс, оценки, события, сессии, профиль.</p>
<div class="data-btns">
<button class="btn btn-primary" data-action="export"><i data-lucide="download"></i>Экспорт JSON</button>
<button class="btn btn-soft" data-action="import"><i data-lucide="upload"></i>Импорт JSON</button>
</div>
<div id="cloud-panel" style="margin-top:18px;padding-top:16px;border-top:1px solid var(--border)">
<div class="panel-title"><i data-lucide="github"></i>GitHub-хранилище</div>
<div class="hint">Статус: <b id="cloud-status">…</b> · <span id="gh-repo-label"></span></div>
<div class="ed-row2" style="margin-top:12px">
<div><label class="lbl">Логин входа</label><input class="field" id="cl-login" autocomplete="username"></div>
<div><label class="lbl">Текущий пароль / запасной код</label><input class="field" id="cl-cur" type="password" autocomplete="current-password"></div>
</div>
<div class="ed-row2" style="margin-top:12px">
<div><label class="lbl">Новый пароль</label><input class="field" id="cl-new" type="password" autocomplete="new-password"></div>
<div><label class="lbl">Повторите новый</label><input class="field" id="cl-new2" type="password" autocomplete="new-password"></div>
</div>
<div class="data-btns">
<button class="btn btn-primary" id="cl-save"><i data-lucide="key-round"></i>Сохранить доступ</button>
<button class="btn btn-soft" id="cl-rec"><i data-lucide="shield"></i>Новый запасной код</button>
<button class="btn btn-ghost" id="gh-disconnect"><i data-lucide="log-out"></i>Отключить GitHub</button>
</div>
<p class="hint" style="margin-top:10px">Данные шифруются паролем и лежат в приватном репозитории. Токен — только в этом браузере.</p>
</div>
</div></div>`;
}

/* ---------- Теги модуля ---------- */
function tagsBoxHtml(m){
  const total=m.tags.length+m.compTags.length,full=total>=6;
  const comps=m.compTags.map(id=>state.competencies.find(c=>c.id===id)).filter(Boolean);
  const inpOpen=ui.tagInputOpen===m.id;
  return`<div class="tag-box" id="tags-box">
${comps.map(c=>`<span class="tag pc-${c.color}"><i data-lucide="${c.icon||'gem'}" style="width:12px;height:12px"></i>${esc(c.name)}<button data-action="ctag-del" data-mid="${m.id}" data-cid="${c.id}" aria-label="Убрать"><i data-lucide="x"></i></button></span>`).join('')}
${m.tags.map((t,i)=>`<span class="tag">${esc(t)}<button data-action="tag-del" data-mid="${m.id}" data-idx="${i}" aria-label="Удалить тег"><i data-lucide="x"></i></button></span>`).join('')}
${full?'':inpOpen
?`<input id="tag-input" class="field" data-mid="${m.id}" maxlength="16" placeholder="свой тег + Enter" data-autofocus>`
:`<button class="add-line" data-action="tag-custom" data-mid="${m.id}" style="height:28px;padding:0 10px"><i data-lucide="plus"></i>Свой тег</button>`}
${!full?`<button class="add-line" data-action="ctag-open" data-mid="${m.id}" style="height:28px;padding:0 12px">Компетенция</button>`:''}
</div>`;
}
/* Клавиатура тега — вызывается из общего keydown в app.js */
function tagKey(e){
  if(!e.target||e.target.id!=='tag-input')return false;
  const m=findM(e.target.dataset.mid);if(!m)return false;
  const box=$('#tags-box');
  if(e.key==='Escape'){
    ui.tagInputOpen=null;
    if(box){box.outerHTML=tagsBoxHtml(m);icons()}
    e.target.blur();return true;
  }
  if(e.key==='Enter'||e.key===','){
    e.preventDefault();
    const v=e.target.value.trim().replace(/^#/,'').slice(0,16);
    if(!v)return true;
    if(m.tags.length+m.compTags.length>=6){toast('Максимум 6 тегов',{type:'info'});return true}
    if(m.tags.includes(v)){e.target.value='';return true}
    m.tags.push(v);save();ui.tagInputOpen=null;
    if(box){box.outerHTML=tagsBoxHtml(m);icons()}
    return true;
  }
  if(e.key==='Backspace'&&!e.target.value&&m.tags.length){
    m.tags.pop();save();
    if(box){box.outerHTML=tagsBoxHtml(m);icons();const inp=$('#tag-input');if(inp)inp.focus()}
    return true;
  }
  return false;
}

/* ---------- Редактор модуля ---------- */
function editModulePage(m){
  const p=m.project;
  return`<div class="page">
<a class="back-link" href="#/editor"><i data-lucide="arrow-left"></i>Редактор курса</a>
<div class="page-head"><h1>Модуль</h1><span class="autosave"><i data-lucide="check"></i>Автосохранение</span></div>
<div class="panel ed-section reveal pc-${m.color}">
<div class="title-row">
<button class="icon-pick" data-action="open-icon" data-kind="module" data-mid="${m.id}" title="Выбрать иконку"><i data-lucide="${m.icon}"></i></button>
<input class="field big" style="flex:1;min-width:0" data-bind="module.${m.id}.name" value="${esc(m.name)}" placeholder="Название модуля" data-module-name>
</div>
<label class="lbl">Цвет модуля</label>
${swatchRow('module',`data-mid="${m.id}"`,m.color)}
<div style="margin-top:16px"><label class="lbl" for="m-desc">Описание · до 200 символов</label>
<textarea id="m-desc" class="field" rows="2" maxlength="200" data-bind="module.${m.id}.description" data-counter="#mdesc-count" placeholder="Коротко о содержании">${esc(m.description)}</textarea>
<div class="counter" id="mdesc-count">${m.description.length} / 200</div></div>
<div style="margin-top:12px"><label class="lbl">Теги · до 6, каждый до 16 символов</label>${tagsBoxHtml(m)}</div>
</div>
<div class="panel ed-section reveal" style="--d:70ms">
<div class="panel-title"><i data-lucide="library"></i>Дисциплины · максимум 5</div>
<p class="hint" style="margin-bottom:12px">Перетаскивайте для порядка. Название меняется здесь же.</p>
<div class="sort-list" data-sortlist="discs" data-mid="${m.id}">
${m.disciplines.map((d,i)=>`<div class="sort-row disc-ed-row pc-${d.color}" data-drag="${d.id}" data-list="discs">
<span class="grip" draggable="true" data-drag="${d.id}" data-list="discs" title="Перетащить"><i data-lucide="grip-vertical"></i></span>
<button class="row-ic" data-action="open-icon" data-kind="disc" data-mid="${m.id}" data-did="${d.id}" title="Иконка дисциплины"><i data-lucide="${d.icon}"></i></button>
<input class="field inline disc-name" data-bind="disc.${m.id}.${d.id}.name" value="${esc(d.name)}" placeholder="Название дисциплины">
<span class="hint mono disc-count" style="white-space:nowrap">${d.items.length} эл.</span>
<div class="disc-acts">${arrows('discs',`data-mid="${m.id}"`,d.id,i,m.disciplines.length)}
<a class="icon-btn plain sm" href="#/editor/discipline/${m.id}/${d.id}" title="Редактор дисциплины"><i data-lucide="chevron-right"></i></a>
<button class="icon-btn plain sm danger" data-action="del-disc" data-mid="${m.id}" data-id="${d.id}" title="Удалить дисциплину"><i data-lucide="trash-2"></i></button></div>
</div>`).join('')}
</div>
<button class="add-line" data-action="add-disc" data-mid="${m.id}" style="margin-top:12px" ${m.disciplines.length>=5?'disabled':''}><i data-lucide="plus"></i>${m.disciplines.length>=5?'Лимит 5 дисциплин':'Добавить дисциплину'}</button>
</div>
<div class="panel ed-section reveal pc-${m.color}" style="--d:140ms">
<div class="panel-title"><i data-lucide="flag"></i>Финальный проект</div>
<div class="proj-toggle-row">
<label class="switch"><input type="checkbox" data-action="toggle-project" data-mid="${m.id}" ${p.enabled?'checked':''}><i></i></label>
<div><b>${p.enabled?'Проект включён':'Проект отключён'}</b><span>${p.enabled?'Модуль завершится после проекта.':'Модуль завершится после всех заданий.'}</span></div>
</div>
${p.enabled?`<div class="form-stack" style="margin-top:18px">
<div><label class="lbl">Название проекта</label><input class="field" data-bind="proj.${m.id}.name" value="${esc(p.name)}" placeholder="Название финального проекта"></div>
<div><label class="lbl">Описание</label><textarea class="field" rows="4" data-bind="proj.${m.id}.description" placeholder="Что сделать и в каком формате сдать">${esc(p.description)}</textarea></div>
<div><label class="lbl">Требования</label>${textListEditor(p.requirements,m.id,'add-req','del-req','Требование','preq')}</div>
<div><label class="lbl">Критерии · по ним выставляется оценка</label>${textListEditor(p.criteria,m.id,'add-pcrit','del-pcrit','Критерий','pcrit')}</div>
<div><label class="lbl">Референсы</label>${linksEditor(p.refs,m.id,'add-pref','del-pref','pref')}</div>
<div><label class="lbl">Компетенции проекта · до 6</label>${compLinksHtml(p.compIds,6,'proj',`data-mid="${m.id}"`)}</div>
</div>`:''}
</div>
<div class="danger-zone"><button class="btn btn-danger" data-action="del-module" data-id="${m.id}"><i data-lucide="trash-2"></i>Удалить модуль</button></div>
</div>`;
}

/* ---------- Редактор дисциплины ---------- */
function layoutArrows(m,d,id,kind,sid){
  return`<span class="row-arrows"><button data-action="layout-move" data-mid="${m.id}" data-did="${d.id}" data-id="${id}" data-kind="${kind}" ${sid?`data-sid="${sid}"`:''} data-dir="-1" aria-label="Вверх"><i data-lucide="chevron-up"></i></button><button data-action="layout-move" data-mid="${m.id}" data-did="${d.id}" data-id="${id}" data-kind="${kind}" ${sid?`data-sid="${sid}"`:''} data-dir="1" aria-label="Вниз"><i data-lucide="chevron-down"></i></button></span>`;
}
function itemEdHtml(m,d,i,sid){
  const open=ui.expanded.has(i.id),path=m.id+'.'+d.id+'.'+i.id,g=i.type==='task'?calcGrade(i.criteria,i.scores):null;
  const attrs=`data-mid="${m.id}" data-did="${d.id}" data-iid="${i.id}"`;
  return`<div class="item-ed ${i.type}" data-drag="${i.id}" data-dragkind="item" data-list="${sid?'secitems':'layout'}">
<div class="item-ed-head">
<span class="grip" draggable="true" data-drag="${i.id}" data-dragkind="item" title="Перетащить"><i data-lucide="grip-vertical"></i></span>
<span class="kind-chip ${i.type}">${i.type==='topic'?'Тема':'Задание'}</span>
<input class="field inline item" data-bind="item.${path}.name" value="${esc(i.name)}" placeholder="Название">
${g?letterChip(g.g):''}
${layoutArrows(m,d,i.id,'item',sid)}
<button class="btn btn-ghost sm" data-action="expand-item" data-id="${i.id}"><i data-lucide="chevron-${open?'up':'down'}"></i>${open?'Свернуть':'Развернуть'}</button>
<a class="icon-btn plain sm" href="#/module/${m.id}/discipline/${d.id}" title="Открыть страницу элемента"><i data-lucide="arrow-up-right"></i></a>
<button class="icon-btn plain sm danger" data-action="del-item" data-mid="${m.id}" data-did="${d.id}" data-id="${i.id}" title="Удалить"><i data-lucide="trash-2"></i></button>
</div>
${open?`<div class="item-ed-body">
<div><label class="lbl">Описание</label><textarea class="field" rows="3" data-bind="item.${path}.description" placeholder="Что изучить или сделать">${esc(i.description)}</textarea></div>
<div><label class="lbl">Ссылки</label>${linksEditor(i.links,path,'add-link','del-link','link')}</div>
<div><label class="lbl">Компетенции · до 3</label>${compLinksHtml(i.compIds,3,'item',attrs)}</div>
${i.type==='topic'?`<div class="repeat-row"><label class="switch"><input type="checkbox" data-action="toggle-repeat" data-mid="${m.id}" data-did="${d.id}" data-iid="${i.id}" ${i.repeatDays?'checked':''}><i></i></label><div style="flex:1;min-width:160px"><b style="font-size:13.5px">Повторить через</b><span class="hint" style="display:block">При отметке «прочитано» создастся событие в календаре</span></div>${i.repeatDays?`<input class="field inline" style="max-width:90px" type="number" min="1" max="365" data-bind="item.${path}.repeatDays" value="${i.repeatDays}"><span class="hint">дн.</span>`:''}</div>`:''}
${i.type==='task'?`<div><label class="lbl">Критерии оценивания</label>${textListEditor(i.criteria,path,'add-crit','del-crit','Критерий','crit')}<p class="hint" style="margin-top:8px">Без критериев задание не оценить. Каждый — от 1 до 5.</p></div>`:''}
</div>`:''}
</div>`;
}
function secEdHtml(m,d,e){
  const s=e.s;
  return`<div class="sec-ed" data-drag="${s.id}" data-dragkind="section" data-list="layout">
<div class="sec-ed-head">
<span class="grip" draggable="true" data-drag="${s.id}" data-dragkind="section" title="Перетащить раздел"><i data-lucide="grip-vertical"></i></span>
<span class="sec-ic"><i data-lucide="folder"></i></span>
<input class="field inline" data-bind="sec.${m.id}.${d.id}.${s.id}.name" value="${esc(s.name)}" placeholder="Название раздела">
<span class="hint mono">${s.items.length} эл.</span>
${layoutArrows(m,d,s.id,'section')}
<button class="icon-btn plain sm danger" data-action="del-section" data-mid="${m.id}" data-did="${d.id}" data-id="${s.id}" title="Удалить раздел"><i data-lucide="trash-2"></i></button>
</div>
<div class="sort-list sec-inner" data-sortlist="secitems" data-mid="${m.id}" data-did="${d.id}" data-sid="${s.id}">
${e.items.map(i=>itemEdHtml(m,d,i,s.id)).join('')}
${!e.items.length?'<div class="hint sec-empty">Перетащите сюда темы и задания</div>':''}
</div></div>`;
}
function editDiscPage(m,d){
  return`<div class="page">
<a class="back-link" href="#/editor/module/${m.id}"><i data-lucide="arrow-left"></i>${esc(m.name)}</a>
<div class="page-head"><h1>Дисциплина</h1><span class="autosave"><i data-lucide="check"></i>Автосохранение</span></div>
<div class="panel ed-section reveal pc-${d.color}">
<div class="title-row">
<button class="icon-pick" data-action="open-icon" data-kind="disc" data-mid="${m.id}" data-did="${d.id}" title="Выбрать иконку"><i data-lucide="${d.icon}"></i></button>
<input class="field big" style="flex:1;min-width:0" data-bind="disc.${m.id}.${d.id}.name" value="${esc(d.name)}" placeholder="Название дисциплины">
</div>
<label class="lbl">Цвет дисциплины</label>
${swatchRow('disc',`data-mid="${m.id}" data-did="${d.id}"`,d.color)}
</div>
<div class="panel ed-section reveal" style="--d:70ms">
<div class="panel-title"><i data-lucide="list-checks"></i>Темы, задания и разделы</div>
<div style="display:flex;gap:9px;flex-wrap:wrap;margin-bottom:6px">
<button class="btn btn-soft sm" data-action="add-item" data-type="topic" data-mid="${m.id}" data-did="${d.id}"><i data-lucide="book-open"></i>Добавить тему</button>
<button class="btn btn-soft sm" data-action="add-item" data-type="task" data-mid="${m.id}" data-did="${d.id}"><i data-lucide="clipboard-list"></i>Добавить задание</button>
<button class="btn btn-soft sm" data-action="add-section" data-mid="${m.id}" data-did="${d.id}"><i data-lucide="folder-plus"></i>Добавить раздел</button>
</div>
<p class="hint" style="margin-bottom:14px">Перетаскивайте элементы в разделы и обратно. Порядок сохраняется при просмотре.</p>
<div class="sort-list pc-${d.color}" data-sortlist="layout" data-mid="${m.id}" data-did="${d.id}">
${discEntries(d).map(e=>e.kind==='section'?secEdHtml(m,d,e):itemEdHtml(m,d,e.i)).join('')}
</div>
${!d.items.length&&!d.sections.length?'<div class="hint" style="text-align:center;padding:16px">Список пуст — добавьте тему, задание или раздел.</div>':''}
</div>
<div class="danger-zone"><button class="btn btn-danger" data-action="del-disc" data-mid="${m.id}" data-id="${d.id}"><i data-lucide="trash-2"></i>Удалить дисциплину</button></div>
</div>`;
}

/* ---------- Экспорт и импорт JSON ---------- */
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
    if(!save())toast('Данные импортированы, но не поместились в хранилище целиком.',{type:'error',duration:7000});
    ui.weekAnchor=null;location.hash='#/';render({top:true});
    toast('Импорт завершён',{type:'success'});
  },'Импортировать');
}

/* ---------- Drag-and-drop сортировка ---------- */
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

/* ---------- Подсписки: ссылки / критерии / требования / референсы ---------- */
function addSub(kind,path){
  const p=String(path).split('.'),newId=uid();let bindPath;
  if(kind==='link'){const it=findI(findD(findM(p[0]),p[1]),p[2]);if(!it)return;it.links.push({id:newId,url:'',label:''});bindPath=`link.${p[0]}.${p[1]}.${p[2]}.${newId}.url`}
  else if(kind==='crit'){const it=findI(findD(findM(p[0]),p[1]),p[2]);if(!it)return;it.criteria.push({id:newId,text:''});bindPath=`crit.${p[0]}.${p[1]}.${p[2]}.${newId}.text`}
  else if(kind==='req'){const m=findM(p[0]);if(!m)return;m.project.requirements.push({id:newId,text:''});bindPath=`preq.${p[0]}.${newId}.text`}
  else if(kind==='pcrit'){const m=findM(p[0]);if(!m)return;m.project.criteria.push({id:newId,text:''});bindPath=`pcrit.${p[0]}.${newId}.text`}
  else{const m=findM(p[0]);if(!m)return;m.project.refs.push({id:newId,url:'',label:''});bindPath=`pref.${p[0]}.${newId}.url`}
  save();ui.focusSel=`[data-bind="${bindPath}"]`;render();
}
function delSub(kind,path,id){
  const p=String(path).split('.');
  mutate(()=>{
    if(kind==='link'){const it=findI(findD(findM(p[0]),p[1]),p[2]);if(it)it.links=it.links.filter(x=>x.id!==id)}
    else if(kind==='crit'){const it=findI(findD(findM(p[0]),p[1]),p[2]);if(it){it.criteria=it.criteria.filter(x=>x.id!==id);delete it.scores[id]}}
    else if(kind==='req'){const m=findM(p[0]);if(m)m.project.requirements=m.project.requirements.filter(x=>x.id!==id)}
    else if(kind==='pcrit'){const m=findM(p[0]);if(m){m.project.criteria=m.project.criteria.filter(x=>x.id!==id);delete m.project.scores[id]}}
    else{const m=findM(p[0]);if(m)m.project.refs=m.project.refs.filter(x=>x.id!==id)}
  },'Элемент удалён');
}
['link','crit','req','pcrit','pref'].forEach(k=>{
  act('add-'+k,(btn,ds)=>addSub(k,ds.path));
  act('del-'+k,(btn,ds)=>delSub(k,ds.path,ds.id));
});

/* ---------- Действия редакторов ---------- */
act('ed-toggle',(btn,ds)=>{const b=ds.block;if(b&&ui.edOpen[b]!==undefined){ui.edOpen[b]=!ui.edOpen[b];render()}});
act('set-accent',(btn,ds)=>{state.course.accent=mapAccent(ds.accent);applyTheme();save();render();toast('Цвет курса: '+accentPal().name,{type:'success'})});
act('set-color',(btn,ds)=>{
  if(ds.kind==='comp'){const c=state.competencies.find(x=>x.id===ds.id);if(c){c.color=mapColor(ds.color);save();render()}return}
  if(ds.kind==='cover'){state.course.coverColor=mapColor(ds.color);save();render();return}
  const ent=ds.kind==='module'?findM(ds.mid):findD(findM(ds.mid),ds.did);
  if(ent){ent.color=ds.color;save();render()}
});
act('open-icon',(btn,ds)=>{
  if(pop&&pop.anchor===btn){closePopover();return}
  const ent=ds.kind==='module'?findM(ds.mid):findD(findM(ds.mid),ds.did);if(!ent)return;
  const meta={type:'icon',kind:ds.kind,mid:ds.mid,did:ds.did,current:ent.icon,shown:ICON_PAGE};
  openPopover(btn,iconPickerHtml(ent.icon),'icon-pop',meta);
  const f=$('#icon-filter');if(f)setTimeout(()=>f.focus(),60);
});
act('comp-pick',(btn,ds)=>{
  if(pop&&pop.anchor===btn){closePopover();return}
  const c=state.competencies.find(x=>x.id===ds.id);if(!c)return;
  const meta={type:'compick',kind:'comp',id:c.id,current:c.icon||'gem',shown:ICON_PAGE};
  const colorHtml=`<label class="lbl">Цвет компетенции</label>${swatchRow('comp',`data-id="${c.id}"`,c.color)}`;
  openPopover(btn,iconPickerHtml(c.icon||'gem',colorHtml),'icon-pop',meta);
  const f=$('#icon-filter');if(f)setTimeout(()=>f.focus(),60);
});
act('pp-icon',(btn,ds)=>{
  if(!pop)return;const meta=pop.meta;closePopover();
  if(meta.kind==='comp'){const c=state.competencies.find(x=>x.id===meta.id);if(c){c.icon=ds.icon;save();render()}return}
  const ent=meta.kind==='module'?findM(meta.mid):findD(findM(meta.mid),meta.did);
  if(ent){ent.icon=ds.icon;save();render()}
});
act('add-comp',()=>{
  const c={id:uid(),name:'Новая компетенция',icon:'gem',color:Object.keys(COLORS)[state.competencies.length%Object.keys(COLORS).length]};
  state.competencies.push(c);save();ui.focusSel=`[data-bind="comp.${c.id}.name"]`;render();
});
act('del-comp',(btn,ds)=>{
  const c=state.competencies.find(x=>x.id===ds.id);if(!c)return;
  openConfirm('Удалить компетенцию?',`«${c.name}» удалится вместе с прогрессом и привязками. Восстановление невозможно.`,()=>{
    state.competencies=state.competencies.filter(x=>x.id!==c.id);
    state.modules.forEach(m=>{
      m.compTags=m.compTags.filter(id=>id!==c.id);
      m.project.compIds=m.project.compIds.filter(id=>id!==c.id);
      m.disciplines.forEach(d=>d.items.forEach(i=>i.compIds=i.compIds.filter(id=>id!==c.id)));
    });
    save();render();toast('Компетенция удалена',{type:'info'});
  },'Удалить навсегда');
});
act('comp-link-open',(btn,ds)=>{
  if(pop&&pop.anchor===btn){closePopover();return}
  const limit=ds.kind==='proj'?6:3;
  const meta={type:'complink',kind:ds.kind,mid:ds.mid,did:ds.did,iid:ds.iid,limit};
  openPopover(btn,compLinkPopHtml(meta),'comp-pop',meta);
});
act('comp-link-toggle',(btn,ds)=>{
  if(!pop||pop.meta.type!=='complink')return;
  const meta=pop.meta,ent=compLinkEntity(meta);if(!ent)return;
  const ix=ent.compIds.indexOf(ds.cid);
  if(ix>=0)ent.compIds.splice(ix,1);else if(ent.compIds.length<meta.limit)ent.compIds.push(ds.cid);
  save();refreshPopover(compLinkPopHtml(meta));refreshCompLinksBox(meta);
});
act('comp-link-done',()=>closePopover());
act('comp-unlink',(btn,ds)=>{
  const ent=ds.kind==='proj'?findM(ds.mid)?.project:findI(findD(findM(ds.mid),ds.did),ds.iid);
  if(!ent)return;
  ent.compIds=ent.compIds.filter(x=>x!==ds.cid);save();render();
});
act('add-module',()=>{
  const nm={id:uid(),name:'Новый модуль',icon:'book',color:'gray',description:'',tags:[],compTags:[],disciplines:[],project:normProject({enabled:false})};
  state.modules.push(nm);save();
  ui.focusSel='[data-module-name]';location.hash=`#/editor/module/${nm.id}`;
});
act('del-module',(btn,ds)=>{
  const m=findM(ds.id);if(!m)return;
  openConfirm('Удалить модуль?',`«${m.name}» со всеми дисциплинами и оценками будет удалён. Действие можно отменить.`,()=>{
    mutate(()=>{state.modules=state.modules.filter(x=>x.id!==m.id);if(route().name==='editModule')location.hash='#/editor'},'Модуль удалён');
  });
});
act('add-disc',(btn,ds)=>{
  const m=findM(ds.mid);if(!m)return;
  if(m.disciplines.length>=5){toast('Максимум 5 дисциплин в модуле',{type:'info'});return}
  const nd={id:uid(),name:'Новая дисциплина',icon:'book-open',color:m.color,items:[],sections:[],layout:[]};
  m.disciplines.push(nd);save();ui.focusSel=`[data-bind="disc.${m.id}.${nd.id}.name"]`;render();
});
act('del-disc',(btn,ds)=>{
  const m=findM(ds.mid);if(!m)return;const d=findD(m,ds.id);if(!d)return;
  openConfirm('Удалить дисциплину?',`«${d.name}» и всё её содержимое будут удалены. Действие можно отменить.`,()=>{
    mutate(()=>{m.disciplines=m.disciplines.filter(x=>x.id!==d.id);if(route().name==='editDisc')location.hash=`#/editor/module/${m.id}`},'Дисциплина удалена');
  });
});
act('add-item',(btn,ds)=>{
  const m=findM(ds.mid),d=findD(m,ds.did);if(!d)return;
  const ni={id:uid(),type:ds.type==='task'?'task':'topic',name:ds.type==='task'?'Новое задание':'Новая тема',description:'',links:[],read:false,dueDate:null,dueTime:null,dueTimeEnd:null,criteria:[],scores:{},gradedAt:null,compIds:[],repeatDays:null,repeatEventId:null,sectionId:null};
  d.items.push(ni);d.layout.push({kind:'item',id:ni.id});ui.expanded.add(ni.id);save();
  ui.focusSel=`[data-bind="item.${m.id}.${d.id}.${ni.id}.name"]`;render();
});
act('del-item',(btn,ds)=>{
  const d=findD(findM(ds.mid),ds.did);if(!d)return;const it=findI(d,ds.id);if(!it)return;
  mutate(()=>{
    d.items=d.items.filter(x=>x.id!==it.id);
    d.layout=d.layout.filter(n=>!(n.kind==='item'&&n.id===it.id));
    d.sections.forEach(s=>s.items=s.items.filter(x=>x!==it.id));
    ui.expanded.delete(it.id);
  },`${it.type==='topic'?'Тема удалена':'Задание удалено'}`);
});
act('expand-item',(btn,ds)=>{ui.expanded.has(ds.id)?ui.expanded.delete(ds.id):ui.expanded.add(ds.id);render()});
act('move',(btn,ds)=>{
  const arr=sortArray(ds.list,ds.mid,ds.did);if(!arr)return;
  const idx=arr.findIndex(x=>x.id===ds.id),to=idx+ +ds.dir;
  if(idx<0||to<0||to>=arr.length)return;
  const[t]=arr.splice(idx,1);arr.splice(to,0,t);save();render();
});
act('toggle-project',(btn,ds)=>{const m=findM(ds.mid);if(m){m.project.enabled=!m.project.enabled;save();render()}});
act('toggle-repeat',(btn,ds)=>{
  const i=findI(findD(findM(ds.mid),ds.did),ds.iid);if(!i)return;
  i.repeatDays=i.repeatDays?null:7;save();render();
});
act('add-section',(btn,ds)=>{
  const m=findM(ds.mid),d=findD(m,ds.did);if(!d)return;
  const s={id:uid(),name:'Новый раздел',items:[]};
  d.sections.push(s);d.layout.push({kind:'section',id:s.id});save();
  ui.focusSel=`[data-bind="sec.${m.id}.${d.id}.${s.id}.name"]`;render();
});
act('del-section',(btn,ds)=>{
  const d=findD(findM(ds.mid),ds.did);if(!d)return;
  const s=d.sections.find(x=>x.id===ds.id);if(!s)return;
  openConfirm('Удалить раздел?',`Раздел «${s.name}» удалится. Его темы и задания останутся в дисциплине — на месте раздела.`,()=>{
    mutate(()=>{
      const idx=d.layout.findIndex(n=>n.kind==='section'&&n.id===s.id);
      const back=s.items.map(id=>({kind:'item',id}));
      d.layout.splice(idx<0?d.layout.length:idx,1,...back);
      d.sections=d.sections.filter(x=>x.id!==s.id);
      d.items.forEach(i=>{if(i.sectionId===s.id)i.sectionId=null});
    },'Раздел удалён');
  });
});
act('layout-move',(btn,ds)=>{
  const d=findD(findM(ds.mid),ds.did);if(!d)return;
  const arr=ds.sid?((d.sections.find(x=>x.id===ds.sid)||{}).items):d.layout;
  if(!arr)return;
  const idx=ds.sid?arr.indexOf(ds.id):arr.findIndex(n=>n.id===ds.id&&n.kind===(ds.kind==='section'?'section':'item'));
  const to=idx+ +ds.dir;
  if(idx<0||to<0||to>=arr.length)return;
  const t=arr.splice(idx,1)[0];arr.splice(to,0,t);save();render();
});
act('tag-custom',(btn,ds)=>{
  ui.tagInputOpen=ds.mid;const m=findM(ds.mid),box=$('#tags-box');
  if(box&&m){box.outerHTML=tagsBoxHtml(m);icons();const inp=$('#tag-input');if(inp)setTimeout(()=>inp.focus(),30)}
});
act('tag-del',(btn,ds)=>{
  const m=findM(ds.mid);if(!m)return;
  m.tags.splice(+ds.idx,1);save();
  const box=$('#tags-box');if(box){box.outerHTML=tagsBoxHtml(m);icons()}
});
act('ctag-open',(btn,ds)=>{
  const m=findM(ds.mid);if(!m)return;
  if(pop&&pop.anchor===btn){closePopover();return}
  const avail=state.competencies.filter(c=>!m.compTags.includes(c.id));
  openPopover(btn,`<label class="lbl">Компетенция как тег</label><div class="comp-pick">${avail.length?avail.map(c=>`<button class="comp-pick-row pc-${c.color}" data-action="ctag-add" data-mid="${m.id}" data-cid="${c.id}"><span class="dot" style="background:var(--pc-accent)"></span><span>${esc(c.name)}</span></button>`).join(''):'<div class="hint" style="padding:8px">Все компетенции уже добавлены или не созданы.</div>'}</div>`,'comp-pop',{type:'ctag'});
});
act('ctag-add',(btn,ds)=>{
  const m=findM(ds.mid);if(!m)return;
  if(m.tags.length+m.compTags.length>=6){toast('Максимум 6 тегов',{type:'info'});return}
  if(!m.compTags.includes(ds.cid))m.compTags.push(ds.cid);
  save();closePopover();
  const box=$('#tags-box');if(box){box.outerHTML=tagsBoxHtml(m);icons()}
});
act('ctag-del',(btn,ds)=>{
  const m=findM(ds.mid);if(!m)return;
  m.compTags=m.compTags.filter(x=>x!==ds.cid);save();
  const box=$('#tags-box');if(box){box.outerHTML=tagsBoxHtml(m);icons()}
});
act('export',()=>exportData());
act('import',()=>$('#file-import').click());

/* ---------- Вложенное дерево редактора курса ---------- */
function moduleTreeHtml(m,i){
  const inf=moduleInfo(m),open=ui.edTree.mods.has(m.id);
  return`<div class="sort-row mod-ed-row pc-${m.color}" data-drag="${m.id}" data-list="modules" style="flex-wrap:wrap">
<span class="grip" draggable="true" data-drag="${m.id}" data-list="modules" title="Перетащить"><i data-lucide="grip-vertical"></i></span>
<button class="row-ic" data-action="open-icon" data-kind="module" data-mid="${m.id}" title="Выбрать иконку"><i data-lucide="${m.icon}"></i></button>
<div class="mer-main">
<input class="field inline" data-bind="module.${m.id}.name" value="${esc(m.name)}" placeholder="Название модуля">
<div class="mer-meta">
<span class="mer-chip"><i data-lucide="library"></i>${m.disciplines.length} ${plural(m.disciplines.length,['дисциплина','дисциплины','дисциплин'])}</span>
${inf.done
?`<span class="mer-done">${inf.mg?`${letterChip(inf.mg)}<b>${inf.mg.toFixed(1)}</b>`:'<i data-lucide="check-check"></i>зачёт'}</span>`
:`<span class="mer-prog"><span class="bar" style="--p:${inf.progress}"><i></i></span><b>${Math.round(inf.progress*100)}%</b></span>`}
</div>
</div>
<div class="mer-acts">
${arrows('modules','',m.id,i,state.modules.length)}
<button class="icon-btn plain sm" data-action="mod-toggle" data-mid="${m.id}" title="${open?'Свернуть модуль':'Развернуть модуль'}" aria-expanded="${open}"><i data-lucide="chevron-${open?'up':'down'}"></i></button>
<a class="icon-btn plain sm" href="#/editor/module/${m.id}" title="Открыть страницу редактора модуля"><i data-lucide="arrow-up-right"></i></a>
<button class="icon-btn plain sm danger" data-action="del-module" data-id="${m.id}" title="Удалить модуль"><i data-lucide="trash-2"></i></button>
</div>
${open?`<div class="cst-sub" style="flex:1 1 100%">
<div class="sort-list" data-sortlist="discs" data-mid="${m.id}">
${m.disciplines.map((d,j)=>discTreeHtml(m,d,j)).join('')}
</div>
<button class="add-line" data-action="add-disc" data-mid="${m.id}" style="margin-top:8px" ${m.disciplines.length>=5?'disabled':''}><i data-lucide="plus"></i>${m.disciplines.length>=5?'Лимит 5 дисциплин':'Добавить дисциплину'}</button>
<div class="cst-block" style="margin-top:8px">
<div class="cst-head"><span class="sec-ic"><i data-lucide="flag"></i></span><input class="field inline" data-bind="proj.${m.id}.name" value="${esc(m.project.name)}" placeholder="Финальный проект">${m.project.enabled?`<span class="chip"><i data-lucide="check"></i>включён</span>`:`<span class="hint">отключён</span>`}</div>
</div>
</div>`:''}
</div>`;
}
function discTreeHtml(m,d,j){
  const open=ui.edTree.discs.has(m.id+'/'+d.id),done=d.items.filter(itemDone).length;
  return`<div class="sort-row disc-ed-row pc-${d.color}" data-drag="${d.id}" data-list="discs" style="flex-wrap:wrap">
<span class="grip" draggable="true" data-drag="${d.id}" data-list="discs" title="Перетащить"><i data-lucide="grip-vertical"></i></span>
<button class="row-ic" data-action="open-icon" data-kind="disc" data-mid="${m.id}" data-did="${d.id}" title="Иконка дисциплины"><i data-lucide="${d.icon}"></i></button>
<input class="field inline disc-name" data-bind="disc.${m.id}.${d.id}.name" value="${esc(d.name)}" placeholder="Название дисциплины">
<span class="hint mono disc-count cst-meta">${done}/${d.items.length}</span>
<div class="disc-acts cst-acts">
${arrows('discs',`data-mid="${m.id}"`,d.id,j,m.disciplines.length)}
<button class="icon-btn plain sm" data-action="disc-toggle" data-mid="${m.id}" data-did="${d.id}" title="${open?'Свернуть дисциплину':'Развернуть дисциплину'}" aria-expanded="${open}"><i data-lucide="chevron-${open?'up':'down'}"></i></button>
<a class="icon-btn plain sm" href="#/editor/discipline/${m.id}/${d.id}" title="Открыть страницу редактора дисциплины"><i data-lucide="arrow-up-right"></i></a>
<button class="icon-btn plain sm danger" data-action="del-disc" data-mid="${m.id}" data-id="${d.id}" title="Удалить дисциплину"><i data-lucide="trash-2"></i></button>
</div>
${open?`<div class="cst-sub" style="flex:1 1 100%">
<div class="cst-items sort-list pc-${d.color}" data-sortlist="layout" data-mid="${m.id}" data-did="${d.id}">
${discEntries(d).map(e=>e.kind==='section'?secEdHtml(m,d,e):itemEdHtml(m,d,e.i)).join('')}
</div>
<div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:8px">
<button class="btn btn-soft sm" data-action="add-item" data-type="topic" data-mid="${m.id}" data-did="${d.id}"><i data-lucide="book-open"></i>Тема</button>
<button class="btn btn-soft sm" data-action="add-item" data-type="task" data-mid="${m.id}" data-did="${d.id}"><i data-lucide="clipboard-list"></i>Задание</button>
<button class="btn btn-soft sm" data-action="add-section" data-mid="${m.id}" data-did="${d.id}"><i data-lucide="folder-plus"></i>Раздел</button>
</div>
</div>`:''}
</div>`;
}
function editItemModal(mid,did,iid){
  const m=findM(mid),d=findD(m,did),i=findI(d,iid);
  if(!m||!d||!i)return;
  ui.expanded.add(iid);
  openModal(`<div class="modal-head"><h3>${i.type==='topic'?'Редактирование темы':'Редактирование задания'}<div style="font-family:var(--font-body);font-weight:600;font-size:13px;color:var(--muted);margin-top:4px">${esc(m.name)} · ${esc(d.name)}</div></h3><button class="icon-btn plain sm" data-action="modal-close" aria-label="Закрыть"><i data-lucide="x"></i></button></div>
<div class="modal-body pc-${d.color}"><div class="sort-list">${itemEdHtml(m,d,i)}</div></div>
<div class="modal-foot"><button class="btn btn-ghost left" data-action="del-item" data-mid="${m.id}" data-did="${d.id}" data-id="${i.id}"><i data-lucide="trash-2"></i>Удалить</button><button class="btn btn-primary" data-action="modal-close">Готово</button></div>`,{type:'itemed'},true);
  ui.focusSel=`[data-bind="item.${m.id}.${d.id}.${i.id}.name"]`;
}
act('mod-toggle',(btn,ds)=>{ui.edTree.mods.has(ds.mid)?ui.edTree.mods.delete(ds.mid):ui.edTree.mods.add(ds.mid);render()});
act('disc-toggle',(btn,ds)=>{const k=ds.mid+'/'+ds.did;ui.edTree.discs.has(k)?ui.edTree.discs.delete(k):ui.edTree.discs.add(k);render()});
act('edit-item',(btn,ds)=>editItemModal(ds.mid,ds.did,ds.id));