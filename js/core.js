// #region Константы и палитра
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
// Набор иконок Lucide: 200 шт. (кратно 8), без дублей
const ICONS=[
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
const ICON_NAMES=new Set(ICONS.map(i=>i[0]));
const MONTHS=['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];
const MONTHS_R=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const MON_S=['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
const WD=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
// #endregion
// #region Утилиты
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
const d=fromISO(ds);
const t=new Date(d.getFullYear(),d.getMonth(),d.getDate());
t.setDate(t.getDate()-(t.getDay()+6)%7+3);
const ft=new Date(t.getFullYear(),0,4);
ft.setDate(ft.getDate()-(ft.getDay()+6)%7+3);
return 1+Math.round((t-ft)/6048e5);
}
const validISO=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(fromISO(s).getTime());
const validHM=s=>typeof s==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(s);
const hm2min=s=>{const[h,m]=s.split(':').map(Number);return h*60+m};
const min2hm=m=>`${pad(Math.floor(m/60))}:${pad(m%60)}`;
const T_START_MIN=480,T_START_MAX=1350,T_END_MIN=510,T_END_MAX=1380; // 08:00–22:30 и 08:30–23:00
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
// #endregion
