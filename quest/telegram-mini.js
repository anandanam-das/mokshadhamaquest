(() => {
  const launch = new URLSearchParams(location.hash.slice(1));
  const fromBot = new URLSearchParams(location.search).get('from') === 'telegram';
  const marker = 'mokshaTelegramMini';
  let active = fromBot || launch.has('tgWebAppData');
  try { active ||= sessionStorage.getItem(marker) === '1'; } catch {}
  if (!active) return;

  function isMobile(app) {
    if (['ios', 'android', 'android_x'].includes(app.platform)) return true;
    if (['tdesktop', 'macos', 'unigram'].includes(app.platform)) return false;
    return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  }

  function prepare() {
    const app = window.Telegram?.WebApp;
    if (!app?.initData) return null;
    try { sessionStorage.setItem(marker, '1'); } catch {}
    if (!isMobile(app)) {
      window.mokshaDesktopTelegram = true;
      app.ready();
      if (app.isFullscreen && app.isVersionAtLeast('8.0')) app.exitFullscreen?.();
      return app;
    }
    const root = document.documentElement;
    root.dataset.telegramMini = '';
    const supportsFullscreen = app.isVersionAtLeast('8.0');
    if (supportsFullscreen) {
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
    }

    // The native sheet may still be animating when Telegram loads the page.
    // Stop retrying once fullscreen was reached, including after a manual exit.
    // isFullscreen can be restored from the previous document by the SDK.
    // A stable half-height viewport overrides that cached flag.
    let reached = false;
    let attempts = 0;
    let lastAttempt = -Infinity;
    function expand() {
      if (reached || (app.isFullscreen && app.isExpanded) || attempts >= 4 || document.hidden) return;
      if (performance.now() - lastAttempt < 250) return;
      lastAttempt = performance.now();
      attempts++;
      app.expand();
      if (supportsFullscreen) app.requestFullscreen?.();
    }
    app.onEvent('fullscreenChanged', () => { if (app.isFullscreen) reached = true; });
    app.onEvent('viewportChanged', event => {
      if (event.isStateStable && !app.isExpanded) expand();
    });
    app.ready();
    app.expand();
    if (app.isVersionAtLeast('7.7')) app.disableVerticalSwipes();
    if (supportsFullscreen) {
      app.setHeaderColor?.('#86d4ff');
      if (!app.isFullscreen) app.requestFullscreen?.();
    }
    lastAttempt = performance.now();
    const check = () => {
      if (!app.isExpanded || (supportsFullscreen && !app.isFullscreen)) expand();
    };
    setTimeout(check, 450);
    setTimeout(check, 1200);
    document.addEventListener('pointerup', check, {once:true, passive:true});
    window.addEventListener('pageshow', event => { if (event.persisted) check(); });
    return app;
  }

  window.mokshaMiniReady = new Promise(resolve => {
    const sdk = document.createElement('script');
    sdk.src = 'https://telegram.org/js/telegram-web-app.js';
    sdk.onload = () => {
      try { resolve(prepare()); } catch { resolve(window.Telegram?.WebApp); }
    };
    sdk.onerror = () => resolve(null);
    document.head.append(sdk);
    setTimeout(() => resolve(null), 10000);
  });
})();
