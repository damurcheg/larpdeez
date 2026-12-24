/* Views: home, passport, achievements, editor & search dropdown */
(function (w) {
  'use strict';

  const { esc, getAllLucideIcons } = w.AppCore;

  const RARITY_LABELS = {
    common: 'Базовая',
    rare: 'Редкая',
    epic: 'Эпическая',
    legendary: 'Легендарная',
    holo: 'Голографическая'
  };

  function renderTopbar(route) {
    const nav = document.getElementById('bar-actions');
    const isDark = w.AppCore.state.data.meta.theme === 'dark';
    nav.innerHTML = `
      <a class="btn btn-ghost ${route === '/' ? 'is-active' : ''}" href="#/">Главная</a>
      <a class="btn btn-ghost ${route === '/passport' ? 'is-active' : ''}" href="#/passport">Паспорт</a>
      <a class="btn btn-ghost ${route === '/achievements' ? 'is-active' : ''}" href="#/achievements">Награды</a>
      <a class="btn btn-ghost ${route === '/editor' ? 'is-active' : ''}" href="#/editor">Редактор</a>
      <button class="btn btn-icon" type="button" data-action="toggle-theme" aria-label="Сменить тему" title="${isDark ? 'Светлая тема' : 'Тёмная тема'}">
        <i data-lucide="${isDark ? 'sun' : 'moon'}"></i>
      </button>
    `;
    w.AppCore.refreshIcons(nav);
  }

  function renderHome(data) {
    const unlockedCount = data.achievements.filter((a) => a.unlocked).length;
    const avgProgress = data.passport.tracks.length
      ? Math.round(data.passport.tracks.reduce((s, t) => s + Number(t.progress || 0), 0) / data.passport.tracks.length)
      : 0;

    return `
      <section class="hero">
        <div class="avatar-wrap">
          <img src="${esc(data.profile.avatar)}" alt="${esc(data.profile.name)}">
        </div>
        <div>
          <div class="hero-kicker">
            <i data-lucide="sparkles"></i>
            <span>${esc(data.profile.role)} · ${esc(data.profile.location)}</span>
          </div>
          <h1 class="hero-title">${esc(data.profile.name)}</h1>
          <p class="hero-bio">${esc(data.profile.bio)}</p>
        </div>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#/passport"><i data-lucide="graduation-cap"></i>Паспорт</a>
          <a class="btn" href="#/achievements"><i data-lucide="award"></i>Награды</a>
        </div>
      </section>

      <section class="grid-3">
        <div class="surface">
          <div class="kpi-val">${esc(data.passport.summary.program)}</div>
          <div class="kpi-lbl">${esc(data.passport.summary.stage)}</div>
        </div>
        <div class="surface">
          <div class="kpi-val mono">${avgProgress}%</div>
          <div class="kpi-lbl">Средний прогресс по трекам</div>
        </div>
        <div class="surface">
          <div class="kpi-val mono">${unlockedCount} / ${data.achievements.length}</div>
          <div class="kpi-lbl">Открыто достижений</div>
        </div>
      </section>

      <section class="passport-block">
        <div class="passport-head">
          <h2 class="passport-title">Активные треки</h2>
          <a class="btn btn-ghost" href="#/passport">Все разделы <i data-lucide="arrow-right"></i></a>
        </div>
        <div class="grid-2">
          ${data.passport.tracks.map((t) => `
            <div class="surface">
              <div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;">
                <strong>${esc(t.title)}</strong>
                <span class="mono" style="color:var(--ink-3);">${esc(t.code)} · ${Number(t.progress || 0)}%</span>
              </div>
              <p style="margin:8px 0 0;color:var(--ink-2);font-size:13.5px;">${esc(t.note)}</p>
            </div>
          `).join('')}
        </div>
      </section>
    `;
  }

  function renderPassport(data) {
    const s = data.passport.summary;
    return `
      <div class="page-head">
        <div>
          <h1 class="page-title">Образовательный паспорт</h1>
          <p class="page-sub">Академический профиль, учебные треки и ключевые работы.</p>
        </div>
        <a class="btn btn-primary" href="#/editor"><i data-lucide="sliders-horizontal"></i>Редактировать</a>
      </div>

      <section class="surface passport-block">
        <div class="passport-head">
          <h2 class="passport-title">Базовая информация</h2>
          <span class="tag mono">${esc(s.period)}</span>
        </div>
        <div class="grid-2">
          <div>
            <div class="kpi-lbl">Вуз</div>
            <div style="font-weight:600;margin-top:2px;">${esc(s.university)}</div>
          </div>
          <div>
            <div class="kpi-lbl">Направление и ступень</div>
            <div style="font-weight:600;margin-top:2px;">${esc(s.program)} · ${esc(s.stage)}</div>
          </div>
        </div>
        <p style="margin:0;color:var(--ink-2);">${esc(s.focus)}</p>
      </section>

      <section class="passport-block">
        <div class="passport-head">
          <h2 class="passport-title">Дисциплины и треки</h2>
        </div>
        <div class="grid-2">
          ${data.passport.tracks.map((t) => `
            <div class="surface">
              <div style="display:flex;justify-content:space-between;gap:10px;">
                <strong>${esc(t.title)}</strong>
                <span class="mono">${Number(t.progress || 0)}%</span>
              </div>
              <div style="height:8px;border-radius:999px;background:var(--bg-sunken);margin:12px 0;overflow:hidden;">
                <div style="height:100%;width:${Math.max(0, Math.min(100, Number(t.progress || 0)))}%;border-radius:999px;background:linear-gradient(90deg,var(--accent),var(--accent-2));"></div>
              </div>
              <p style="margin:0;color:var(--ink-2);font-size:13.5px;">${esc(t.note)}</p>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="passport-block">
        <div class="passport-head">
          <h2 class="passport-title">Работы и проекты</h2>
        </div>
        <div class="grid-3">
          ${data.passport.projects.map((p) => `
            <div class="surface">
              <span class="tag">${esc(p.tag)}</span>
              <h3 style="margin:12px 0 6px;font-size:16px;">${esc(p.title)}</h3>
              <div style="color:var(--ink-2);font-size:13.5px;">${esc(p.kind)}</div>
              <div class="mono" style="color:var(--ink-3);font-size:12px;margin-top:10px;">${esc(p.date)}</div>
            </div>
          `).join('')}
        </div>
      </section>
    `;
  }

  function renderAchievements(data) {
    return `
      <div class="page-head">
        <div>
          <h1 class="page-title">Достижения</h1>
          <p class="page-sub">Объёмные медали с гранями редкости и настраиваемыми иконками.</p>
        </div>
        <button class="btn btn-primary" type="button" data-action="ach-new"><i data-lucide="plus"></i>Добавить</button>
      </div>

      <section class="ach-grid">
        ${data.achievements.map((a) => {
          const rarity = ['common', 'rare', 'epic', 'legendary', 'holo'].includes(a.rarity) ? a.rarity : 'common';
          return `
            <article class="ach-card ach-rarity-${rarity} ${a.unlocked ? '' : 'is-locked'}" data-ach-id="${esc(a.id)}">
              <div class="ach-medal" aria-hidden="true">
                <div class="ach-medal-inner">
                  <i data-lucide="${esc(a.icon || 'award')}"></i>
                </div>
              </div>
              <div>
                <h2 class="ach-title">${esc(a.title)}</h2>
                <p class="ach-desc">${esc(a.desc)}</p>
              </div>
              <div class="ach-meta">
                <span>${esc(RARITY_LABELS[rarity])}</span>
                ${a.unlocked ? '· открыто' : '· закрыто'}
              </div>
              <div style="display:flex;gap:8px;margin-top:auto;">
                <button class="btn" type="button" data-action="ach-toggle" data-id="${esc(a.id)}">${a.unlocked ? 'Скрыть' : 'Открыть'}</button>
                <button class="btn btn-icon" type="button" data-action="ach-edit" data-id="${esc(a.id)}" aria-label="Изменить"><i data-lucide="pencil"></i></button>
              </div>
            </article>
          `;
        }).join('')}
      </section>
    `;
  }

  function renderEditor(data) {
    const accent = data.meta.accent || 'yellow';
    const accents = [
      { id: 'yellow', label: 'Янтарь' },
      { id: 'cobalt', label: 'Кобальт' },
      { id: 'emerald', label: 'Изумруд' },
      { id: 'coral', label: 'Коралл' }
    ];
    return `
      <div class="page-head">
        <div>
          <h1 class="page-title">Редактор и настройки</h1>
          <p class="page-sub">Акценты, профиль, образовательный паспорт и локальные бэкапы.</p>
        </div>
        <div class="hero-actions">
          <button class="btn" type="button" data-action="export-json"><i data-lucide="download"></i>Экспорт JSON</button>
          <button class="btn" type="button" data-action="import-json"><i data-lucide="upload"></i>Импорт JSON</button>
          <button class="btn btn-ghost" type="button" data-action="reset-all"><i data-lucide="rotate-ccw"></i>Сброс</button>
        </div>
      </div>

      <section class="surface passport-block">
        <h2 class="passport-title">Акцент палитры</h2>
        <div class="tag-row">
          ${accents.map((a) => `
            <button class="tag ${accent === a.id ? 'is-active' : ''}" type="button" data-action="set-accent" data-accent="${a.id}">${a.label}</button>
          `).join('')}
        </div>
      </section>

      <form class="surface passport-block" id="profile-form">
        <h2 class="passport-title">Профиль и паспорт</h2>
        <div class="grid-2">
          <div class="field">
            <label for="pf-name">Имя</label>
            <input id="pf-name" class="input" name="name" value="${esc(data.profile.name)}">
          </div>
          <div class="field">
            <label for="pf-role">Роль / направление</label>
            <input id="pf-role" class="input" name="role" value="${esc(data.profile.role)}">
          </div>
          <div class="field">
            <label for="pf-uni">Вуз</label>
            <input id="pf-uni" class="input" name="university" value="${esc(data.passport.summary.university)}">
          </div>
          <div class="field">
            <label for="pf-prog">Программа и курс</label>
            <input id="pf-prog" class="input" name="program" value="${esc(data.passport.summary.program)}">
          </div>
        </div>
        <div class="field">
          <label for="pf-bio">О себе</label>
          <textarea id="pf-bio" class="textarea" name="bio">${esc(data.profile.bio)}</textarea>
        </div>
        <div>
          <button class="btn btn-primary" type="submit"><i data-lucide="check"></i>Сохранить изменения</button>
        </div>
      </form>
    `;
  }

  function renderAchievementModal(ach) {
    const item = ach || {
      id: '',
      title: '',
      desc: '',
      icon: 'award',
      rarity: 'rare',
      unlocked: true,
      date: new Date().toISOString().slice(0, 7)
    };
    const allIcons = getAllLucideIcons();
    const initialIcons = allIcons.slice(0, 180);

    return `
      <form id="ach-form" class="passport-block" data-id="${esc(item.id)}">
        <div class="passport-head">
          <h2 class="passport-title">${item.id ? 'Редактировать достижение' : 'Новое достижение'}</h2>
          <button class="btn btn-icon btn-ghost" type="button" data-action="modal-close" aria-label="Закрыть"><i data-lucide="x"></i></button>
        </div>
        <div class="grid-2">
          <div class="field">
            <label for="ach-title">Название</label>
            <input id="ach-title" class="input" name="title" required value="${esc(item.title)}">
          </div>
          <div class="field">
            <label for="ach-rarity">Редкость</label>
            <select id="ach-rarity" class="select" name="rarity">
              ${Object.entries(RARITY_LABELS).map(([k, v]) => `
                <option value="${k}" ${item.rarity === k ? 'selected' : ''}>${v}</option>
              `).join('')}
            </select>
          </div>
        </div>
        <div class="field">
          <label for="ach-desc">Описание</label>
          <textarea id="ach-desc" class="textarea" name="desc">${esc(item.desc)}</textarea>
        </div>
        <div class="icon-picker-wrap">
          <div class="icon-picker-toolbar">
            <label for="ach-icon-search" style="font-size:12.5px;font-weight:600;color:var(--ink-2);">Иконка Lucide</label>
            <input id="ach-icon-search" class="input" style="max-width:240px;padding:7px 11px;" placeholder="Фильтр (rocket, star...)" value="${esc(item.icon)}">
            <input type="hidden" name="icon" id="ach-icon-val" value="${esc(item.icon)}">
            <span class="icon-picker-count" id="ach-icon-count">${allIcons.length} доступно</span>
          </div>
          <div class="icon-picker-grid" id="ach-icon-grid">
            ${initialIcons.map((name) => `
              <button class="icon-pick-btn ${item.icon === name ? 'is-selected' : ''}" type="button" data-icon-pick="${esc(name)}" title="${esc(name)}">
                <i data-lucide="${esc(name)}"></i>
              </button>
            `).join('')}
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <label style="display:inline-flex;align-items:center;gap:8px;cursor:pointer;">
            <input type="checkbox" name="unlocked" ${item.unlocked ? 'checked' : ''}>
            <span>Открыто</span>
          </label>
          <div style="display:flex;gap:8px;">
            ${item.id ? `<button class="btn btn-ghost" type="button" data-action="ach-delete" data-id="${esc(item.id)}">Удалить</button>` : ''}
            <button class="btn btn-primary" type="submit">Сохранить</button>
          </div>
        </div>
      </form>
    `;
  }

  function renderSearchDropdown(query, data) {
    const q = query.trim().toLowerCase();
    if (!q) return '';
    const hits = [];
    data.passport.tracks.forEach((t) => {
      if (`${t.title} ${t.code} ${t.note}`.toLowerCase().includes(q)) {
        hits.push({ href: '#/passport', label: t.title, sub: `Трек · ${t.code}` });
      }
    });
    data.passport.projects.forEach((p) => {
      if (`${p.title} ${p.kind} ${p.tag}`.toLowerCase().includes(q)) {
        hits.push({ href: '#/passport', label: p.title, sub: `Проект · ${p.date}` });
      }
    });
    data.achievements.forEach((a) => {
      if (`${a.title} ${a.desc} ${a.icon}`.toLowerCase().includes(q)) {
        hits.push({ href: '#/achievements', label: a.title, sub: 'Достижение' });
      }
    });
    if (!hits.length) {
      return `<div style="padding:14px;color:var(--ink-3);font-size:13.5px;">Ничего не найдено</div>`;
    }
    return hits.slice(0, 8).map((h) => `
      <a class="hs-item" href="${h.href}">
        <div>
          <div style="font-weight:600;font-size:14px;">${esc(h.label)}</div>
          <div style="color:var(--ink-3);font-size:12px;">${esc(h.sub)}</div>
        </div>
      </a>
    `).join('');
  }

  w.AppViews = {
    renderTopbar,
    renderHome,
    renderPassport,
    renderAchievements,
    renderEditor,
    renderAchievementModal,
    renderSearchDropdown
  };
})(window);