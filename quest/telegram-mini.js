(() => {
  const launch = new URLSearchParams(location.hash.slice(1));
  const fromBot = new URLSearchParams(location.search).get('from') === 'telegram';
  const marker = 'mokshaTelegramMini';
  let active = fromBot || launch.has('tgWebAppData');
  try { active ||= sessionStorage.getItem(marker) === '1'; } catch {}
  if (!active) return;

  function prepare() {
    const app = window.Telegram?.WebApp;
    if (!app?.initData) return null;
    try { sessionStorage.setItem(marker, '1'); } catch {}
    const root = document.documentElement;
    root.dataset.telegramMini = '';
    app.ready();
    app.expand();
    if (app.isVersionAtLeast('7.7')) app.disableVerticalSwipes();
    if (app.isVersionAtLeast('8.0')) {
      const updateInsets = () => {
        root.toggleAttribute('data-mini-fullscreen', Boolean(app.isFullscreen));
        for (const edge of ['top', 'right', 'bottom', 'left']) {
          const system = app.safeAreaInset?.[edge] || 0;
          const controls = app.contentSafeAreaInset?.[edge] || 0;
          root.style.setProperty('--mini-' + edge, (system + controls) + 'px');
        }
      };
      for (const event of ['safeAreaChanged', 'contentSafeAreaChanged', 'fullscreenChanged']) {
        app.onEvent(event, updateInsets);
      }
      updateInsets();
      if (!app.isFullscreen) app.requestFullscreen();
    }
    return app;
  }

  window.mokshaMiniReady = new Promise(resolve => {
    const sdk = document.createElement('script');
    sdk.src = 'https://telegram.org/js/telegram-web-app.js?65';
    sdk.onload = () => {
      try { resolve(prepare()); } catch { resolve(window.Telegram?.WebApp); }
    };
    sdk.onerror = () => resolve(null);
    document.head.append(sdk);
    setTimeout(() => resolve(null), 10000);
  });
})();
