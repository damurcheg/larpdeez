// #region Миграция и нормализация данных
function mapColor(c){return COLORS[c]?c:(LEGACY_COLOR[c]||'gray')}
function mapAccent(a){return ACCENTS[a]?a:(a==='purple'?'violet':a==='green'||a==='lime'?'yellow':a==='crimson'?'red':'yellow')}
function normLinks(arr){if(!Array.isArray(arr))return[];return arr.map(l=>{if(typeof l==='string')return{id:uid(),url:l,label:''};if(!l||typeof l!=='object')return null;return{id:str(l.id,uid()),url:str(l.url||l.href,''),label:str(l.label||l.caption||l.title,'')}}).filter(Boolean)}
function normTextArr(arr){if(!Array.isArray(arr))return[];return arr.map(t=>typeof t==='string'?{id:uid(),text:t}:(t&&typeof t==='object'?{id:str(t.id,uid()),text:str(t.text||t.name||t.title,'')}:null)).filter(Boolean)}
function normScores(o){const r={};if(o&&typeof o==='object')for(const k in o){const v=Math.round(Number(o[k]));if(v>=1&&v<=5)r[k]=v}return r}
function legacyGrade(entity,gradeField,critField){
const g=Number(gradeField);
if(g>=1&&g<=5&&(!entity[critField]||!entity[critField].length)){
const cid=uid();entity[critField]=[{id:cid,text:'Общая оценка'}];
entity.scores={[cid]:clamp(Math.round((g-1)/4*5)||1,1,5)};
}
}
function normItem(t,forceType){if(!t||typeof t!=='object')return null;
const type=forceType||(t.type==='task'?'task':(t.type==='topic'?'topic':((t.criteria||t.grade!=null)?'task':'topic')));
const it={id:str(t.id,uid()),type,name:str(t.name||t.title,'Без названия'),description:str(t.description||t.desc||t.text,''),links:normLinks(t.links||t.references),read:!!(t.read??t.completed??t.done),dueDate:null,dueTime:null,dueTimeEnd:null,criteria:normTextArr(t.criteria),scores:normScores(t.scores||t.grades),gradedAt:str(t.gradedAt,null)};
const dd=t.dueDate||t.date||t.deadline;if(validISO(dd))it.dueDate=dd;
const tt=parseHM(t.dueTime||t.time);if(it.dueDate&&tt&&okStart(tt))it.dueTime=tt;
const te=parseHM(t.dueTimeEnd||t.endTime||t.dueEnd);if(it.dueTime&&te&&okEnd(te)&&hm2min(te)>hm2min(it.dueTime))it.dueTimeEnd=te;
if(it.dueTime&&!it.dueTimeEnd)it.dueTimeEnd=min2hm(Math.min(hm2min(it.dueTime)+60,T_END_MAX));
it.compIds=Array.isArray(t.compIds)?[...new Set(t.compIds.filter(x=>typeof x==='string'))].slice(0,3):[];
it.repeatDays=(+t.repeatDays>0)?clamp(Math.round(+t.repeatDays),1,365):null;
it.repeatEventId=str(t.repeatEventId,null);
it.sectionId=str(t.sectionId,null);
if(type==='topic'){it.criteria=[];it.scores={}}else{it.read=false;legacyGrade(it,t.grade,'criteria')}
return it}
function normDisc(d){if(!d||typeof d!=='object')return null;
let items=[];
if(Array.isArray(d.items))items=d.items.map(i=>normItem(i)).filter(Boolean);
else{
if(Array.isArray(d.topics))items.push(...d.topics.map(t=>normItem(t,'topic')).filter(Boolean));
if(Array.isArray(d.tasks))items.push(...d.tasks.map(t=>normItem(t,'task')).filter(Boolean));
}
const sections=(Array.isArray(d.sections)?d.sections:[]).map(s=>(s&&typeof s==='object')?{id:str(s.id,uid()),name:str(s.name,'Раздел'),items:Array.isArray(s.items)?s.items.filter(x=>typeof x==='string'):[]}:null).filter(Boolean);
const layout=(Array.isArray(d.layout)?d.layout:[]).map(n=>(n&&typeof n==='object'&&(n.kind==='item'||n.kind==='section'))?{kind:n.kind,id:str(n.id,'')}:null).filter(Boolean);
return{id:str(d.id,uid()),name:str(d.name||d.title,'Дисциплина'),icon:ICON_NAMES.has(d.icon)?d.icon:'book-open',color:mapColor(d.color),items,sections,layout};}
function normProject(p){
const o=(p&&typeof p==='object')?p:{};
const pr={enabled:!!(o.enabled??o.has??(!!(o.name||o.description))),name:str(o.name,'Финальный проект'),description:str(o.description,''),requirements:normTextArr(o.requirements),criteria:normTextArr(o.criteria),refs:normLinks(o.refs||o.references||o.links),scores:normScores(o.scores),dueDate:null,completedAt:str(o.completedAt,null)};
const dd=o.dueDate||o.date;if(validISO(dd))pr.dueDate=dd;
pr.compIds=Array.isArray(o.compIds)?[...new Set(o.compIds.filter(x=>typeof x==='string'))].slice(0,6):[];
legacyGrade(pr,o.grade,'criteria');
return pr}
function normModule(m){if(!m||typeof m!=='object')return null;
let tags=[];if(Array.isArray(m.tags))tags=m.tags.filter(t=>typeof t==='string').map(t=>t.replace(/^#+/,'').trim().slice(0,16)).filter(Boolean).slice(0,5);else if(typeof m.tags==='string')tags=m.tags.split(',').map(t=>t.trim().replace(/^#+/,'').trim().slice(0,16)).filter(Boolean).slice(0,5);
const out={id:str(m.id,uid()),name:str(m.name||m.title,'Модуль'),icon:ICON_NAMES.has(m.icon)?m.icon:'book',color:mapColor(m.color),description:str(m.description,'').slice(0,200),tags,disciplines:(Array.isArray(m.disciplines)?m.disciplines:[]).map(normDisc).filter(Boolean).slice(0,5),project:normProject(m.project??m.finalProject)};
out.compTags=Array.isArray(m.compTags)?[...new Set(m.compTags.filter(x=>typeof x==='string'))]:[];
const total=out.tags.length+out.compTags.length;
if(total>6){out.compTags=out.compTags.slice(0,Math.max(0,6-out.tags.length));out.tags=out.tags.slice(0,6)}
return out;}
function normEvent(e){if(!e||typeof e!=='object')return null;
const allDay=!!(e.allDay||e.all_day);
let start=null,end=null;
if(!allDay){
start=validHM(e.start||e.startTime)?(e.start||e.startTime):'10:00';
end=validHM(e.end||e.endTime)?(e.end||e.endTime):'11:00';
if(hm2min(end)<=hm2min(start))end=min2hm(Math.min(hm2min(start)+60,1439));
}
return{id:str(e.id,uid()),title:str(e.title||e.name,'Событие'),description:str(e.description||e.desc,''),date:validISO(e.date)?e.date:today(),start,end,allDay,color:mapColor(e.color||'blue'),links:normLinks(e.links),sourceItemId:str(e.sourceItemId,null)}}
function normProfile(p){p=(p&&typeof p==='object')?p:{};return{name:str(p.name,'').slice(0,40),avatar:str(p.avatar,''),avatarColor:mapColor(p.avatarColor||'yellow'),specialization:str(p.specialization,'').slice(0,60),bio:str(p.bio,'').slice(0,200)}}
function normComps(a){if(!Array.isArray(a))return[];const seen=new Set(),keys=Object.keys(COLORS);return a.map((c,i)=>{if(!c||typeof c!=='object')return null;const id=str(c.id,uid());if(seen.has(id))return null;seen.add(id);return{id,name:str(c.name||c.title,'Компетенция').slice(0,40),icon:ICON_NAMES.has(c.icon)?c.icon:'gem',color:mapColor(c.color||keys[i%keys.length])}}).filter(Boolean)}
function normInbox(x){if(!x||typeof x!=='object')return null;return{id:str(x.id,uid()),type:x.type==='task'?'task':'topic',name:str(x.name||x.title,'Без названия'),description:str(x.description,''),links:normLinks(x.links),criteria:normTextArr(x.criteria),createdAt:+x.createdAt||Date.now(),sectionId:str(x.sectionId,null)}}
function normPlan(p){if(!p||typeof p!=='object')return null;
const type=['module','exam','conf','project'].includes(p.type)?p.type:'exam';
if(!validISO(p.from)||!validISO(p.to))return null;
let from=weekStart(p.from),to=weekStart(p.to);if(diffD(to,from)<0)[from,to]=[to,from];
return{id:str(p.id,uid()),type,moduleId:type==='module'?str(p.moduleId,null):null,title:str(p.title,''),from,to}}
function normalize(r){r=(r&&typeof r==='object')?r:{};const c=(r.course&&typeof r.course==='object')?r.course:{};
let theme=r.theme==='dark'||r.theme==='light'?r.theme:null;
if(!theme){try{const t=localStorage.getItem('larpdeez-theme')||localStorage.getItem('studyspace-theme');if(t==='dark'||t==='light')theme=t}catch{}}
if(!theme)theme=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
const days=Array.isArray(r.studyDays)?r.studyDays:(Array.isArray(r.activity)?r.activity:[]);
const accent=mapAccent(c.accent||c.themeColor||r.accent);
const coverFallback={violet:'purple',blue:'blue',red:'wine',yellow:'green'}[accent]||'green';
const out={version:4,theme,course:{name:str(c.name,'Мой курс'),description:str(c.description,''),coverColor:mapColor(c.coverColor||coverFallback),accent},
modules:(Array.isArray(r.modules)?r.modules:[]).map(normModule).filter(Boolean),
events:(Array.isArray(r.events)?r.events:[]).map(normEvent).filter(Boolean),
studyDays:[...new Set(days.filter(validISO))].sort(),
profile:normProfile(r.profile),
competencies:normComps(r.competencies),
inbox:(Array.isArray(r.inbox)?r.inbox:[]).map(normInbox).filter(Boolean),
favorites:(Array.isArray(r.favorites)?r.favorites:[]).map(f=>(f&&typeof f==='object'&&f.key)?{key:String(f.key),addedAt:+f.addedAt||Date.now()}:null).filter(Boolean),
sessions:(Array.isArray(r.sessions)?r.sessions:[]).map(s=>(s&&typeof s==='object'&&+s.startedAt&&+s.endedAt>+s.startedAt)?{id:str(s.id,uid()),startedAt:+s.startedAt,endedAt:+s.endedAt,minutes:Math.max(0,Math.round((+s.endedAt-+s.startedAt)/60000))}:null).filter(Boolean),
activeSession:(r.activeSession&&+r.activeSession.startedAt&&+r.activeSession.startedAt<=Date.now()+60000)?{startedAt:+r.activeSession.startedAt}:null,
achievements:(r.achievements&&typeof r.achievements==='object'&&!Array.isArray(r.achievements))?Object.fromEntries(Object.entries(r.achievements).filter(([k,v])=>typeof v==='string')):{},
plan:(Array.isArray(r.plan)?r.plan:[]).map(normPlan).filter(Boolean)};
repairState(out);return out;}
function repairState(s){
const compIds=new Set(s.competencies.map(c=>c.id));
s.modules.forEach(m=>{
m.compTags=m.compTags.filter(id=>compIds.has(id));
m.project.compIds=m.project.compIds.filter(id=>compIds.has(id));
m.disciplines.forEach(d=>{
const ids=new Set(d.items.map(i=>i.id));
// дедуп разделов и чистка их содержимого
const seenSec=new Set();
d.sections=d.sections.filter(x=>!seenSec.has(x.id)&&seenSec.add(x.id));
const inSec=new Set();
d.sections.forEach(sec=>{sec.items=sec.items.filter(id=>ids.has(id)&&!inSec.has(id)&&inSec.add(id))});
// чистка layout
const seenLay=new Set();
d.layout=d.layout.filter(n=>{
const ok=n.kind==='section'?d.sections.some(x=>x.id===n.id):(ids.has(n.id)&&!inSec.has(n.id));
const key=n.kind+':'+n.id;
return ok&&!seenLay.has(key)&&seenLay.add(key);
});
// недостающие разделы и элементы — в конец, в порядке реестра
d.sections.forEach(sec=>{if(!d.layout.some(n=>n.kind==='section'&&n.id===sec.id))d.layout.push({kind:'section',id:sec.id})});
d.items.forEach(i=>{if(!inSec.has(i.id)&&!d.layout.some(n=>n.kind==='item'&&n.id===i.id))d.layout.push({kind:'item',id:i.id})});
// sectionId — производное поле
const owner={};d.sections.forEach(sec=>sec.items.forEach(id=>owner[id]=sec.id));
d.items.forEach(i=>{i.compIds=i.compIds.filter(id=>compIds.has(id));i.sectionId=owner[i.id]||null});
});});
s.favorites=s.favorites.filter(f=>favTarget(f.key,s));
const evIds=new Set(s.events.map(e=>e.id));
s.modules.forEach(m=>m.disciplines.forEach(d=>d.items.forEach(i=>{if(i.repeatEventId&&!evIds.has(i.repeatEventId))i.repeatEventId=null})));
}
// Избранное (favTarget/isFav/pruneFavorites) — единые определения в регионе «Расширения платформы»
// #endregion
// #region Начальные данные (демо-курс)
function seed(){
const T=today(),d=n=>addD(T,n);
const L=(url,label)=>({id:uid(),url,label});
const topic=(name,description,o={})=>({id:uid(),type:'topic',name,description,links:o.links||[],read:!!o.read,dueDate:o.due||null,dueTime:o.time||null,criteria:[],scores:{},gradedAt:null});
const task=(name,description,criteria,o={})=>{const cr=criteria.map(t=>({id:uid(),text:t}));const sc={};if(o.scores)cr.forEach((c,i)=>{if(o.scores[i])sc[c.id]=o.scores[i]});return{id:uid(),type:'task',name,description,links:o.links||[],read:false,dueDate:o.due||null,dueTime:o.time||null,criteria:cr,scores:sc,gradedAt:o.scores?d(-8):null}};
const reqs=a=>a.map(text=>({id:uid(),text}));
return normalize({version:3,course:{name:'Продуктовый дизайн',description:'Личный учебный трек: исследования, интерфейсы, прототипы и портфолио — всё в одном месте, от первого интервью до оффера.',accent:'yellow'},
modules:[
{id:'m-ux',name:'UX-исследования',icon:'search',color:'blue',description:'От гайда интервью до инсайтов: учимся слышать пользователя и превращать разговоры в продуктовые решения.',tags:['research','интервью','CJM'],
disciplines:[
{id:'d-int',name:'Глубинные интервью',icon:'mic',color:'blue',items:[
topic('Зачем нужны исследования','Разбираемся, чем качественные методы отличаются от количественных и в какой момент проекта какой выбирать.',{read:true,links:[L('https://www.nngroup.com/articles/ux-research-cheat-sheet/','NN/g: шпаргалка по методам')]}),
topic('Гайд интервью','Пишем открытые вопросы без подсказок и собираем гайд на 30–40 минут разговора.',{read:true,due:d(-4)}),
task('Провести 3 интервью','Проведите три глубинных интервью с однокурсниками о том, как они организуют учёбу. Приложите гайд и заметки по каждому разговору.',['Полнота гайда','Качество вопросов','Оформление заметок'],{due:d(-1)}),
topic('Синтез заметок','Превращаем сырые записи в кластеры инсайтов: цитата → наблюдение → вывод.',{due:d(2),time:'10:00'})]},
{id:'d-ana',name:'Анализ и артефакты',icon:'map',color:'azure',items:[
topic('Аффинити-диаграмма','Группируем находки по темам и ищем повторяющиеся паттерны поведения.',{read:true,links:[L('https://miro.com/templates/affinity-diagram/','Шаблон диаграммы')]}),
task('Карта пути (CJM)','Соберите CJM для студента, готовящегося к сессии: этапы, эмоции, барьеры и точки роста продукта.',['Этапы пути','Барьеры и эмоции','Инсайты и возможности'],{due:d(3),scores:[5,4,4]})]}],
project:{enabled:true,name:'Исследование студенческой аудитории',description:`Полный цикл мини-исследования: от гипотезы до отчёта с рекомендациями.
Выберите аудиторию внутри кампуса, проведите 5+ интервью и оформите выводы так, чтобы их можно было передать продуктовой команде.`,requirements:reqs(['Минимум 5 респондентов и приложенный гайд','Аффинити-диаграмма с кластерами инсайтов','Отчёт до 10 слайдов с рекомендациями']),criteria:reqs(['Глубина выборки','Качество инсайтов','Структура отчёта','Презентация выводов']),refs:[L('https://www.nngroup.com/articles/interviewing-users/','NN/g: как проводить интервью'),L('https://miro.com/templates/affinity-diagram/','Шаблон аффинити-диаграммы')],scores:{},dueDate:d(10)}},
{id:'m-ui',name:'Визуальный язык UI',icon:'palette',color:'purple',description:'Типографика, цвет и композиция: собираем собственную визуальную систему и учимся защищать решения.',tags:['типографика','сетки','цвет'],
disciplines:[
{id:'d-typ',name:'Типографика',icon:'type',color:'purple',items:[
topic('Шрифтовые пары','Как сочетать акцидентный и наборный шрифты и не поссорить их характеры.',{read:true,links:[L('https://type-scale.com','Type Scale')]}),
topic('Модульная шкала','Строим размерную шкалу и вертикальный ритм от базового кегля.',{read:true,due:d(-6)}),
task('Сверстать лонгрид','Свёрстайте статью на 3000 знаков: иерархия заголовков, ритм, врезки и подписи.',['Иерархия','Ритм и сетка','Читабельность'],{due:d(0),time:'16:00'})]},
{id:'d-col',name:'Цвет и сетки',icon:'contrast',color:'pink',items:[
topic('Контраст и доступность','Проверяем пары цвет/фон по WCAG и учимся читать коэффициенты контраста.',{due:d(1),time:'09:30',links:[L('https://webaim.org/resources/contrastchecker/','Contrast Checker')]}),
task('Палитра продукта','Соберите палитру из 8 оттенков с семантикой и парами для светлой и тёмной темы.',['Контраст AA','Семантика цветов','Тёмная тема'],{due:d(5),scores:[4,5,4]})]}],
project:{enabled:true,name:'Дизайн-система для кампуса',description:'Мини-система для студенческого сервиса: токены, типографика, базовые компоненты и правила их использования.',requirements:reqs(['Токены цвета, отступов и радиусов','Не менее 6 компонентов с состояниями']),criteria:reqs(['Токены и стили','Компоненты','Документация']),refs:[L('https://m3.material.io','Material 3')],scores:{},dueDate:d(21)}},
{id:'m-proto',name:'Прототипирование в Figma',icon:'figma',color:'azure',description:'Компоненты, автолейауты и интерактив: прототип, который не стыдно показать на демо.',tags:['figma','прототип','motion'],
disciplines:[
{id:'d-comp',name:'Компоненты и автолейаут',icon:'component',color:'azure',items:[
topic('Автолейаут','Обнимаем, растягиваем, заполняем: три режима и когда какой нужен.',{read:true,links:[L('https://help.figma.com/hc/en-us/articles/5731482952599','Auto Layout в Figma')]}),
topic('Варианты и свойства','Собираем компонент с вариантами и булевыми свойствами без сотни фреймов.',{read:true}),
task('Библиотека кнопок','Соберите компонент кнопки: размеры, состояния, иконки, опасный вариант.',['Состояния','Варианты','Нейминг'],{due:d(-12),scores:[5,5,4]})]},
{id:'d-inter',name:'Интерактив',icon:'mouse-pointer-2',color:'green',items:[
topic('Smart animate','Что анимируется между фреймами и как готовить слои к плавным переходам.',{read:true}),
task('Клик-прототип онбординга','Прототип из 5+ экранов с ветвлением и обработкой пустого состояния.',['Полнота сценария','Плавность переходов','Обработка ошибок'],{due:d(-8),scores:[4,4,5]})]}],
project:{enabled:false,name:'Финальный проект',description:'',requirements:[],criteria:[],refs:[],scores:{},completedAt:d(-7)}},
{id:'m-port',name:'Портфолио и карьера',icon:'briefcase',color:'coral',description:'Упаковываем проекты в сильные кейсы и готовимся к первому офферу или заказу на фрилансе.',tags:['кейсы','резюме','фриланс'],
disciplines:[
{id:'d-case',name:'Кейсы',icon:'layout-dashboard',color:'coral',items:[
topic('Структура кейса','Контекст → задача → процесс → результат: скелет, который читают до конца.',{due:d(1),links:[L('https://www.behance.net','Behance')]}),
task('Оформить кейс исследования','Упакуйте UX-исследование в кейс на 6–8 экранов с выводами и метриками.',['Сторителлинг','Визуальная подача','Результаты и метрики'],{due:d(9)})]},
{id:'d-pitch',name:'Самопрезентация',icon:'presentation',color:'yellow',items:[
topic('Резюме и сопроводительные','Одна страница, конкретика вместо прилагательных, адаптация под вакансию.'),
task('Питч на 2 минуты','Запишите питч о себе: кто вы, что умеете, чем полезны команде.',['Структура','Уверенность','Тайминг'],{due:d(7),time:'18:30'})]}],
project:{enabled:true,name:'Портфолио-сайт',description:'Соберите личный сайт с 3 лучшими кейсами, коротким «обо мне» и понятным способом связи.',requirements:reqs(['3 оформленных кейса','Адаптив для мобильного']),criteria:reqs(['Отбор работ','Кейсы','Контакты и CTA']),refs:[L('https://readymag.com','Readymag')],scores:{},dueDate:d(30)}}],
events:[
{id:uid(),title:'Созвон с командой',description:'Синхронизация по исследованию: делимся инсайтами интервью.',date:d(0),start:'11:00',end:'11:45',color:'blue'},
{id:uid(),title:'Лекция: дизайн-системы',description:'Аудитория 214. Токены, компоненты и документация.',date:d(1),start:'15:00',end:'16:30',color:'purple'},
{id:uid(),title:'Ревью CJM',description:'Показать карту пути ментору, получить правки.',date:d(2),start:'13:00',end:'14:00',color:'coral'},
{id:uid(),title:'Портфолио-ревю',description:'Разбор кейсов с приглашённым арт-директором.',date:d(4),start:'17:00',end:'18:00',color:'green'},
{id:uid(),title:'Кофе с ментором',description:'Обсудить план на месяц.',date:d(-1),start:'10:00',end:'10:30',color:'yellow'},
{id:uid(),title:'Хакатон кампуса',description:'Командный спринт: прототип сервиса за 4 часа.',date:d(5),start:'10:00',end:'14:00',color:'pink'}],
studyDays:[d(-5),d(-4),d(-3),d(-2),d(-1)]})}
// #endregion
