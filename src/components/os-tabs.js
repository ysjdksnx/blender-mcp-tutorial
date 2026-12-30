const STORAGE_KEY = 'bmcp-os';

export function getOS() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'win' ? 'win' : 'mac';
  } catch {
    return 'mac';
  }
}

export function setOS(os) {
  const next = os === 'win' ? 'win' : 'mac';
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Ignore storage errors
  }
  applyOS(next);
  window.dispatchEvent(new CustomEvent('bmcp:os-change', { detail: { os: next } }));
}

export function applyOS(os) {
  document.documentElement.dataset.os = os;

  document.querySelectorAll('[data-os-btn]').forEach((btn) => {
    const isActive = btn.getAttribute('data-os-btn') === os;
    btn.setAttribute('aria-pressed', String(isActive));
    btn.classList.toggle('is-active', isActive);
  });

  document.querySelectorAll('[data-os-panel]').forEach((panel) => {
    const target = panel.getAttribute('data-os-panel');
    panel.hidden = target !== os;
  });

  document.querySelectorAll('[data-os-shortcut]').forEach((el) => {
    const value = os === 'win' ? el.getAttribute('data-win') : el.getAttribute('data-mac');
    if (value !== null) el.textContent = value;
  });

  document.querySelectorAll('[data-os-text]').forEach((el) => {
    const value = os === 'win' ? el.getAttribute('data-win') : el.getAttribute('data-mac');
    if (value !== null) el.textContent = value;
  });
}

export function initOSTabs() {
  const current = getOS();
  applyOS(current);

  document.querySelectorAll('[data-os-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-os-btn');
      if (target) setOS(target);
    });
  });

  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) applyOS(getOS());
  });
}
