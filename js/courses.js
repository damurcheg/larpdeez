// #region Просмотр модуля
function itemViewPanel(m,d,i){
const g=i.type==='task'?calcGrade(i.criteria,i.scores):null;
return`<div class="item-view" id="iv-${i.id}">
${i.description?`<p class="iv-desc">${esc(i.description)}</p>`:'<p class="iv-desc" style="opacity:.6">Описание не добавлено.</p>'}
${i.type==='task'?(i.criteria.length?`<div class="iv-label">Критерии оценивания</div><div class="crit-preview">${i.criteria.map(c=>`<span class="chip">${esc(c.text)||'Критерий'}${g?` · <b>${i.scores[c.id]}/5</b>`:''}</span>`).join('')}</div>`:'<div class="hint" style="margin-top:8px">Критерии оценивания ещё не заданы.</div>'):''}
${i.links.length?`<div class="iv-label">Материалы</div><div class="links-row">${i.links.map(l=>linkChip(l)).join('')}</div>`:''}
</div>`;
}
function itemRow(m,d,i){
const ids=`data-mid="${m.id}" data-did="${d.id}" data-iid="${i.id}"`;
const g=i.type==='task'?calcGrade(i.criteria,i.scores):null;
const open=ui.viewExpanded.has(i.id);
const exp=`<button class="exp-btn${open?' on':''}" data-action="expand-view" ${ids} aria-expanded="${open}" aria-controls="iv-${i.id}"><i data-lucide="chevron-${open?'up':'down'}"></i>${open?'Свернуть':'Раскрыть'}</button>`;
const fav=favBtn('i:'+m.id+':'+d.id+':'+i.id,'fav-mini');
if(i.type==='topic'){
return`<div class="item-unit${open?' open':''}">
<div class="item-row topic${i.read?' read':''}">
<span class="it-col"><span class="it-ic"><i data-lucide="book-open"></i></span>${fav}</span>
<span class="it-main"><span class="it-name">${esc(i.name)}</span>
<span class="it-meta">${exp}${dueChip('item',ids,i.dueDate,i.read)}${timeChip(ids,i.dueDate,i.dueTime,i.dueTimeEnd)}</span></span>
<button class="read-btn${i.read?' on':''}" data-action="toggle-read" ${ids} title="${i.read?'Прочитано — снять отметку':'Отметить прочитанной'}" aria-label="Отметить прочитанной"><i data-lucide="${i.read?'circle-check':'circle'}"></i></button>
</div>${open?itemViewPanel(m,d,i):''}</div>`;
}
return`<div class="item-unit${open?' open':''}">
<div class="item-row task">
<span class="it-col"><span class="it-ic"><i data-lucide="clipboard-list"></i></span>${fav}</span>
<span class="it-main"><span class="it-name">${esc(i.name)}</span>
<span class="it-meta">${exp}${g?gradeChipBtn(g,'item',ids):`<button class="btn btn-soft sm" data-action="open-grade" data-kind="item" ${ids} style="height:26px;font-size:11.5px;padding:0 10px">Оценить</button>`}${dueChip('item',ids,i.dueDate,!!g)}${timeChip(ids,i.dueDate,i.dueTime,i.dueTimeEnd)}</span></span>
</div>${open?itemViewPanel(m,d,i):''}</div>`;
}
function projectBlock(m){
const p=m.project;if(!p.enabled)return'';
const g=calcGrade(p.criteria,p.scores),ids=`data-mid="${m.id}"`;
return`<section class="project-block pc-${m.color} reveal" id="project">
<div class="project-head">
<span class="p-ic"><i data-lucide="flag"></i></span>
<div style="flex:1;min-width:200px"><div class="panel-title" style="margin-bottom:4px">Финальный проект</div><h2>${esc(p.name)}</h2></div>
${favBtn('p:'+m.id,'fav-28')}
${dueChip('proj',ids,p.dueDate,!!g)}
${g?`<span class="chip" style="background:var(--success-bg);color:var(--success);border-color:transparent"><i data-lucide="check-check"></i>Завершён${p.completedAt?' · '+dayLabel(p.completedAt):''}</span>`:''}
</div>
<div class="project-body">
<div>
${p.description?`<p class="p-desc">${esc(p.description)}</p>`:''}
${p.requirements.length?`<div class="panel-title">Требования</div><ul class="p-list">${p.requirements.map((r,i)=>`<li><span class="num">${i+1}</span><span>${esc(r.text)||'—'}</span></li>`).join('')}</ul>`:''}
${p.refs.length?`<div class="panel-title">Референсы</div><div class="links-row">${p.refs.map(l=>linkChip(l)).join('')}</div>`:''}
</div>
<div class="p-side">
${p.criteria.length?`<div><div class="panel-title">Критерии</div><ul class="p-list">${p.criteria.map((c,i)=>`<li><span class="num">${i+1}</span><span>${esc(c.text)||'—'}</span>${g?`<span class="score">${p.scores[c.id]}/5</span>`:''}</li>`).join('')}</ul></div>`:`<div class="hint">Критерии не заданы — добавьте их в редакторе модуля, чтобы завершить проект.</div>`}
${g?`<div class="grade-display">${letterChip(g.g)}<b>${g.g.toFixed(1)}</b><span>${g.pct}% от максимума</span></div>
<button class="btn btn-soft" data-action="open-grade" data-kind="proj" ${ids}><i data-lucide="pencil"></i>Изменить оценку</button>`
:`<button class="btn btn-primary" data-action="open-grade" data-kind="proj" ${ids} style="height:46px"><i data-lucide="check-check"></i>Завершить</button>`}
</div>
</div>
</section>`;
}
function modulePage(m){
const inf=moduleInfo(m),pct=Math.round(inf.progress*100);
const progressLabel=inf.topics.length?`${inf.tDone} из ${inf.topics.length} тем прочитано`:`${inf.grades.length} из ${inf.tasks.length} заданий оценено`;
const plate=inf.done&&inf.mg
?`<div class="mod-progress"><div class="mod-done-badge">${letterChip(inf.mg)}<div><b style="font-size:22px">${inf.mg.toFixed(1)}</b><div class="hint">итог модуля</div></div></div></div>`
:inf.done
?`<div class="mod-progress"><div class="mp-top"><b>100%</b><span>пройдено</span></div><span class="hint" style="color:var(--success)"><i data-lucide="check-check" style="width:12px;height:12px"></i> Модуль завершён</span></div>`
:`<div class="mod-progress"><div class="mp-top"><b>${pct}%</b><span>прогресс</span></div><div class="bar" style="--p:${inf.progress}"><i></i></div><span class="hint">${progressLabel}</span></div>`;
return`<div class="page">
<a class="back-link" href="#/"><i data-lucide="arrow-left"></i>Главная</a>
<div class="mod-hero pc-${m.color} reveal">
<div class="mod-hero-row">
<span class="big-ic"><i data-lucide="${m.icon}"></i></span>
<div style="flex:1;min-width:220px">
<h1>${esc(m.name)}</h1>
${m.description?`<p class="desc">${esc(m.description)}</p>`:''}
${(m.tags.length||m.compTags.length)?`<div class="mod-tags">${modTagsHtml(m)}</div>`:''}
</div>
<div class="hero-side"><div class="mod-bento">
<div class="hs-btns">${favBtn('m:'+m.id,'hs-btn')}<a class="icon-btn hs-btn" href="#/editor/module/${m.id}" title="Настроить модуль" aria-label="Настроить модуль"><i data-lucide="settings-2"></i></a></div>
${plate}
</div></div>
</div>
</div>
${m.disciplines.length?`<div class="disc-cols">${m.disciplines.map((d,ci)=>{
const done=d.items.filter(itemDone).length;
return`<div class="disc-col pc-${d.color} reveal" style="--d:${ci*80}ms">
<a class="disc-col-head" href="#/module/${m.id}/discipline/${d.id}"><span class="d-ic"><i data-lucide="${d.icon}"></i></span><b>${esc(d.name)}</b><span class="mono" style="font-size:11px;color:var(--pc-text)">${done}/${d.items.length}</span><span class="chev"><i data-lucide="chevron-right"></i></span></a>
<div class="bar" style="--p:${d.items.length?done/d.items.length:0}"><i></i></div>
<div class="disc-items">${d.items.length?discEntries(d).map(e=>{
if(e.kind==='item')return itemRow(m,d,e.i);
const open=ui.secOpen.has(e.s.id),sd=e.items.filter(itemDone).length;
return`<div class="sec-scope${open?' open':''}"><button class="sec-mini" data-action="sec-toggle" data-id="${e.s.id}"><i data-lucide="folder${open?'-open':''}"></i><b>${esc(e.s.name)}</b><span class="mono hint">${sd}/${e.items.length}</span><i data-lucide="chevron-${open?'up':'down'}"></i></button>${open?`<div class="sec-scope-body">${e.items.map(i=>itemRow(m,d,i)).join('')}</div>`:''}</div>`;
}).join(''):'<div class="hint" style="padding:14px;text-align:center">Пока пусто</div>'}</div>
</div>`}).join('')}</div>`
:`<div class="empty"><i data-lucide="layers"></i><p>В модуле пока нет дисциплин.</p><a class="btn btn-primary" href="#/editor/module/${m.id}"><i data-lucide="plus"></i>Добавить дисциплину</a></div>`}
${projectBlock(m)}
</div>`;
}
// #endregion
// #region Просмотр дисциплины
function discPage(m,d){
const done=d.items.filter(itemDone).length;
return`<div class="page">
<a class="back-link" href="#/module/${m.id}"><i data-lucide="arrow-left"></i>${esc(m.name)}</a>
<div class="mod-hero pc-${d.color} reveal" style="padding:22px">
<div class="mod-hero-row">
<span class="big-ic" style="width:54px;height:54px"><i data-lucide="${d.icon}"></i></span>
<div style="flex:1;min-width:200px"><h1 style="font-size:22px">${esc(d.name)}</h1>
<p class="desc" style="font-size:13px">${d.items.filter(i=>i.type==='topic').length} тем · ${d.items.filter(i=>i.type==='task').length} заданий · выполнено ${done}/${d.items.length}</p></div>
${favBtn('d:'+m.id+':'+d.id)}
</div>
</div>
<div class="disc-view-items pc-${d.color}">
${d.items.length?discEntries(d).map((e,idx)=>e.kind==='item'?itemDvCard(m,d,e.i,idx):secViewHtml(m,d,e,idx)).join(''):`<div class="empty"><i data-lucide="inbox"></i><p>В дисциплине пока нет тем и заданий.</p></div>`}
</div></div>`;
}
// #endregion

// #region Редактор курса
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
function editCoursePage(){
const infoInner=`<div class="form-stack">
<div><label class="lbl" for="c-name">Название курса</label><input id="c-name" class="field" data-bind="course.name" value="${esc(state.course.name)}" placeholder="Например: Продуктовый дизайн"></div>
<div><label class="lbl" for="c-desc">Описание</label><textarea id="c-desc" class="field" data-bind="course.description" rows="3" placeholder="О чём этот курс и зачем он вам">${esc(state.course.description)}</textarea></div>
<div><label class="lbl">Цвет оформления курса</label>${accentOptions()}<p class="hint" style="margin-top:8px">Акцент окрашивает интерфейс; цвета модулей независимы.</p></div>
<div><label class="lbl">Обложка курса</label><p class="hint" style="margin-bottom:10px">Обложка на главной — градиент в этом оттенке.</p>
${swatchRow('cover','',state.course.coverColor)}
<div class="hero-cover pc-${state.course.coverColor}" style="height:110px;border-radius:14px;margin-top:14px;border:1px solid var(--border)"></div></div>
</div>`;
const profileInner=`<p class="hint" style="margin-bottom:14px">Имя и аватар видны в паспорте и меню.</p>
<div class="profile-bento">
<div class="pb-av">${avatarHtml(84)}
<input type="file" id="avatar-file" accept="image/*" hidden>
<div class="profile-av-btns">
<button class="btn btn-soft sm" data-action="avatar-upload"><i data-lucide="upload"></i>Загрузить</button>
${state.profile.avatar?'<button class="btn btn-ghost sm av-del" data-action="avatar-remove"><i data-lucide="trash-2"></i>Убрать</button>':''}
</div><span class="hint">Заглушка окрашивается акцентом курса</span></div>
<div class="pb-fields">
<div><label class="lbl">Имя</label><input class="field" data-bind="profile.name" value="${esc(state.profile.name)}" placeholder="Как вас зовут"></div>
<div><label class="lbl">Специализация</label><input class="field" data-bind="profile.specialization" value="${esc(state.profile.specialization)}" placeholder="Product Design"></div>
<div class="pb-bio"><label class="lbl">О себе · необязательно</label><textarea class="field" rows="2" maxlength="200" data-bind="profile.bio" data-counter="#bio-count" placeholder="Пара слов о себе">${esc(state.profile.bio)}</textarea><div class="counter" id="bio-count">${state.profile.bio.length} / 200</div></div>
</div>
</div>`;
return`<div class="page">
<a class="back-link" href="#/"><i data-lucide="arrow-left"></i>Главная</a>
<div class="page-head"><h1>Редактор курса</h1><span class="autosave"><i data-lucide="check"></i>Автосохранение</span></div>
${edCollapse('info','file-text','Основная информация',infoInner,ui.edOpen.info)}
${edCollapse('profile','user-round','Персональный профиль',profileInner,ui.edOpen.profile)}
<div class="panel ed-section reveal" style="--d:70ms">
<div class="panel-title"><i data-lucide="layers"></i>Структура курса</div>
<p class="hint" style="margin-bottom:12px">Тяните за ручку, название — прямо в карточке.</p>
<div class="sort-list" data-sortlist="modules">
${state.modules.map((m,i)=>{const inf=moduleInfo(m);return`<div class="sort-row mod-ed-row pc-${m.color}" data-drag="${m.id}" data-list="modules">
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
<a class="icon-btn plain sm" href="#/editor/module/${m.id}" title="Открыть редактор модуля"><i data-lucide="chevron-right"></i></a>
<button class="icon-btn plain sm danger" data-action="del-module" data-id="${m.id}" title="Удалить модуль"><i data-lucide="trash-2"></i></button>
</div>
</div>`}).join('')}
</div>
<button class="add-line" data-action="add-module" style="margin-top:12px"><i data-lucide="plus"></i>Добавить модуль</button>
</div>
<div class="panel ed-section reveal" style="--d:140ms">
<div class="panel-title"><i data-lucide="gem"></i>Компетенции</div>
<p class="hint" style="margin-bottom:12px">Тема +1, задание +1, проект +3. Прогресс считается сам.</p>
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
<p class="hint">Один JSON со всем: курс, оценки, события, профиль.</p>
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
<p class="hint" style="margin-top:10px">Данные шифруются паролем и хранятся в приватном репозитории. Токен хранится только в этом браузере.</p>
</div>
</div></div>`;
}
// #endregion
// #region Редактор модуля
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
// compLinksHtml/compLinkPopHtml/compLinkEntity — единые определения в регионе «Расширения платформы»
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
<textarea id="m-desc" class="field" rows="2" maxlength="200" data-bind="module.${m.id}.description" data-counter="#mdesc-count" placeholder="Коротко о содержании модуля">${esc(m.description)}</textarea>
<div class="counter" id="mdesc-count">${m.description.length} / 200</div></div>
<div style="margin-top:12px"><label class="lbl">Теги · до 6, каждый до 16 символов</label>${tagsBoxHtml(m)}</div>
</div>
<div class="panel ed-section reveal" style="--d:70ms">
<div class="panel-title"><i data-lucide="library"></i>Дисциплины · максимум 5</div>
<p class="hint" style="margin-bottom:12px">Тяните за ручку, название меняйте прямо здесь.</p>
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
<button class="add-line" data-action="add-disc" data-mid="${m.id}" style="margin-top:12px" ${m.disciplines.length>=5?'disabled':''}><i data-lucide="plus"></i>${m.disciplines.length>=5?'Достигнут лимит в 5 дисциплин':'Добавить дисциплину'}</button>
</div>
<div class="panel ed-section reveal pc-${m.color}" style="--d:140ms">
<div class="panel-title"><i data-lucide="flag"></i>Финальный проект</div>
<div class="proj-toggle-row">
<label class="switch"><input type="checkbox" data-action="toggle-project" data-mid="${m.id}" ${p.enabled?'checked':''}><i></i></label>
<div><b>${p.enabled?'Проект включён':'Проект отключён'}</b><span>${p.enabled?'Модуль завершится после завершения проекта.':'Модуль завершится после выполнения всех заданий.'}</span></div>
</div>
${p.enabled?`<div class="form-stack" style="margin-top:18px">
<div><label class="lbl">Название проекта</label><input class="field" data-bind="proj.${m.id}.name" value="${esc(p.name)}" placeholder="Название финального проекта"></div>
<div><label class="lbl">Описание · без ограничения длины</label><textarea class="field" rows="4" data-bind="proj.${m.id}.description" placeholder="Что нужно сделать, в каком формате сдать…">${esc(p.description)}</textarea></div>
<div><label class="lbl">Требования</label>${textListEditor(p.requirements,m.id,'add-req','del-req','Требование','preq')}</div>
<div><label class="lbl">Критерии · по ним выставляется оценка</label>${textListEditor(p.criteria,m.id,'add-pcrit','del-pcrit','Критерий','pcrit')}</div>
<div><label class="lbl">Референсы</label>${linksEditor(p.refs,m.id,'add-pref','del-pref','pref')}</div>
<div><label class="lbl">Компетенции проекта · до 6</label>${compLinksHtml(p.compIds,6,'proj',`data-mid="${m.id}"`)}</div>
</div>`:''}
</div>
<div class="danger-zone"><button class="btn btn-danger" data-action="del-module" data-id="${m.id}"><i data-lucide="trash-2"></i>Удалить модуль</button></div>
</div>`;
}
// #endregion
// #region Редактор дисциплины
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
<p class="hint" style="margin-bottom:14px"><i data-lucide="info" style="width:13px;height:13px"></i> Тяните элементы в разделы и обратно — порядок сохранится.</p>
<div class="sort-list pc-${d.color}" data-sortlist="layout" data-mid="${m.id}" data-did="${d.id}">
${discEntries(d).map(e=>e.kind==='section'?secEdHtml(m,d,e):itemEdHtml(m,d,e.i)).join('')}
</div>
${!d.items.length&&!d.sections.length?'<div class="hint" style="text-align:center;padding:16px">Список пуст — добавьте первую тему, задание или раздел.</div>':''}
</div>
<div class="danger-zone"><button class="btn btn-danger" data-action="del-disc" data-mid="${m.id}" data-id="${d.id}"><i data-lucide="trash-2"></i>Удалить дисциплину</button></div>
</div>`;
}
// #endregion
// #region Оценочная модалка
function openGradeModal(kind,mid,did,iid){
const m=findM(mid);if(!m)return;
let entity,title,editorHref;
if(kind==='proj'){entity=m.project;title=m.project.name;editorHref=`#/editor/module/${mid}`}
else{const d=findD(m,did),i=findI(d,iid);if(!i)return;entity=i;title=i.name;editorHref=`#/editor/discipline/${mid}/${did}`}
const returnTo=(modalCtx&&modalCtx.type==='entry')?{ref:modalCtx.ref}:null;
const ctx={type:'grade',kind,mid,did,iid,returnTo,scores:{...(entity.scores||{})},criteria:entity.criteria};
const has=entity.criteria.length>0;
openModal(`<div class="modal-head"><h3>${kind==='proj'?'Завершение проекта':'Оценка задания'}<div style="font-family:var(--font-body);font-weight:600;font-size:13px;color:var(--muted);margin-top:4px">${esc(title)}</div></h3><button class="icon-btn plain sm" data-action="modal-close" aria-label="Закрыть"><i data-lucide="x"></i></button></div>
<div class="modal-body">
${has?entity.criteria.map(c=>`<div class="grade-row" data-cid="${c.id}"><span class="g-name">${esc(c.text)||'Критерий'}</span><span class="seg-group">${[1,2,3,4,5].map(v=>`<button class="seg${ctx.scores[c.id]===v?' sel':''}" data-action="grade-set" data-cid="${c.id}" data-val="${v}">${v}</button>`).join('')}</span></div>`).join('')
:`<div class="empty" style="padding:22px"><i data-lucide="info"></i><p>У ${kind==='proj'?'проекта':'задания'} пока нет критериев оценивания.<br>Добавьте их в редакторе — после этого можно будет выставить оценку.</p><a class="btn btn-soft sm" href="${editorHref}" data-action="modal-close"><i data-lucide="settings-2"></i>Открыть редактор</a></div>`}
${has?`<div class="grade-preview"><b id="gp-num">—</b><span id="gp-letter"></span><span class="gp-mid"><div class="bar" id="gp-bar" style="--p:0"><i></i></div><small id="gp-pct">выставьте балл по каждому критерию · 1 + (% / 100 × 4)</small></span></div>`:''}
</div>
<div class="modal-foot">
${has&&Object.keys(ctx.scores).length?'<button class="btn btn-ghost left" data-action="grade-clear"><i data-lucide="undo-2"></i>Сбросить</button>':''}
<button class="btn btn-ghost" data-action="modal-close">Отмена</button>
<button class="btn btn-primary" id="gp-save" data-action="grade-save" disabled><i data-lucide="check-check"></i>${kind==='proj'?'Завершить проект':'Сохранить оценку'}</button>
</div>`,ctx);
if(has)updateGradePreview();
}
function updateGradePreview(){
if(!modalCtx||modalCtx.type!=='grade')return;
const g=calcGrade(modalCtx.criteria,modalCtx.scores);
const num=$('#gp-num'),letEl=$('#gp-letter'),bar=$('#gp-bar'),pct=$('#gp-pct'),saveBtn=$('#gp-save');
if(!num)return;
num.textContent=g?g.g.toFixed(1):'—';
letEl.innerHTML=g?letterChip(g.g):'';
bar.style.setProperty('--p',g?g.pct/100:0);
pct.textContent=g?`${g.pct}% от максимума · ${g.letter}`:'выставьте балл по каждому критерию · 1 + (% / 100 × 4)';
saveBtn.disabled=!g;
document.querySelectorAll('.grade-row').forEach(row=>{
const cid=row.dataset.cid;
row.querySelectorAll('.seg').forEach(s=>s.classList.toggle('sel',modalCtx.scores[cid]===+s.dataset.val));
});
}
function saveGrade(){
const c=modalCtx;if(!c||c.type!=='grade')return;
const g=calcGrade(c.criteria,c.scores);if(!g)return;
const m=findM(c.mid);if(!m)return;
const wasDone=moduleInfo(m).done;
let entity;
if(c.kind==='proj'){entity=m.project;entity.scores={...c.scores};if(!entity.completedAt)entity.completedAt=today()}
else{entity=findI(findD(m,c.did),c.iid);if(!entity)return;entity.scores={...c.scores};entity.gradedAt=today()}
save();closeModal();render();checkAchievements();
if(c.returnTo)openEntryModal(c.returnTo.ref);
const inf=moduleInfo(m);
if(c.kind==='proj'){confetti();toast(`Проект завершён · ${g.g.toFixed(1)} ${g.letter}`,{type:'success'})}
else toast(`Оценка сохранена · ${g.g.toFixed(1)} ${g.letter}`,{type:'success'});
if(!wasDone&&inf.done){confetti(innerWidth*.7,innerHeight*.25);toast(`Модуль «${m.name}» завершён!${inf.mg?' Итог: '+inf.mg.toFixed(1):''}`,{type:'success',duration:6000})}
}
// #endregion

// #region Календарь: единый попап объекта
function calEntityGet(ds){
if(ds.eid){const ev=state.events.find(x=>x.id===ds.eid);return ev?{type:'event',ev}:null}
const m=findM(ds.mid),d=findD(m,ds.did),i=findI(d,ds.iid);
return m&&d&&i?{type:'item',m,d,i}:null;
}
function calTimeOf(ent){
if(ent.type==='event')return ent.ev.allDay?{date:ent.ev.date,start:null,end:null}:{date:ent.ev.date,start:ent.ev.start,end:ent.ev.end};
const i=ent.i;return{date:i.dueDate,start:i.dueTime,end:i.dueTimeEnd||(i.dueTime?min2hm(Math.min(hm2min(i.dueTime)+ITEM_CAL_DURATION,T_END_MAX)):null)};
}
function calTimeSet(ent,date,start,end){
if(ent.type==='event'){ent.ev.date=date;if(start){ent.ev.allDay=false;ent.ev.start=start;ent.ev.end=end}else{ent.ev.allDay=true;ent.ev.start=null;ent.ev.end=null}return}
const i=ent.i;i.dueDate=date;
if(start){i.dueTime=start;i.dueTimeEnd=end}else{i.dueTime=null;i.dueTimeEnd=null}
}
function alldayItems(){
const out=[];
state.events.forEach(e=>{if(e.allDay)out.push({id:'ev-'+e.id,eid:e.id,itemType:'event',title:e.title,date:e.date,color:e.color,done:false})});
state.modules.forEach(m=>m.disciplines.forEach(d=>d.items.forEach(i=>{
if(!i.dueDate||i.dueTime)return;
out.push({id:i.id,mid:m.id,did:d.id,itemType:i.type,title:i.name,date:i.dueDate,color:d.color,done:itemDone(i)});
})));
return out;
}
function adChipHtml(x){
if(x.itemType==='event')return`<button class="cal-ad-item pc-${x.color}" data-action="open-event" data-id="${x.eid}" data-eid="${x.eid}" data-caldrag="event" title="${esc(x.title)}"><i data-lucide="calendar"></i><span>${esc(x.title)}</span></button>`;
return`<button class="cal-ad-item pc-${x.color}${x.done?' is-done':''}" data-action="open-entry" data-mid="${x.mid}" data-did="${x.did}" data-iid="${x.id}" data-caldrag="item" title="${esc(x.title)}"><i data-lucide="${x.itemType==='task'?'clipboard-list':'book-open'}"></i><span>${esc(x.title)}</span></button>`;
}
function openEntryModal(ref){
const ent=calEntityGet(ref);if(!ent)return;
const isEv=ent.type==='event';
const color=isEv?ent.ev.color:ent.d.color;
const title=isEv?ent.ev.title:ent.i.name;
const desc=isEv?ent.ev.description:ent.i.description;
const t=calTimeOf(ent);
const ids=isEv?`data-eid="${ent.ev.id}"`:`data-mid="${ent.m.id}" data-did="${ent.d.id}" data-iid="${ent.i.id}"`;
const kindLabel=isEv?'Событие':ent.i.type==='task'?'Задание':'Тема';
const g=!isEv&&ent.i.type==='task'?calcGrade(ent.i.criteria,ent.i.scores):null;
const done=isEv?false:itemDone(ent.i);
const links=isEv?ent.ev.links:ent.i.links;
const crit=!isEv&&ent.i.type==='task'?ent.i.criteria:[];
const timeLbl=t.start?(t.start+'–'+t.end):'Весь день';
let foot='';
if(isEv){
foot=`<button class="btn btn-danger left" data-action="evt-del" data-id="${ent.ev.id}"><i data-lucide="trash-2"></i>Удалить</button><button class="btn btn-primary" data-action="evt-edit" data-id="${ent.ev.id}"><i data-lucide="pencil"></i>Изменить</button>`;
}else{
const go=`<a class="btn btn-soft" href="#/module/${ent.m.id}/discipline/${ent.d.id}" data-action="fav-go" data-scroll="#item-${ent.i.id}"><i data-lucide="arrow-up-right"></i>Перейти</a>`;
if(ent.i.type==='topic')foot=`<button class="read-toggle left${ent.i.read?' on':''}" data-action="toggle-read" ${ids}><i data-lucide="${ent.i.read?'check-check':'circle'}"></i>${ent.i.read?'Прочитано':'Отметить прочитанной'}</button>${go}`;
else foot=`<button class="btn btn-primary left" data-action="open-grade" data-kind="item" ${ids}><i data-lucide="gauge"></i>${g?'Изменить оценку':'Оценить'}</button>${go}`;
}
openModal(`<div class="modal-head"><h3>${kindLabel}${isEv?'':`<div style="font-family:var(--font-body);font-weight:600;font-size:13px;color:var(--muted);margin-top:4px">${esc(ent.m.name+' · '+ent.d.name)}</div>`}</h3>${favBtn(isEv?'e:'+ent.ev.id:'i:'+ent.m.id+':'+ent.d.id+':'+ent.i.id)}<button class="icon-btn plain sm" data-action="modal-close" aria-label="Закрыть"><i data-lucide="x"></i></button></div>
<div class="modal-body pc-${color}">
<div class="evt-detail-head"><h4>${esc(title)}</h4>
<div class="evt-detail-meta"><i data-lucide="calendar"></i>${t.date?fmtLong(t.date):'без даты'}<i data-lucide="clock"></i>${timeLbl}${done?' · выполнено':''}</div></div>
<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;align-items:center">
${isEv
?`<button class="due-chip set" data-action="open-date" data-kind="event" ${ids}><i data-lucide="calendar"></i>${dayLabel(t.date)}</button>${t.start?`<button class="time-chip set" data-action="open-time" ${ids}><i data-lucide="clock"></i>${t.start}–${t.end}</button>`:`<button class="time-chip set" data-action="open-time" ${ids}><i data-lucide="sun"></i>Весь день</button>`}`
:`${dueChip('item',ids,t.date,done)}${timeChip(ids,t.date,t.start,t.end)}${g?gradeChipBtn(g,'item',ids):''}`}
</div>
<p style="font-size:14px;color:var(--ink2);white-space:pre-line">${esc(desc)||'<span style="opacity:.6">Без описания</span>'}</p>
${crit.length?`<div class="panel-title" style="margin-top:16px">Критерии оценивания</div><div class="crit-preview">${crit.map(c=>`<span class="chip">${esc(c.text)||'Критерий'}${g?` · <b>${ent.i.scores[c.id]}/5</b>`:''}</span>`).join('')}</div>`:''}
${links.length?`<div class="panel-title" style="margin-top:16px">Материалы</div><div class="links-row">${links.map(l=>linkChip(l)).join('')}</div>`:''}
</div>
<div class="modal-foot">${foot}</div>`,{type:'entry',ref});
}
function refreshEntryModal(){const c=modalCtx;if(c&&c.type==='entry')openEntryModal(c.ref)}
// #endregion
