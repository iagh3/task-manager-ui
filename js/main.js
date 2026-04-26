/* ─── Dashboard bootstrap ────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', async () => {

  /* ── Auth guard ─────────────────────────────────────────────── */
  if (localStorage.getItem('tm_demo') === '1') CONFIG.DEMO_MODE = true;

  if (!localStorage.getItem('tm_token')) {
    window.location.href = 'index.html';
    return;
  }

  /* Demo banner */
  if (CONFIG.DEMO_MODE) {
    const banner = document.getElementById('demo-banner');
    if (banner) banner.style.display = 'block';
  }

  /* ── Current user ───────────────────────────────────────────── */
  try {
    const user  = await api.getMe();
    const badge = document.getElementById('username-badge');
    if (badge) badge.textContent = user.username || user.email || 'User';
    localStorage.setItem('tm_user', JSON.stringify(user));
  } catch {
    api.logout();
    window.location.href = 'index.html';
    return;
  }

  /* ── Load tasks ─────────────────────────────────────────────── */
  await loadTasks();

  /* ── Table event delegation ─────────────────────────────────── */
  document.getElementById('tasks-body')?.addEventListener('click', async e => {
    const btn = e.target.closest('[data-id]');
    if (!btn) return;
    const id = parseInt(btn.dataset.id);

    if (btn.classList.contains('btn-edit')) {
      const task = allTasks.find(t => t.id === id);
      if (task) openModal(task);
    }
    if (btn.classList.contains('btn-delete')) {
      await deleteTask(id);
    }
  });

  document.getElementById('tasks-body')?.addEventListener('change', async e => {
    if (e.target.classList.contains('status-select')) {
      const id = parseInt(e.target.dataset.id);
      await quickStatusUpdate(id, e.target.value);
    }
  });

  /* ── Create / edit form ─────────────────────────────────────── */
  document.getElementById('create-task-btn')?.addEventListener('click', () => openModal());

  document.getElementById('task-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = document.getElementById('task-save-btn');
    setLoading(btn, true);
    try {
      const id      = document.getElementById('task-id').value;
      const payload = {
        title:       document.getElementById('task-title').value.trim(),
        description: document.getElementById('task-description').value.trim(),
        priority:    document.getElementById('task-priority').value,
        status:      document.getElementById('task-status').value,
      };
      if (!payload.title) { toast('Введи название задачи', 'warning'); return; }

      if (id) {
        await saveTask(parseInt(id), payload);
      } else {
        await createTask(payload);
      }
      closeModal();
    } catch (err) {
      toast('Ошибка: ' + err.message, 'error');
    } finally {
      setLoading(btn, false);
    }
  });

  /* ── Filters ────────────────────────────────────────────────── */
  const reloadFiltered = () => {
    const filters = {};
    const s = document.getElementById('filter-status')?.value;
    const p = document.getElementById('filter-priority')?.value;
    if (s) filters.status   = s;
    if (p) filters.priority = p;
    loadTasks(filters);
  };

  document.getElementById('filter-status')?.addEventListener('change', reloadFiltered);
  document.getElementById('filter-priority')?.addEventListener('change', reloadFiltered);

  /* Debounced client-side search */
  let searchTimer;
  document.getElementById('search-input')?.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => applySearch(allTasks), 180);
  });

  /* ── Modal controls ─────────────────────────────────────────── */
  document.querySelector('#task-modal .modal-close')?.addEventListener('click', closeModal);
  document.getElementById('modal-cancel')?.addEventListener('click', closeModal);

  /* Close modals on overlay click */
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', () => {
      closeModal();
      const cm = document.getElementById('confirm-modal');
      if (cm && cm.style.display !== 'none') {
        cm.style.display = 'none';
        /* reject any pending confirm promise by resolving false */
        document.getElementById('confirm-no')?.click();
      }
    });
  });

  /* ── Keyboard shortcuts ─────────────────────────────────────── */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeModal();
      document.getElementById('confirm-modal').style.display = 'none';
    }
    /* Press N to open new-task modal (when not typing) */
    const active  = document.activeElement;
    const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(active?.tagName);
    if (e.key === 'n' && !isTyping && !e.ctrlKey && !e.metaKey) {
      openModal();
    }
  });

  /* ── Logout ─────────────────────────────────────────────────── */
  document.getElementById('logout-btn')?.addEventListener('click', () => {
    api.logout();
    window.location.href = 'index.html';
  });
});
