'use strict';
/* ---------- Константы ---------- */
const KEY='larpdeez-data';
const LEGACY_KEYS=['studyspace-data','studyspace','larpdeez','larpdeez-state','course-app-data'];
const COLORS={gray:'серый',slate:'графитовый',brown:'коричневый',wine:'бордовый',scarlet:'алый',rose:'розовый',coral:'коралловый',amber:'янтарный',yellow:'жёлтый',lime:'лаймовый',green:'зелёный',mint:'мятный',turquoise:'бирюзовый',azure:'лазурный',blue:'синий',indigo:'индиго',purple:'фиолетовый',magenta:'фуксия',pink:'ярко-розовый'};
const LEGACY_COLOR={orange:'coral',red:'wine',teal:'azure',violet:'purple'};
const ACCENTS={
  violet:{name:'фиолетовый',a:'#C4A3FF',b:'#9A6CF0',ink:'#241046'},
  yellow:{name:'жёлтый',a:'#C9F158',b:'#A8D93A',ink:'#22300A'},
  blue:{name:'синий',a:'#7FB0FF',b:'#4E86E8',ink:'#0E2350'},
  red:{name:'красноватый',a:'#FF7A80',b:'#E85058',ink:'#4A0D12'}
};
const DAY_START=8*60,DAY_END=23*60,HOUR_H=48,ITEM_CAL_DURATION=60;
const T_START_MIN=480,T_START_MAX=1350,T_END_MIN=510,T_END_MAX=1380;
const MONTHS=['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];
const MONTHS_R=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const MON_S=['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
const WD=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
const LEVELS=['Начальный','Базовый','Средний','Продвинутый','Экспертный'];
const LEVEL_IC=['sprout','leaf','tree-pine','mountain','crown'];

/* Курированные иконки с русскими подписями — словарь подписей и offline-fallback */
const ICON_SEED=[
['search','Поиск'],['hand','Рука'],['mic','Интервью'],['message-circle','Общение'],['speech','Речь'],['users','Команда'],['handshake','Рукопожатие'],['map','Карта'],
['compass','Направление'],['target','Цель'],['lightbulb','Идея'],['brain','Мышление'],['book','Книга'],['book-open','Чтение'],['book-user','Читатель'],['book-type','Шрифт в книге'],
['bookmark','Закладка'],['file-text','Документ'],['file-braces','JSON'],['sticky-note','Заметки'],['newspaper','Газета'],['mails','Письма'],['send','Отправить'],['paperclip','Скрепка'],
['library','Библиотека'],['graduation-cap','Учёба'],['clipboard-list','Задание'],['list-checks','Чек-лист'],['layout-list','Список'],['stamp','Печать'],['receipt-russian-ruble','Рубль'],['badge-dollar-sign','Доллар'],
['piggy-bank','Копилка'],['palette','Палитра'],['pen-tool','Перо'],['pencil-sparkles','Правки'],['brush','Кисть'],['brush-cleaning','Очистка'],['paint-roller','Валик'],['paint-bucket','Заливка'],
['swatch-book','Веер цветов'],['blend','Смешение'],['type','Типографика'],['a-large-small','Размер текста'],['contrast','Контраст'],['droplet','Цвет'],['shapes','Формы'],['frame','Фрейм'],
['crop','Кадрирование'],['ruler','Линейка'],['drafting-compass','Циркуль'],['layers','Слои'],['layout-grid','Сетка'],['layout-dashboard','Дашборд'],['component','Компонент'],['figma','Figma'],
['monitor','Экран'],['app-window-mac','Окно Mac'],['smartphone','Мобильный'],['tv','ТВ'],['fullscreen','Полный экран'],['code','Код'],['terminal','Терминал'],['binary','Бинарный'],
['command','Команда'],['cpu','Процессор'],['database','Данные'],['globe','Веб'],['qr-code','QR-код'],['unplug','Отключено'],['tool-case','Инструменты'],['camera','Фото'],
['video','Видео'],['film','Плёнка'],['clapperboard','Хлопушка'],['music','Музыка'],['audio-waveform','Звук'],['image','Изображение'],['sparkles','Магия'],['wand-sparkles','Волшебство'],
['star','Избранное'],['heart','Любимое'],['zap','Энергия'],['battery-charging','Зарядка'],['flame','Серия'],['rocket','Запуск'],['trophy','Победа'],['award','Награда'],
['medal','Медаль'],['flag','Финиш'],['briefcase','Карьера'],['presentation','Презентация'],['calendar','Календарь'],['clock','Время'],['timer','Таймер'],['hourglass','Песочные часы'],
['coffee','Перерыв'],['cookie','Печенье'],['gift','Подарок'],['party-popper','Праздник'],['cake','Торт'],['candy','Конфета'],['apple','Яблоко'],['citrus','Цитрус'],
['wheat','Колос'],['leafy-green','Зелень'],['flower','Цветок'],['mountain','Гора'],['sunrise','Рассвет'],['moon-star','Ночь'],['sun-dim','Солнце'],['key-round','Ключ'],
['pin','Булавка'],['tickets','Билеты'],['bird','Птица'],['birdhouse','Скворечник'],['feather','Перо птицы'],['bug','Жук'],['bone-fracture','Перелом'],['origami','Оригами'],
['shell','Ракушка'],['dna','ДНК'],['flask-conical','Эксперимент'],['blender','Блендер'],['bed-double','Кровать'],['shredder','Шредер'],['brick-wall','Стена'],['landmark','Памятник'],
['land-plot','Участок'],['ferris-wheel','Колесо обозрения'],['plane','Самолёт'],['flashlight','Фонарик'],['spotlight','Прожектор'],['radar','Радар'],['bow-arrow','Лук и стрела'],['chess-rook','Ладья'],
['puzzle','Головоломка'],['gamepad-2','Игры'],['hand-metal','Рок'],['smile-plus','Эмоция'],['gauge','Метрики'],['trending-up','Рост'],['chart-pie','Диаграмма'],['chart-spline','График'],
['calculator','Расчёты'],['sigma','Формулы'],['atom','Наука'],['languages','Языки'],['eye','Насмотренность'],['eye-dashed','Скрыто'],['link','Ссылки'],['activity','Активность'],
['gem','Качество'],['box','Коробка'],['cuboid','Параллелепипед'],['cone','Конус'],['pyramid','Пирамида'],['hexagon','Шестиугольник'],['astroid','Астроида'],['circle-pile','Стопка'],
['vector-square','Вектор'],['spline-pointer','Кривая'],['line-squiggle','Кривая линия'],['merge','Слияние'],['arrow-down-a-z','Сортировка'],['between-vertical-start','Выравнивание'],['square-dashed-mouse-pointer','Выделение'],['square-dashed-kanban','Канбан'],
['square-centerline-dashed-horizontal','Центровка'],['lasso-select','Лассо'],['loader-pinwheel','Загрузка'],['mouse-pointer-click','Клик'],['mouse-pointer-2','Курсор'],['pointer','Указатель'],['rotate-3d','Поворот 3D'],
['anchor','Якорь'],['archive','Архив'],['armchair','Кресло'],['axe','Топор'],['backpack','Рюкзак'],['badge-check','Знак качества'],['banknote','Банкнота'],['bell','Колокол'],
['bell-ring','Звонок'],['bike','Велосипед'],['bot','Робот'],['brain-circuit','Нейросеть'],['building-2','Здание'],['bus','Автобус'],['calendar-check','Дата выполнена'],['calendar-days','Дни'],
['chef-hat','Поварской колпак'],['circuit-board','Плата'],['cloud','Облако'],['coins','Монеты'],['credit-card','Карта'],['crown','Корона'],['dice-5','Кубик'],['dog','Собака'],
['dumbbell','Гантель']
];
const FALLBACK_NAMES=new Set(ICON_SEED.map(i=>i[0]));
const ICON_LABELS=new Map(ICON_SEED);
const ICON_PAGE=240;

/* ---------- Утилиты ---------- */
const $=s=>document.querySelector(s);
const uid=()=>Date.now().toString(36).slice(-4)+Math.random().toString(36).slice(2,8);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const pad=n=>String(n).padStart(2,'0');
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const fromISO=s=>{const[a,b,c]=String(s).split('-').map(Number);return new Date(a,(b||1)-1,c||1)};
const today=()=>iso(new Date());
const addD=(s,n)=>{const d=fromISO(s);d.setDate(d.getDate()+n);return iso(d)};
const diffD=(a,b)=>Math.round((fromISO(a)-fromISO(b))/864e5);
const weekStart=s=>{const d=fromISO(s);d.setDate(d.getDate()-(d.getDay()+6)%7);return iso(d)};
function isoWeekNum(ds){
  const d=fromISO(ds),t=new Date(d.getFullYear(),d.getMonth(),d.getDate());
  t.setDate(t.getDate()-(t.getDay()+6)%7+3);
  const ft=new Date(t.getFullYear(),0,4);
  ft.setDate(ft.getDate()-(ft.getDay()+6)%7+3);
  return 1+Math.round((t-ft)/6048e5);
}
const validISO=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(fromISO(s).getTime());
const validHM=s=>typeof s==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(s);
const hm2min=s=>{const[h,m]=s.split(':').map(Number);return h*60+m};
const min2hm=m=>`${pad(Math.floor(m/60))}:${pad(m%60)}`;
function parseHM(v){const m=String(v||'').trim().match(/^(\d{1,2}):(\d{1,2})$/);if(!m)return null;const h=+m[1],mn=+m[2];if(h>23||mn>59)return null;return pad(h)+':'+pad(mn)}
function okStart(t){const m=hm2min(t);return m>=T_START_MIN&&m<=T_START_MAX}
function okEnd(t){const m=hm2min(t);return m>=T_END_MIN&&m<=T_END_MAX}
const curMonth=()=>{const d=new Date();return{y:d.getFullYear(),m:d.getMonth()}};
const plural=(n,f)=>{n=Math.abs(n)%100;const n1=n%10;if(n>10&&n<20)return f[2];if(n1>1&&n1<5)return f[1];if(n1===1)return f[0];return f[2]};
function dayLabel(s){const n=diffD(s,today());if(n===0)return'сегодня';if(n===1)return'завтра';if(n===2)return'послезавтра';if(n===-1)return'вчера';const d=fromISO(s);const y=d.getFullYear()!==new Date().getFullYear()?` ${d.getFullYear()}`:'';return`${d.getDate()} ${MON_S[d.getMonth()]}${y}`}
function fmtLong(s){const d=fromISO(s);return`${d.getDate()} ${MONTHS_R[d.getMonth()]} ${d.getFullYear()}`}
function safeUrl(u){try{const x=new URL(u);return/^https?:$/.test(x.protocol)?x.href:'#'}catch{return'#'}}
function hostOf(u){try{return new URL(u).hostname.replace(/^www\./,'')}catch{return u}}
const str=(v,d)=>typeof v==='string'?v:d;
function debounce(fn,ms){let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>fn(...a),ms)}}
function pascal(name){return String(name).split('-').map(s=>s.charAt(0).toUpperCase()+s.slice(1)).join('')}
function accentPal(){return ACCENTS[state.course.accent]||ACCENTS.yellow}

/* ---------- Каталог иконок: вся библиотека Lucide ---------- */
function kebabOf(key){
  return key
    .replace(/([a-z0-9])([A-Z])/g,'$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g,'$1-$2')
    .replace(/([A-Z])([A-Z])/g,'$1-$2')
    .replace(/([a-zA-Z])(\d)/g,'$1-$2')
    .toLowerCase();
}
let ICON_CATALOG=null;
function iconCatalog(){
  if(ICON_CATALOG)return ICON_CATALOG;
  const map=new Map(ICON_SEED);
  const lib=window.lucide&&window.lucide.icons;
  if(lib){
    for(const key of Object.keys(lib)){
      const keb=kebabOf(key);
      if(lib[pascal(keb)]!==lib[key])continue; // проверка обратимости имени
      if(!map.has(keb))map.set(keb,keb.replace(/-/g,' '));
    }
    ICON_CATALOG=[...map.entries()].sort((a,b)=>a[1].localeCompare(b[1],'ru'));
    return ICON_CATALOG;
  }
  return [...map.entries()].sort((a,b)=>a[1].localeCompare(b[1],'ru'));
}
function iconEntries(query){
  const q=(query||'').trim().toLowerCase();
  const all=iconCatalog();
  if(!q)return all;
  return all.filter(([n,l])=>n.includes(q)||l.toLowerCase().includes(q));
}
function iconKnown(n){
  if(typeof n!=='string'||!n)return false;
  if(FALLBACK_NAMES.has(n))return true;
  try{if(window.lucide&&window.lucide.icons&&window.lucide.icons[pascal(n)])return true}catch{}
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(n);
}
function lucideHas(name){try{return !!(window.lucide&&window.lucide.icons&&window.lucide.icons[pascal(name)])}catch{return false}}
function icons(){
  try{
    if(!window.lucide)return;
    document.querySelectorAll('i[data-lucide]').forEach(el=>{
      const n=el.getAttribute('data-lucide');
      if(!lucideHas(n))el.setAttribute('data-lucide',lucideHas('shapes')?'shapes':'circle');
    });
    window.lucide.createIcons({nameAttr:'data-lucide'});
  }catch{/* библиотека недоступна — остаются плейсхолдеры */}
}

/* ---------- Миграция и нормализация ---------- */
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
  return{id:str(d.id,uid()),name:str(d.name||d.title,'Дисциплина'),icon:iconKnown(d.icon)?d.icon:'book-open',color:mapColor(d.color),items,sections,layout}}
function normProject(p){
  const o=(p&&typeof p==='object')?p:{};
  const pr={enabled:!!(o.enabled??o.has??(!!(o.name||o.description))),name:str(o.name,'Финальный проект'),description:str(o.description,''),requirements:normTextArr(o.requirements),criteria:normTextArr(o.criteria),refs:normLinks(o.refs||o.references||o.links),scores:normScores(o.scores),dueDate:null,completedAt:str(o.completedAt,null)};
  const dd=o.dueDate||o.date;if(validISO(dd))pr.dueDate=dd;
  pr.compIds=Array.isArray(o.compIds)?[...new Set(o.compIds.filter(x=>typeof x==='string'))].slice(0,6):[];
  legacyGrade(pr,o.grade,'criteria');
  return pr}
function normModule(m){if(!m||typeof m!=='object')return null;
  let tags=[];
  if(Array.isArray(m.tags))tags=m.tags.filter(t=>typeof t==='string').map(t=>t.replace(/^#+/,'').trim().slice(0,16)).filter(Boolean).slice(0,5);
  else if(typeof m.tags==='string')tags=m.tags.split(',').map(t=>t.trim().replace(/^#+/,'').trim().slice(0,16)).filter(Boolean).slice(0,5);
  const out={id:str(m.id,uid()),name:str(m.name||m.title,'Модуль'),icon:iconKnown(m.icon)?m.icon:'book',color:mapColor(m.color),description:str(m.description,'').slice(0,200),tags,disciplines:(Array.isArray(m.disciplines)?m.disciplines:[]).map(normDisc).filter(Boolean).slice(0,5),project:normProject(m.project??m.finalProject)};
  out.compTags=Array.isArray(m.compTags)?[...new Set(m.compTags.filter(x=>typeof x==='string'))]:[];
  const total=out.tags.length+out.compTags.length;
  if(total>6){out.compTags=out.compTags.slice(0,Math.max(0,6-out.tags.length));out.tags=out.tags.slice(0,6)}
  return out}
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
function normComps(a){if(!Array.isArray(a))return[];const seen=new Set(),keys=Object.keys(COLORS);return a.map((c,i)=>{if(!c||typeof c!=='object')return null;const id=str(c.id,uid());if(seen.has(id))return null;seen.add(id);return{id,name:str(c.name||c.title,'Компетенция').slice(0,40),icon:iconKnown(c.icon)?c.icon:'gem',color:mapColor(c.color||keys[i%keys.length])}}).filter(Boolean)}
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
  repairState(out);
  // Разделы входящих (ранее — обёртка normalize, теперь часть базовой миграции)
  const seen=new Set();
  out.inboxSections=(Array.isArray(r.inboxSections)?r.inboxSections:[]).map(x=>(x&&typeof x==='object'&&x.id&&!seen.has(String(x.id))&&seen.add(String(x.id)))?{id:String(x.id),name:str(x.name,'Раздел').slice(0,60)}:null).filter(Boolean);
  const secIds=new Set(out.inboxSections.map(x=>x.id));
  out.inbox.forEach(x=>{if(!x.sectionId||!secIds.has(x.sectionId))x.sectionId=null});
  return out}
function repairState(s){
  const compIds=new Set(s.competencies.map(c=>c.id));
  s.modules.forEach(m=>{
    m.compTags=m.compTags.filter(id=>compIds.has(id));
    m.project.compIds=m.project.compIds.filter(id=>compIds.has(id));
    m.disciplines.forEach(d=>{
      const ids=new Set(d.items.map(i=>i.id));
      const seenSec=new Set();
      d.sections=d.sections.filter(x=>!seenSec.has(x.id)&&seenSec.add(x.id));
      const inSec=new Set();
      d.sections.forEach(sec=>{sec.items=sec.items.filter(id=>ids.has(id)&&!inSec.has(id)&&inSec.add(id))});
      const seenLay=new Set();
      d.layout=d.layout.filter(n=>{
        const ok=n.kind==='section'?d.sections.some(x=>x.id===n.id):(ids.has(n.id)&&!inSec.has(n.id));
        const key=n.kind+':'+n.id;
        return ok&&!seenLay.has(key)&&seenLay.add(key);
      });
      d.sections.forEach(sec=>{if(!d.layout.some(n=>n.kind==='section'&&n.id===sec.id))d.layout.push({kind:'section',id:sec.id})});
      d.items.forEach(i=>{if(!inSec.has(i.id)&&!d.layout.some(n=>n.kind==='item'&&n.id===i.id))d.layout.push({kind:'item',id:i.id})});
      const owner={};d.sections.forEach(sec=>sec.items.forEach(id=>owner[id]=sec.id));
      d.items.forEach(i=>{i.compIds=i.compIds.filter(id=>compIds.has(id));i.sectionId=owner[i.id]||null});
    });});
  s.favorites=s.favorites.filter(f=>favTarget(f.key,s));
  const evIds=new Set(s.events.map(e=>e.id));
  s.modules.forEach(m=>m.disciplines.forEach(d=>d.items.forEach(i=>{if(i.repeatEventId&&!evIds.has(i.repeatEventId))i.repeatEventId=null})));
}

/* ---------- Начальные данные (демо-курс) ---------- */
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

/* ---------- Состояние и сохранение ---------- */
let state=null,saveErrShown=false;
function load(){
  for(const k of [KEY,...LEGACY_KEYS]){
    try{const raw=localStorage.getItem(k);if(!raw)continue;const p=JSON.parse(raw);
      if(p&&typeof p==='object'&&(Array.isArray(p.modules)||p.course)){state=normalize(p);if(k!==KEY)save();return}
    }catch{/* повреждённый ключ пропускаем */}
  }
  state=seed();save();
}
function save(){
  pruneFavorites();
  try{localStorage.setItem(KEY,JSON.stringify(state));saveErrShown=false;GH.dirty=true;GH.push();return true}
  catch(e){if(!saveErrShown){toast('Не удалось сохранить: хранилище переполнено. Уменьшите изображения или выгрузите данные.',{type:'error',duration:8000});saveErrShown=true}return false}
}
const saveSoon=debounce(()=>{if(save()){const a=$('.autosave');if(a){a.classList.remove('pulse');void a.offsetWidth;a.classList.add('pulse')}}},400);
const ui={months:{side:curMonth()},weekAnchor:null,calDay:null,expanded:new Set(),viewExpanded:new Set(),focusSel:null,
  secOpen:new Set(),scrollSel:null,chart:{scope:'course',mid:'',did:''},
  inboxSort:null,favExpand:new Set(),overdueOpen:false,planDraft:null,edOpen:{info:false,profile:false},achOpen:false,compOpen:false,calScrollMem:null,homeActiveOpen:false,homeDoneOpen:false,tagInputOpen:null,edTree:{mods:new Set(),discs:new Set()}};
const findM=id=>state.modules.find(m=>m.id===id);
const findD=(m,id)=>m?m.disciplines.find(d=>d.id===id):null;
const findI=(d,id)=>d?d.items.find(i=>i.id===id):null;
const allItems=m=>m.disciplines.flatMap(d=>d.items.map(i=>({i,d})));
function mutate(fn,undoMsg){
  const snap=undoMsg?JSON.stringify(state):null;
  fn();save();render();
  if(undoMsg)toast(undoMsg,{type:'info',duration:7000,action:{label:'Отменить',fn(){
    try{state=JSON.parse(snap);save();render();toast('Восстановлено',{type:'success'})}
    catch{toast('Не удалось восстановить данные',{type:'error'})}
  }}});
}

/* ---------- Оценивание ---------- */
function letterOf(g){return g<2?'F':g<3?'D':g<4?'C':g<=4.5?'B':'A'}
function calcGrade(criteria,scores){
  if(!criteria||!criteria.length)return null;
  const sc=scores||{};
  if(!criteria.every(c=>+sc[c.id]>=1&&+sc[c.id]<=5))return null;
  const sum=criteria.reduce((a,c)=>a+ +sc[c.id],0);
  const pct=sum/(criteria.length*5)*100;
  const g=Math.round((1+pct/25)*10)/10;
  return{pct:Math.round(pct),g,letter:letterOf(g)};
}
function moduleInfo(m){
  const items=allItems(m);
  const topics=items.filter(x=>x.i.type==='topic'),tasks=items.filter(x=>x.i.type==='task');
  const tDone=topics.filter(x=>x.i.read).length;
  const grades=tasks.map(x=>calcGrade(x.i.criteria,x.i.scores)).filter(Boolean);
  const p=m.project,pg=p.enabled?calcGrade(p.criteria,p.scores):null;
  const done=p.enabled?!!pg:(tasks.length?grades.length===tasks.length:(topics.length?tDone===topics.length:false));
  const denom=topics.length||tasks.length;
  const progress=denom?(topics.length?tDone:grades.length)/denom:(p.enabled&&pg?1:0);
  let mg=null;
  if(done){const arr=[...grades.map(g=>g.g),...(pg?[pg.g]:[])];if(arr.length)mg=Math.round(arr.reduce((a,b)=>a+b,0)/arr.length*10)/10}
  return{topics,tasks,tDone,grades,pg,done,progress,mg,letter:mg?letterOf(mg):null};
}
function collectGrades(){
  const out=[];
  state.modules.forEach(m=>{
    m.disciplines.forEach(d=>d.items.forEach(i=>{
      if(i.type!=='task')return;
      const g=calcGrade(i.criteria,i.scores);
      if(g)out.push(g);
    }));
    if(m.project.enabled){
      const pg=calcGrade(m.project.criteria,m.project.scores);
      if(pg)out.push(pg);
    }
  });
  return out;
}
function gpa(){
  const gs=collectGrades();
  if(!gs.length)return null;
  const tenths=gs.reduce((a,x)=>a+Math.round(x.g*10),0);
  return Math.round(tenths/gs.length)/10;
}
function itemDone(i){return i.type==='topic'?i.read:!!calcGrade(i.criteria,i.scores)}

/* ---------- Статистика: компетенции, уровень, серии ---------- */
function levelOf(p){return p<25?0:p<50?1:p<75?2:p<90?3:4}
function compStats(){
  const map=new Map(state.competencies.map(c=>[c.id,{c,earned:0,max:0,topics:0,topicsDone:0,tasks:0,tasksDone:0,projects:0,projectsDone:0}]));
  const add=(ids,w,done,kind)=>{(ids||[]).forEach(id=>{const s=map.get(id);if(!s)return;s.max+=w;if(done)s.earned+=w;if(kind==='topic'){s.topics++;if(done)s.topicsDone++}else if(kind==='task'){s.tasks++;if(done)s.tasksDone++}else{s.projects++;if(done)s.projectsDone++}})};
  state.modules.forEach(m=>{m.disciplines.forEach(d=>d.items.forEach(i=>add(i.compIds,1,itemDone(i),i.type)));if(m.project.enabled)add(m.project.compIds,3,!!calcGrade(m.project.criteria,m.project.scores),'project')});
  return[...map.values()].map(s=>{const pct=s.max?Math.round(s.earned/s.max*100):0;return Object.assign({},s,{pct,level:levelOf(pct)})});
}
function eduLevel(){const s=compStats();if(!s.length)return null;const pct=Math.round(s.reduce((a,x)=>a+x.pct,0)/s.length);return{pct,level:levelOf(pct),n:s.length}}
function discsDoneCount(){return state.modules.reduce((a,m)=>a+m.disciplines.filter(d=>d.items.length&&d.items.every(itemDone)).length,0)}
function totalMinutes(){return state.sessions.reduce((a,s)=>a+(+s.minutes||0),0)}
function fmtMins(m){m=Math.round(m);if(m<60)return m+' мин';const h=Math.floor(m/60),mm=m%60;return h+' ч'+(mm?' '+mm+' мин':'')}
function activityDays(){const s=new Set(state.studyDays);state.sessions.forEach(x=>{if(x.minutes>=1)s.add(iso(new Date(x.endedAt)))});return s}
function dayMinutes(ds){return state.sessions.reduce((a,s)=>a+(iso(new Date(s.endedAt))===ds?s.minutes:0),0)}
function daySessions(ds){return state.sessions.filter(s=>iso(new Date(s.endedAt))===ds).length}
function streak(){const set=activityDays();let n=0,cur=today();if(!set.has(cur))cur=addD(cur,-1);while(set.has(cur)){n++;cur=addD(cur,-1)}return n}
function bestStreak(){const s=[...activityDays()].sort();let best=0,run=0,prev=null;for(const d of s){run=prev&&diffD(d,prev)===1?run+1:1;best=Math.max(best,run);prev=d}return best}

/* ---------- Порядок элементов дисциплины ---------- */
function discEntries(d){
  const byId=new Map(d.items.map(i=>[i.id,i]));
  return(d.layout||[]).map(n=>{
    if(n.kind==='section'){const s=d.sections.find(x=>x.id===n.id);return s?{kind:'section',s,items:s.items.map(id=>byId.get(id)).filter(Boolean)}:null}
    const i=byId.get(n.id);return i?{kind:'item',i}:null;
  }).filter(Boolean);
}
function discItemsOrdered(d){return discEntries(d).flatMap(e=>e.kind==='item'?[e.i]:e.items)}

/* ---------- Миграция v4 при рендере ---------- */
function ensureV4(){
  if(!state)return;
  const p=state.profile;state.profile=(p&&typeof p==='object')?p:{};
  ['name','avatar','specialization','bio'].forEach(k=>{if(typeof state.profile[k]!=='string')state.profile[k]=''});
  if(!COLORS[state.profile.avatarColor])state.profile.avatarColor='yellow';
  ['competencies','inbox','favorites','sessions','plan'].forEach(k=>{if(!Array.isArray(state[k]))state[k]=[]});
  if(!state.achievements||typeof state.achievements!=='object'||Array.isArray(state.achievements))state.achievements={};
  if(state.activeSession&&!(+state.activeSession.startedAt>0))state.activeSession=null;
  const cids=new Set(state.competencies.map(c=>c.id));
  state.events.forEach(e=>{if(!Array.isArray(e.links))e.links=[];if(typeof e.allDay!=='boolean')e.allDay=false;if(e.sourceItemId===undefined)e.sourceItemId=null});
  state.modules.forEach(m=>{
    if(!Array.isArray(m.compTags))m.compTags=[];m.compTags=m.compTags.filter(id=>cids.has(id));
    if(!Array.isArray(m.project.compIds))m.project.compIds=[];m.project.compIds=m.project.compIds.filter(id=>cids.has(id)).slice(0,6);
    m.disciplines.forEach(d=>{
      if(!Array.isArray(d.sections))d.sections=[];
      if(!Array.isArray(d.layout))d.layout=[];
      const ids=new Set(d.items.map(i=>i.id)),seenS=new Set();
      d.sections=d.sections.filter(s=>s&&typeof s==='object'&&!seenS.has(s.id)&&seenS.add(s.id));
      const inSec=new Set();
      d.sections.forEach(s=>{if(typeof s.name!=='string')s.name='Раздел';if(!Array.isArray(s.items))s.items=[];s.items=s.items.filter(id=>ids.has(id)&&!inSec.has(id)&&inSec.add(id))});
      const seenL=new Set();
      d.layout=d.layout.filter(n=>{if(!n||typeof n!=='object')return false;const ok=n.kind==='section'?d.sections.some(s=>s.id===n.id):(n.kind==='item'&&ids.has(n.id)&&!inSec.has(n.id));const k=n.kind+':'+n.id;return ok&&!seenL.has(k)&&seenL.add(k)});
      d.sections.forEach(s=>{if(!d.layout.some(n=>n.kind==='section'&&n.id===s.id))d.layout.push({kind:'section',id:s.id})});
      d.items.forEach(i=>{if(!inSec.has(i.id)&&!d.layout.some(n=>n.kind==='item'&&n.id===i.id))d.layout.push({kind:'item',id:i.id})});
      const owner={};d.sections.forEach(s=>s.items.forEach(id=>owner[id]=s.id));
      d.items.forEach(i=>{if(!Array.isArray(i.compIds))i.compIds=[];i.compIds=i.compIds.filter(id=>cids.has(id)).slice(0,3);i.sectionId=owner[i.id]||null;if(i.repeatDays===undefined)i.repeatDays=null;if(i.repeatEventId===undefined)i.repeatEventId=null});
    });});
  state.favorites=state.favorites.filter(f=>f&&f.key&&favTarget(f.key));
  const evIds=new Set(state.events.map(e=>e.id));
  state.modules.forEach(m=>m.disciplines.forEach(d=>d.items.forEach(i=>{if(i.repeatEventId&&!evIds.has(i.repeatEventId))i.repeatEventId=null})));
  checkAchievements(true);
}

/* ---------- Привязка полей (автосохранение без перерендера) ---------- */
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

/* ---------- Тема ---------- */
function applyTheme(){
  document.documentElement.dataset.theme=state.theme;
  document.documentElement.dataset.accent=state.course.accent||'yellow';
  document.documentElement.style.colorScheme=state.theme;
  const bg=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()||(state.theme==='dark'?'#0B0B0D':'#F6F5F0');
  const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=bg;
  const sb=document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');if(sb)sb.content='black-translucent';
}

/* ---------- Реестр действий и общий cleanup ---------- */
const Actions=Object.create(null);
function act(name,fn){Actions[name]=fn}
let pageCleanup=null;