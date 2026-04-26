/* ─── UI helpers ─────────────────────────────────────────────────── */

/* Escape HTML — prevents XSS when inserting user content via innerHTML */
function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ── Toast notifications ────────────────────────────────────────── */
function toast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.setAttribute('role', 'status');

  const text = document.createElement('span');
  text.textContent = msg;

  const closeBtn = document.createElement('button');
  closeBtn.className = 'toast-close';
  closeBtn.textContent = '×';
  closeBtn.setAttribute('aria-label', 'Закрыть уведомление');

  el.appendChild(text);
  el.appendChild(closeBtn);
  container.appendChild(el);

  requestAnimationFrame(() => el.classList.add('toast-show'));

  const dismiss = () => {
    el.classList.remove('toast-show');
    el.addEventListener('transitionend', () => el.remove(), { once: true });
  };

  const timer = setTimeout(dismiss, 4000);
  closeBtn.addEventListener('click', () => { clearTimeout(timer); dismiss(); });
}

/* ── Button loading state ───────────────────────────────────────── */
function setLoading(btn, on) {
  btn.disabled = on;
  if (on) {
    btn.dataset.origText = btn.textContent;
    btn.textContent = 'Загрузка…';
  } else {
    if (btn.dataset.origText) btn.textContent = btn.dataset.origText;
  }
}

/* ── Priority / status maps ─────────────────────────────────────── */
const PRIORITY = {
  high:   { label: 'Высокий',  cls: 'priority-high',    icon: '🔴' },
  medium: { label: 'Средний',  cls: 'priority-medium',  icon: '🟡' },
  low:    { label: 'Низкий',   cls: 'priority-low',     icon: '🟢' },
};

function priorityBadge(p) {
  const d = PRIORITY[p] || { label: p, cls: '', icon: '' };
  return `<span class="priority-tag ${d.cls}">${d.icon} ${d.label}</span>`;
}

function formatDate(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
  } catch { return iso; }
}

/* ── Render tasks table ─────────────────────────────────────────── */
function renderTasks(tasks) {
  const tbody    = document.getElementById('tasks-body');
  const empty    = document.getElementById('empty-state');
  const tableWrap = document.getElementById('table-wrap');
  if (!tbody) return;

  if (!tasks || tasks.length === 0) {
    if (tableWrap) tableWrap.style.display = 'none';
    if (empty)     empty.style.display = 'flex';
    return;
  }
  if (empty)     empty.style.display = 'none';
  if (tableWrap) tableWrap.style.display = 'block';

  tbody.innerHTML = tasks.map(t => `
    <tr class="task-row">
      <td class="col-id" data-label="#">#${t.id}</td>
      <td class="col-title" data-label="Название"><strong>${esc(t.title)}</strong></td>
      <td class="col-desc text-muted" data-label="Описание">${esc(t.description || '—')}</td>
      <td class="col-status" data-label="Статус">
        <select class="status-select" data-id="${t.id}" aria-label="Изменить статус">
          <option value="new"         ${t.status === 'new'         ? 'selected' : ''}>🆕 Новая</option>
          <option value="in_progress" ${t.status === 'in_progress' ? 'selected' : ''}>⏳ В процессе</option>
          <option value="done"        ${t.status === 'done'        ? 'selected' : ''}>✅ Завершено</option>
        </select>
      </td>
      <td class="col-priority" data-label="Приоритет">${priorityBadge(t.priority)}</td>
      <td class="col-date" data-label="Создано">${formatDate(t.created_at)}</td>
      <td class="col-actions" data-label="Действия">
        <button class="btn-action btn-edit"   data-id="${t.id}" title="Редактировать">✏️</button>
        <button class="btn-action btn-delete" data-id="${t.id}" title="Удалить">🗑️</button>
      </td>
    </tr>
  `).join('');
}

/* ── Stats cards ────────────────────────────────────────────────── */
function updateStats(tasks) {
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set('stat-total',       tasks.length);
  set('stat-new',         tasks.filter(t => t.status === 'new').length);
  set('stat-in-progress', tasks.filter(t => t.status === 'in_progress').length);
  set('stat-done',        tasks.filter(t => t.status === 'done').length);
}

/* ── Task modal ─────────────────────────────────────────────────── */
function openModal(task = null) {
  const modal = document.getElementById('task-modal');
  if (!modal) return;
  document.getElementById('task-form')?.reset();
  document.getElementById('task-id').value = '';

  if (task) {
    document.getElementById('modal-title').textContent = 'Редактировать задачу';
    document.getElementById('task-id').value            = task.id;
    document.getElementById('task-title').value         = task.title;
    document.getElementById('task-description').value   = task.description || '';
    document.getElementById('task-priority').value      = task.priority;
    document.getElementById('task-status').value        = task.status;
  } else {
    document.getElementById('modal-title').textContent = 'Новая задача';
  }

  modal.style.display = 'flex';
  setTimeout(() => document.getElementById('task-title')?.focus(), 50);
}

function closeModal() {
  const modal = document.getElementById('task-modal');
  if (modal) modal.style.display = 'none';
}

/* ── Confirm dialog ─────────────────────────────────────────────── */
function confirmDialog(message) {
  return new Promise(resolve => {
    const modal = document.getElementById('confirm-modal');
    const msgEl = document.getElementById('confirm-msg');
    if (msgEl) msgEl.textContent = message;
    modal.style.display = 'flex';

    let yesBtn = document.getElementById('confirm-yes');
    let noBtn  = document.getElementById('confirm-no');

    /* Clone to remove old event listeners */
    const freshYes = yesBtn.cloneNode(true);
    const freshNo  = noBtn.cloneNode(true);
    yesBtn.replaceWith(freshYes);
    noBtn.replaceWith(freshNo);

    const close = result => {
      modal.style.display = 'none';
      resolve(result);
    };
    freshYes.addEventListener('click', () => close(true),  { once: true });
    freshNo.addEventListener('click',  () => close(false), { once: true });
    modal.querySelector('.modal-overlay')
      ?.addEventListener('click', () => close(false), { once: true });
  });
}
