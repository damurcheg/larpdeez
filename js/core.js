/* Core: state store, persistence, theme/accent, Lucide full-library loader, UI helpers */
(function (w) {
  'use strict';

  const STORAGE_KEY = 'larpdeez_state_v2';
  const THEME_COLORS = { light: '#F6F5F2', dark: '#0C0E12' };

  const DEFAULT_DATA = {
    meta: {
      theme: 'light',
      accent: 'yellow',
      updatedAt: new Date().toISOString()
    },
    profile: {
      name: 'larpdeez',
      handle: '@larpdeez',
      role: 'Менеджмент · Продукт · Дизайн',
      location: 'Томск',
      avatar: 'assets/app.png',
      bio: 'Личная база знаний, образовательный паспорт и трекер достижений.'
    },
    passport: {
      summary: {
        university: 'ТПУ (Томский политехнический университет)',
        program: 'Менеджмент',
        stage: '1 курс, бакалавриат',
        period: '2026 — 2030',
        focus: 'Управление продуктом, коммуникационный и UI/UX-дизайн, прикладная аналитика.'
      },
      tracks: [
        {
          id: 'trk-math',
          title: 'Высшая математика',
          code: 'MATH-101',
          progress: 68,
          note: 'Пределы, производные, теорема Безу, тригонометрия.'
        },
        {
          id: 'trk-eng',
          title: 'Инженерная графика',
          code: 'ENG-104',
          progress: 74,
          note: 'Начертательная геометрия и черчение в КОМПАС.'
        },
        {
          id: 'trk-soc',
          title: 'Социология и история',
          code: 'HUM-108',
          progress: 82,
          note: 'Методы социальных исследований, этика, академическая презентация.'
        },
        {
          id: 'trk-media',
          title: 'Медиа-программа',
          code: 'MED-201',
          progress: 60,
          note: 'Интенсив: лекции, кураторские встречи и командные проекты.'
        }
      ],
      projects: [
        {
          id: 'prj-1',
          title: 'Этические принципы социальных исследований',
          kind: 'Реферат + выступление',
          date: 'Сентябрь 2026',
          tag: 'Академия'
        },
        {
          id: 'prj-2',
          title: 'Гипотезы девятой и десятой планет',
          kind: 'Научпоп-доклад (10 мин)',
          date: 'Октябрь 2026',
          tag: 'Выступление'
        },
        {
          id: 'prj-3',
          title: 'Offline-трекер обучения',
          kind: 'Web App (File System Access API)',
          date: 'Июль 2026',
          tag: 'Продукт'
        }
      ]
    },
    achievements: [
      {
        id: 'ach-1',
        title: 'Первый релиз',
        desc: 'Собран рабочий модуль личного портала без лишних зависимостей.',
        icon: 'rocket',
        rarity: 'rare',
        unlocked: true,
        date: '2026-07'
      },
      {
        id: 'ach-2',
        title: 'Чистый код',
        desc: 'Монолит разделён на независимые модули стилей и логики.',
        icon: 'layers',
        rarity: 'epic',
        unlocked: true,
        date: '2026-12'
      },
      {
        id: 'ach-3',
        title: 'Сильный доклад',
        desc: 'Публичное выступление по исследовательской теме.',
        icon: 'mic',
        rarity: 'rare',
        unlocked: true,
        date: '2026-09'
      },
      {
        id: 'ach-4',
        title: 'Математический фундамент',
        desc: 'Закрыты ключевые темы по пределам и производным.',
        icon: 'sigma',
        rarity: 'legendary',
        unlocked: false,
        date: ''
      },
      {
        id: 'ach-5',
        title: 'Системный дизайнер',
        desc: 'Единая система токенов, тем и адаптивных сеток.',
        icon: 'palette',
        rarity: 'holo',
        unlocked: true,
        date: '2026-12'
      },
      {
        id: 'ach-6',
        title: 'Серия без срывов',
        desc: 'Стабильный учебный ритм на протяжении всего семестра.',
        icon: 'flame',
        rarity: 'common',
        unlocked: false,
        date: ''
      }
    ]
  };

  const state = {
    data: load(),
    searchQuery: '',
    listeners: new Set()
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_DATA);
      const parsed = JSON.parse(raw);
      return deepMerge(clone(DEFAULT_DATA), parsed);
    } catch (_) {
      return clone(DEFAULT_DATA);
    }
  }

  function deepMerge(target, source) {
    if (!source || typeof source !== 'object') return target;
    Object.keys(source).forEach((k) => {
      if (Array.isArray(source[k])) {
        target[k] = source[k];
      } else if (source[k] && typeof source[k] === 'object' && target[k] && typeof target[k] === 'object') {
        target[k] = deepMerge(target[k], source[k]);
      } else {
        target[k] = source[k];
      }
    });
    return target;
  }

  function save() {
    state.data.meta.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
    } catch (_) {}
    state.listeners.forEach((fn) => fn(state.data));
  }

  function subscribe(fn) {
    state.listeners.add(fn);
    return () => state.listeners.delete(fn);
  }

  function applyTheme(theme) {
    const t = theme === 'dark' ? 'dark' : 'light';
    state.data.meta.theme = t;
    document.documentElement.setAttribute('data-theme', t);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEME_COLORS[t]);
    save();
  }

  function applyAccent(accent) {
    const allowed = ['yellow', 'cobalt', 'emerald', 'coral'];
    const a = allowed.includes(accent) ? accent : 'yellow';
    state.data.meta.accent = a;
    document.documentElement.setAttribute('data-accent', a);
    save();
  }

  function initAppearance() {
    document.documentElement.setAttribute('data-theme', state.data.meta.theme || 'light');
    document.documentElement.setAttribute('data-accent', state.data.meta.accent || 'yellow');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEME_COLORS[state.data.meta.theme] || THEME_COLORS.light);
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function refreshIcons(root) {
    if (w.lucide && typeof w.lucide.createIcons === 'function') {
      w.lucide.createIcons(root ? { attrs: {}, nameAttr: 'data-lucide', root } : undefined);
    }
  }

  /* Extract all available Lucide icons from UMD bundle */
  function toKebab(name) {
    return name
      .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
      .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
      .replace(/([a-zA-Z])([0-9]+)/g, '$1-$2')
      .toLowerCase();
  }

  let cachedLucideIcons = null;
  function getAllLucideIcons() {
    if (cachedLucideIcons) return cachedLucideIcons;
    const lib = w.lucide && w.lucide.icons;
    if (lib && typeof lib === 'object') {
      const names = Object.keys(lib)
        .filter((k) => k && k[0] === k[0].toUpperCase())
        .map(toKebab)
        .sort();
      cachedLucideIcons = Array.from(new Set(names));
      return cachedLucideIcons;
    }
    return [
      'award', 'book-open', 'briefcase', 'compass', 'cpu', 'flame',
      'globe', 'layers', 'mic', 'palette', 'rocket', 'shield',
      'sigma', 'sparkles', 'star', 'target', 'trophy', 'zap'
    ];
  }

  function toast(message, ms = 2600) {
    const host = document.getElementById('toasts');
    if (!host) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    host.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 180ms ease';
      setTimeout(() => el.remove(), 200);
    }, ms);
  }

  function openModal(html, onReady) {
    const root = document.getElementById('modal-root');
    if (!root) return;
    root.innerHTML = `<div class="modal-backdrop" data-action="modal-backdrop"><div class="modal-panel" role="dialog" aria-modal="true">${html}</div></div>`;
    refreshIcons(root);
    if (typeof onReady === 'function') onReady(root);
  }

  function closeModal() {
    const root = document.getElementById('modal-root');
    if (root) root.innerHTML = '';
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(state.data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `larpdeez-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Резервная копия скачана');
  }

  function importJsonFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        state.data = deepMerge(clone(DEFAULT_DATA), parsed);
        save();
        initAppearance();
        toast('Данные импортированы');
        w.dispatchEvent(new HashChangeEvent('hashchange'));
      } catch (_) {
        toast('Ошибка чтения JSON');
      }
    };
    reader.readAsText(file);
  }

  function resetAll() {
    state.data = clone(DEFAULT_DATA);
    save();
    initAppearance();
    toast('Состояние сброшено');
  }

  w.AppCore = {
    state,
    DEFAULT_DATA,
    save,
    subscribe,
    applyTheme,
    applyAccent,
    initAppearance,
    esc,
    refreshIcons,
    getAllLucideIcons,
    toast,
    openModal,
    closeModal,
    exportJson,
    importJsonFile,
    resetAll
  };
})(window);