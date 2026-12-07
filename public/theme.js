/*
 * Theme choice: light, dark or system. Loaded in <head> before anything paints, so the wrong theme
 * never flashes. A file rather than an inline script because the server's CSP allows only 'self'.
 */
(function () {
  const KEY = 'stockflow-theme';
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  const listeners = new Set();
  let choice = 'system';
  try {
    choice = localStorage.getItem(KEY) || 'system';
  } catch {
    /* storage blocked: follow the system */
  }

  function apply() {
    const theme = choice === 'light' || choice === 'dark' ? choice : systemDark.matches ? 'dark' : 'light';
    const root = document.documentElement;
    root.dataset.theme = theme;
    listeners.forEach((notify) => notify());
  }

  systemDark.addEventListener('change', apply);
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return;
    choice = e.newValue || 'system';
    apply();
  });

  window.stockflowTheme = {
    choice: () => choice,
    resolved: () => document.documentElement.dataset.theme,
    set(next) {
      choice = next;
      try {
        localStorage.setItem(KEY, next);
      } catch {
        /* kept for this visit only */
      }
      apply();
    },
    subscribe(notify) {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
  };
  apply();
})();
