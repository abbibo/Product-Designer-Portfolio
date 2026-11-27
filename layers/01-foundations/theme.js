/* [LAYER 01] Theme Engine (Archival Paper Light Default / Dark / System + Cross-Tab & OS Sync) */
export function initThemeEngine(ctx) {
  const STORAGE_KEY = 'stacure-theme';
  const buttons = document.querySelectorAll('.theme-option-btn');
  const mediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function getSystemTheme() {
    return mediaQuery && mediaQuery.matches ? 'dark' : 'light';
  }

  function getEffectiveTheme(pref) {
    if (pref === 'system') return getSystemTheme();
    return pref === 'dark' ? 'dark' : 'light';
  }

  function updateActiveButtons(pref) {
    buttons.forEach((btn) => {
      const val = btn.getAttribute('data-theme-val');
      const isMatch = val === pref;
      btn.setAttribute('aria-checked', isMatch ? 'true' : 'false');
      btn.classList.toggle('active', isMatch);
    });
  }

  function applyTheme(pref, animate = true) {
    const effective = getEffectiveTheme(pref);
    if (animate) document.documentElement.classList.add('theme-transitioning');

    document.documentElement.setAttribute('data-theme', effective);
    document.documentElement.setAttribute('data-theme-preference', pref);
    try { localStorage.setItem(STORAGE_KEY, pref); } catch (_) { }

    updateActiveButtons(pref);
    ctx?.events?.emit('theme:change', { preference: pref, theme: effective });

    if (animate) {
      setTimeout(() => document.documentElement.classList.remove('theme-transitioning'), 320);
    }
  }

  // Default to GenXell Archival Cream Paper ('light') unless user explicitly saved another preference
  let savedPref = 'light';
  try { savedPref = localStorage.getItem(STORAGE_KEY) || 'light'; } catch (_) { }
  applyTheme(savedPref, false);

  buttons.forEach((btn, idx) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      applyTheme(btn.getAttribute('data-theme-val'), true);
      ctx?.audio?.click();
    });

    btn.addEventListener('keydown', (e) => {
      let nextIndex = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        nextIndex = (idx + 1) % buttons.length;
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        nextIndex = (idx - 1 + buttons.length) % buttons.length;
      }
      if (nextIndex !== null) {
        buttons[nextIndex].focus();
        applyTheme(buttons[nextIndex].getAttribute('data-theme-val'), true);
        ctx?.audio?.click();
      }
    });
  });

  if (mediaQuery) {
    mediaQuery.addEventListener('change', () => {
      let pref = 'light';
      try { pref = localStorage.getItem(STORAGE_KEY) || 'light'; } catch (_) { }
      if (pref === 'system') applyTheme('system', true);
    });
  }

  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) applyTheme(e.newValue || 'light', true);
  });

  return { applyTheme, getEffectiveTheme };
}
