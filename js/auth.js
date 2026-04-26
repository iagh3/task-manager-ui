/* ─── Auth page logic ────────────────────────────────────────────── */

/* ── Tab switching ──────────────────────────────────────────────── */
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach(b => {
      b.classList.toggle('active', b === btn);
      b.setAttribute('aria-selected', b === btn);
    });
    document.querySelectorAll('.tab-content').forEach(el => {
      el.classList.toggle('active', el.id === `${tab}-form`);
    });
  });
});

/* ── Password visibility toggle ─────────────────────────────────── */
document.querySelectorAll('.toggle-pass').forEach(btn => {
  btn.addEventListener('click', () => {
    const input = btn.previousElementSibling;
    const isHidden = input.type === 'password';
    input.type = isHidden ? 'text' : 'password';
    btn.textContent = isHidden ? '🙈' : '👁';
    btn.setAttribute('aria-label', isHidden ? 'Скрыть пароль' : 'Показать пароль');
  });
});

/* ── Login ──────────────────────────────────────────────────────── */
document.getElementById('login-form')?.addEventListener('submit', async e => {
  e.preventDefault();
  const btn   = document.getElementById('login-btn');
  const errEl = document.getElementById('login-error');
  errEl.textContent = '';
  setLoading(btn, true);

  try {
    const data = await api.login(
      document.getElementById('login-email').value.trim(),
      document.getElementById('login-password').value,
    );
    if (data.access_token) {
      window.location.href = 'dashboard.html';
    } else {
      errEl.textContent = data.detail || 'Неверный email или пароль.';
    }
  } catch (err) {
    errEl.textContent = err.message.includes('fetch')
      ? 'Нет связи с сервером. Проверь, запущен ли бэкенд.'
      : err.message;
  } finally {
    setLoading(btn, false);
  }
});

/* ── Register ───────────────────────────────────────────────────── */
document.getElementById('register-form')?.addEventListener('submit', async e => {
  e.preventDefault();
  const btn   = document.getElementById('register-btn');
  const errEl = document.getElementById('register-error');
  errEl.textContent = '';

  const password = document.getElementById('reg-password').value;
  const confirm  = document.getElementById('reg-confirm').value;
  if (password !== confirm) {
    errEl.textContent = 'Пароли не совпадают.';
    return;
  }

  setLoading(btn, true);
  try {
    const data = await api.register(
      document.getElementById('reg-username').value.trim(),
      document.getElementById('reg-email').value.trim(),
      password,
    );
    if (data.id || data.username) {
      toast('Аккаунт создан! Войди в систему.', 'success');
      document.querySelector('[data-tab="login"]').click();
      document.getElementById('login-email').value =
        document.getElementById('reg-email').value;
    } else {
      errEl.textContent = data.detail || 'Ошибка регистрации.';
    }
  } catch (err) {
    errEl.textContent = err.message.includes('fetch')
      ? 'Нет связи с сервером.'
      : err.message;
  } finally {
    setLoading(btn, false);
  }
});

/* ── Demo mode ──────────────────────────────────────────────────── */
document.getElementById('demo-btn')?.addEventListener('click', () => {
  CONFIG.DEMO_MODE = true;
  localStorage.setItem('tm_demo',  '1');
  localStorage.setItem('tm_token', 'demo-token');
  window.location.href = 'dashboard.html';
});
