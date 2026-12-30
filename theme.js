/* Preferences stay on this browser; no account or external services needed. */
(() => {
  const root = document.documentElement;
  const preference = matchMedia('(prefers-color-scheme: dark)');
  let chosen = null;
  try { chosen = localStorage.getItem('shriya-portfolio-theme'); } catch {}
  function paint(theme) {
    root.dataset.theme = theme;
    const button = document.querySelector('.theme-toggle');
    if (!button) return;
    const next = theme === 'dark' ? 'light' : 'dark';
    button.setAttribute('aria-label', 'Switch to ' + next + ' mode');
    button.title = 'Switch to ' + next + ' mode';
    button.querySelector('span').textContent = theme === 'dark' ? '☀' : '☾';
  }
  function apply() { paint(chosen === 'dark' || chosen === 'light' ? chosen : preference.matches ? 'dark' : 'light'); }
  apply();
  document.addEventListener('DOMContentLoaded', () => {
    apply();
    document.querySelector('.theme-toggle')?.addEventListener('click', () => {
      chosen = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('shriya-portfolio-theme', chosen); } catch {}
      apply();
    });
  });
  addEventListener('storage', e => { if (e.key === 'shriya-portfolio-theme') { chosen = e.newValue; apply(); } });
  preference.addEventListener?.('change', apply);
})();
