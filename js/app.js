/* App entry: hash router, event delegation, search dropdown, modals & forms */
(function (w) {
  'use strict';

  const {
    state,
    save,
    applyTheme,
    applyAccent,
    initAppearance,
    refreshIcons,
    getAllLucideIcons,
    toast,
    openModal,
    closeModal,
    exportJson,
    importJsonFile,
    resetAll
  } = w.AppCore;

  const {
    renderTopbar,
    renderHome,
    renderPassport,
    renderAchievements,
    renderEditor,
    renderAchievementModal,
    renderSearchDropdown
  } = w.AppViews;

  function getRoute() {
    const hash = w.location.hash || '#/';
    const clean = hash.replace(/^#/, '');
    if (['/passport', '/achievements', '/editor'].includes(clean)) return clean;
    return '/';
  }

  function positionSearchDrop() {
    const box = document.getElementById('hsearch');
    const drop = document.getElementById('hs-drop');
    if (!box || !drop || !drop.innerHTML.trim()) return;
    const r = box.getBoundingClientRect();
    drop.style.top = `${Math.round(r.bottom + 8)}px`;
    drop.style.left = `${Math.max(12, Math.min(window.innerWidth - drop.offsetWidth - 12, Math.round(r.left)))}px`;
  }

  function updateSearch() {
    const input = document.getElementById('hs-input');
    const clear = document.getElementById('hs-clear');
    const drop = document.getElementById('hs-drop');
    if (!input || !drop) return;
    const q = state.searchQuery;
    if (clear) clear.hidden = !q;
    drop.innerHTML = q ? renderSearchDropdown(q, state.data) : '';
    positionSearchDrop();
  }

  function render() {
    const route = getRoute();
    renderTopbar(route);

    const app = document.getElementById('app');
    if (!app) return;

    if (route === '/passport') app.innerHTML = renderPassport(state.data);
    else if (route === '/achievements') app.innerHTML = renderAchievements(state.data);
    else if (route === '/editor') app.innerHTML = renderEditor(state.data);
    else app.innerHTML = renderHome(state.data);

    refreshIcons(app);
    updateSearch();
  }

  function bindEvents() {
    w.addEventListener('hashchange', render);
    w.addEventListener('resize', positionSearchDrop);

    const hsInput = document.getElementById('hs-input');
    if (hsInput) {
      hsInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value || '';
        updateSearch();
      });
      hsInput.addEventListener('focus', updateSearch);
    }

    document.addEventListener('click', (e) => {
      const drop = document.getElementById('hs-drop');
      const box = document.getElementById('hsearch');
      if (drop && box && !box.contains(e.target) && !drop.contains(e.target)) {
        drop.innerHTML = '';
      }

      const iconBtn = e.target.closest('[data-icon-pick]');
      if (iconBtn) {
        const picked = iconBtn.getAttribute('data-icon-pick');
        const valInput = document.getElementById('ach-icon-val');
        const searchInput = document.getElementById('ach-icon-search');
        if (valInput) valInput.value = picked;
        if (searchInput) searchInput.value = picked;
        document.querySelectorAll('#ach-icon-grid .icon-pick-btn').forEach((btn) => {
          btn.classList.toggle('is-selected', btn === iconBtn);
        });
        return;
      }

      const actEl = e.target.closest('[data-action]');
      if (!actEl) return;
      const action = actEl.getAttribute('data-action');

      if (action === 'toggle-theme') {
        const next = state.data.meta.theme === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        render();
      } else if (action === 's-clear') {
        state.searchQuery = '';
        if (hsInput) hsInput.value = '';
        updateSearch();
      } else if (action === 'set-accent') {
        applyAccent(actEl.getAttribute('data-accent'));
        render();
        toast('Акцент обновлён');
      } else if (action === 'export-json') {
        exportJson();
      } else if (action === 'import-json') {
        const fileInput = document.getElementById('file-import');
        if (fileInput) fileInput.click();
      } else if (action === 'reset-all') {
        resetAll();
        render();
      } else if (action === 'modal-close' || action === 'modal-backdrop') {
        if (action === 'modal-backdrop' && e.target !== actEl) return;
        closeModal();
      } else if (action === 'ach-new') {
        openModal(renderAchievementModal(null), bindIconSearch);
      } else if (action === 'ach-edit') {
        const id = actEl.getAttribute('data-id');
        const ach = state.data.achievements.find((x) => x.id === id) || null;
        openModal(renderAchievementModal(ach), bindIconSearch);
      } else if (action === 'ach-toggle') {
        const id = actEl.getAttribute('data-id');
        const ach = state.data.achievements.find((x) => x.id === id);
        if (ach) {
          ach.unlocked = !ach.unlocked;
          if (ach.unlocked && !ach.date) ach.date = new Date().toISOString().slice(0, 7);
          save();
          render();
        }
      } else if (action === 'ach-delete') {
        const id = actEl.getAttribute('data-id');
        state.data.achievements = state.data.achievements.filter((x) => x.id !== id);
        save();
        closeModal();
        render();
        toast('Достижение удалено');
      }
    });

    document.addEventListener('submit', (e) => {
      if (e.target.id === 'profile-form') {
        e.preventDefault();
        const fd = new FormData(e.target);
        state.data.profile.name = String(fd.get('name') || '').trim() || state.data.profile.name;
        state.data.profile.role = String(fd.get('role') || '').trim();
        state.data.profile.bio = String(fd.get('bio') || '').trim();
        state.data.passport.summary.university = String(fd.get('university') || '').trim();
        state.data.passport.summary.program = String(fd.get('program') || '').trim();
        save();
        render();
        toast('Профиль и паспорт сохранены');
      } else if (e.target.id === 'ach-form') {
        e.preventDefault();
        const fd = new FormData(e.target);
        const id = e.target.getAttribute('data-id') || `ach-${Date.now()}`;
        const nextItem = {
          id,
          title: String(fd.get('title') || '').trim(),
          desc: String(fd.get('desc') || '').trim(),
          rarity: String(fd.get('rarity') || 'common'),
          icon: String(fd.get('icon') || 'award').trim() || 'award',
          unlocked: fd.get('unlocked') === 'on',
          date: new Date().toISOString().slice(0, 7)
        };
        const idx = state.data.achievements.findIndex((x) => x.id === id);
        if (idx >= 0) state.data.achievements[idx] = nextItem;
        else state.data.achievements.unshift(nextItem);
        save();
        closeModal();
        render();
        toast('Достижение сохранено');
      }
    });

    const fileInput = document.getElementById('file-import');
    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        importJsonFile(file);
        e.target.value = '';
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });
  }

  function bindIconSearch(modalRoot) {
    const search = modalRoot.querySelector('#ach-icon-search');
    const grid = modalRoot.querySelector('#ach-icon-grid');
    const countEl = modalRoot.querySelector('#ach-icon-count');
    const valInput = modalRoot.querySelector('#ach-icon-val');
    if (!search || !grid) return;

    const all = getAllLucideIcons();
    search.addEventListener('input', () => {
      const q = search.value.trim().toLowerCase();
      const filtered = q ? all.filter((n) => n.includes(q)) : all;
      const slice = filtered.slice(0, 240);
      const selected = valInput ? valInput.value : '';
      if (countEl) countEl.textContent = `${filtered.length} из ${all.length}`;
      grid.innerHTML = slice.map((name) => `
        <button class="icon-pick-btn ${selected === name ? 'is-selected' : ''}" type="button" data-icon-pick="${name}" title="${name}">
          <i data-lucide="${name}"></i>
        </button>
      `).join('');
      refreshIcons(grid);
    });
  }

  initAppearance();
  bindEvents();
  render();
})(window);