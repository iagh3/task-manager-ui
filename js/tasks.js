/* ─── Task state & CRUD operations ──────────────────────────────── */
let allTasks = [];

async function loadTasks(filters = {}) {
  const loadingEl = document.getElementById('loading-state');
  const tableWrap = document.getElementById('table-wrap');
  const emptyEl   = document.getElementById('empty-state');

  if (loadingEl) loadingEl.style.display = 'flex';
  if (tableWrap) tableWrap.style.display = 'none';
  if (emptyEl)   emptyEl.style.display   = 'none';

  try {
    const tasks = await api.getTasks(filters);
    allTasks = Array.isArray(tasks) ? tasks : [];
    applySearch(allTasks);
    updateStats(allTasks);
  } catch (err) {
    toast('Ошибка загрузки задач: ' + err.message, 'error');
  } finally {
    if (loadingEl) loadingEl.style.display = 'none';
  }
}

/* Client-side search filter (no extra API call) */
function applySearch(source) {
  const q = (document.getElementById('search-input')?.value || '').trim().toLowerCase();
  const filtered = q
    ? source.filter(t =>
        t.title.toLowerCase().includes(q) ||
        (t.description || '').toLowerCase().includes(q)
      )
    : source;
  renderTasks(filtered);
}

async function createTask(payload) {
  const task = await api.createTask(payload);
  allTasks.unshift(task);
  applySearch(allTasks);
  updateStats(allTasks);
  toast('Задача создана', 'success');
  return task;
}

async function saveTask(id, payload) {
  const updated = await api.updateTask(id, payload);
  const idx = allTasks.findIndex(t => t.id === id);
  if (idx !== -1) allTasks[idx] = updated;
  applySearch(allTasks);
  updateStats(allTasks);
  toast('Задача обновлена', 'success');
}

async function quickStatusUpdate(id, status) {
  try {
    const updated = await api.updateTask(id, { status });
    const idx = allTasks.findIndex(t => t.id === id);
    if (idx !== -1) allTasks[idx] = { ...allTasks[idx], ...updated };
    updateStats(allTasks);
    toast('Статус обновлён', 'success');
  } catch (err) {
    toast('Не удалось обновить статус: ' + err.message, 'error');
    applySearch(allTasks); /* restore original select value */
  }
}

async function deleteTask(id) {
  const confirmed = await confirmDialog('Удалить эту задачу?');
  if (!confirmed) return;
  try {
    await api.deleteTask(id);
    allTasks = allTasks.filter(t => t.id !== id);
    applySearch(allTasks);
    updateStats(allTasks);
    toast('Задача удалена', 'info');
  } catch (err) {
    toast('Ошибка удаления: ' + err.message, 'error');
  }
}
