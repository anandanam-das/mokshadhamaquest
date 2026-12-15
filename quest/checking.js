document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const requestedBlock = params.get('block');
  if (params.has('telegramId')) {
    params.delete('telegramId');
    window.history.replaceState({}, '', window.location.pathname + (params.size ? '?' + params : ''));
  }

  const state = getUserState();

  const checkingView = document.getElementById('checkingView');
  const noAccessView = document.getElementById('noAccessView');

  const recheckBtn = document.getElementById('recheckBtn');
  if (recheckBtn) {
    recheckBtn.addEventListener('click', () => {
      window.location.href = `https://t.me/${MOKSHA_CONFIG.telegramBotUsername}?start=auth`;
    });
  }

  // Локальная разработка: бэкенд может быть не запущен (нужны реальные
  // Telegram credentials, см. server/README.md) — на localhost (и при
  // открытии dev-сервера с телефона по локальной сети, см. isLocalDevHost
  // в state.js) доступ считается всегда выданным, без обращения к
  // серверу. На проде этот блок не выполняется, реальная проверка не
  // меняется.
  if (params.get('from') === 'telegram') {
    try {
      const app = await window.mokshaMiniReady;
      if (!app?.initData) throw Error('missing_launch');
      const result = await fetch('/api/auth/telegram-callback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ initData: app.initData }),
      });
      if (!result.ok) throw Error('login_failed');
      sessionStorage.removeItem(QUEST_TOKEN_KEY);
      params.delete('from');
      history.replaceState({}, '', location.pathname + (params.size ? '?' + params : ''));
    } catch {
      checkingView.querySelector('.checking-text').textContent =
        'Не удалось открыть обитель. Вернись в чат с ботом и снова нажми «Открыть обитель в Telegram» или выбери «Открыть сайт».';
      checkingView.querySelector('.checking-spinner').hidden = true;
      return;
    }
  }
  let access;
  if (isLocalDevHost()) {
    access = {
      telegramId: state.telegramId || 'local-dev',
      hasPlanetsAccess: true,
      hasSignsAccess: false,
      hasNakshatrasAccess: false,
    };
  } else {
    try {
      access = await checkSubscription();
    } catch (error) {
      if (error.status === 401) {
        clearUserState();
        window.location.href = 'login.html';
        return;
      }
      checkingView.querySelector('.checking-text').textContent =
        'Не удалось проверить доступ. Обновите страницу или попробуйте позже.';
      return;
    }
  }

  if (!isLocalDevHost() && String(state.telegramId) !== String(access.telegramId)) {
    clearUserState();
    sessionStorage.removeItem(QUEST_TOKEN_KEY);
  }
  setUserState({
    telegramId: access.telegramId ? String(access.telegramId) : state.telegramId,
    hasPlanetsAccess: access.hasPlanetsAccess,
    hasSignsAccess: access.hasSignsAccess,
    hasNakshatrasAccess: access.hasNakshatrasAccess,
  });

  if (!access.hasPlanetsAccess && !access.hasSignsAccess) {
    if (access.signsPaused && requestedBlock !== 'planets') {
      noAccessView.querySelector('h2').textContent = 'Блок «Знаки зодиака» пока закрыт';
      noAccessView.querySelector('.section-subheading').textContent =
        'О начале обучения сообщим в учебном Telegram-чате. Для входа в блок «Планеты» нужен доступ к его учебному чату.';
    }
    checkingView.hidden = true;
    noAccessView.hidden = false;
    return;
  }

  let updated = getUserState();

  // Profile registration (email/имя/фамилия) gates the rest of the flow,
  // same as the Telegram access check above — but it must never be a hard
  // blocker: quest-api is separate infrastructure from the payment/access
  // backend, and an outage there must not lock real users out of a course
  // they already have access to. Admin ids skip it outright. Local dev
  // skips it too — there's no Vercel function running locally to mint a
  // quest-api token against.
  if (!isLocalDevHost() && !isAdminTelegramId(updated.telegramId)) {
    try {
      const profile = await fetchQuestProfile();
      if (!profile) {
        window.location.href = 'profile-setup.html' + (requestedBlock ? '?block=' + encodeURIComponent(requestedBlock) : '');
        return;
      }
      // The server copy is the one thing that survives a logout (which
      // wipes localStorage) — without pulling it back in here, every
      // fresh login looked like a brand new player: character gone,
      // prologue unseen, all task progress reset to zero.
      updated = setUserState({
        character: profile.patron_planet ? { patronPlanet: profile.patron_planet } : updated.character,
        hasSeenPrologue: !!(profile.has_seen_prologue || updated.hasSeenPrologue || hasStartedQuest({taskProgress: profile.task_progress}) || hasStartedQuest(updated)),
        taskProgress: Object.keys(profile.task_progress || {}).length ? profile.task_progress : updated.taskProgress,
        stepProgress: Object.keys(profile.step_progress || {}).length ? profile.step_progress : updated.stepProgress,
      });
    } catch (error) {
      console.warn('quest-api profile check failed (non-fatal, continuing):', error);
    }
  }

  // Admins skip the whole player onboarding (character, prologue, village)
  // entirely — they have no game progress of their own, they go straight
  // to the participants dashboard.
  if (isAdminTelegramId(updated.telegramId) && !access.hasSignsAccess) {
    window.location.href = 'admin.html';
    return;
  }

  if ((requestedBlock === 'signs' && access.hasSignsAccess) || !access.hasPlanetsAccess) {
    setUserState({activeBlock: 'signs'});
    window.location.href = 'signs-preview.html';
    return;
  }

  if (access.hasSignsAccess && requestedBlock !== 'planets') {
    checkingView.hidden = true;
    document.getElementById('chooseBlockView').hidden = false;
    return;
  }

  setUserState({activeBlock: 'planets'});
  if (!updated.hasSeenPrologue && hasStartedQuest(updated)) {
    updated = setUserState({ hasSeenPrologue: true });
  }

  if (!updated.character) {
    window.location.href = 'create-character.html';
  } else if (!updated.hasSeenPrologue) {
    window.location.href = 'prologue.html';
  } else {
    window.location.href = 'village.html';
  }
});
