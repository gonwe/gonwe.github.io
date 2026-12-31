/* Shared lightweight theme toggle & toast utilities */
(() => {
  const KEY = 'gonwe_theme';
  const root = document.documentElement;

  function applyTheme(mode) {
    const dark = mode === 'dark' || (mode !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    const hlLight = document.getElementById('hljs-light');
    const hlDark = document.getElementById('hljs-dark');
    if (hlLight && hlDark) {
      hlLight.disabled = dark;
      hlDark.disabled = !dark;
    }
    const btn = document.getElementById('themeBtn');
    if (btn) {
      btn.setAttribute('aria-label', dark ? '切换到浅色模式' : '切换到深色模式');
      btn.title = dark ? '浅色模式' : '深色模式';
      btn.innerHTML = dark
        ? '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
        : '<svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    }
  }

  window.gonweToast = function (msg) {
    let el = document.getElementById('gToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'gToast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(window._gToastTimer);
    window._gToastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  };

  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(localStorage.getItem(KEY) || 'auto');
    const btn = document.getElementById('themeBtn');
    if (btn) {
      btn.addEventListener('click', () => {
        const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        localStorage.setItem(KEY, next);
        applyTheme(next);
      });
    }
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (!localStorage.getItem(KEY)) applyTheme('auto');
    });
  });
})();
