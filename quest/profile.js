// Mirrors UNLOCK_ORDER / PLANET_TASK_IDS in village.js — this page reads
// progress that village.js writes, so the definition of "planet complete"
// has to match exactly.
const CABINET_UNLOCK_ORDER = ['surya', 'chandra', 'mangala', 'budha', 'guru', 'shukra', 'shani', 'rahu', 'ketu'];
const CABINET_PLANET_TASK_IDS = [
  'watch_lecture',
  'engine_video',
  'engine_phrase',
  'engine_audio',
  'engine_error',
  'engine_image',
  'engine_map',
];
const CABINET_INTRO_TASK_IDS = ['watch_lecture', 'task_gunas', 'task_1', 'task_2', 'task_3', 'task_4', 'village_intro'];
// Mirrors REL_ROUNDS ids in village.js — "Экзамен Шивы", 9 испытаний
// задания №11. Ачивка Граха-таттва-гья требует 9 планет И весь экзамен.
const CABINET_EXAM_ROUND_IDS = ['round_direction', 'round_reason', 'round_impact', 'round_union', 'round_neutral', 'round_nodes', 'final_body', 'final_distinguish', 'final_whole'];
// Блок Граха-таттва — 11 уроков: Введение + 9 планет + Экзамен Шивы
// (11-й, задание №11). Все уже построены и считаются в doneLessons ниже.
const GRAHA_TATTVA_LESSON_COUNT = 11;

function getCharacterById(id) {
  return MOKSHA_CHARACTERS.find((item) => item.id === id) || null;
}

const TATTVA_BLOCKS = [
  {
    id: 'graha',
    sanskrit: 'ग्रह तत्त्व',
    title: 'Граха-таттва',
    subtitle: 'Природа и взаимоотношения девяти грах',
    achievementTitle: 'Граха-таттва-гья',
    achievementSubtitle: 'Познавший природу грах',
    artifactIcon: '🔯',
    artifactName: 'Наваграха-янтра',
    artifactDescription: 'Печать с девятью гранями — награда Шивы за пройденный экзамен',
    locked: false,
  },
  {
    id: 'rashi',
    sanskrit: 'राशि तत्त्व',
    title: 'Раси-таттва',
    subtitle: 'Природа знаков зодиака',
    locked: true,
  },
  {
    id: 'bhava',
    sanskrit: 'भाव तत्त्व',
    title: 'Бхава-таттва',
    subtitle: 'Природа домов',
    locked: true,
  },
];

function signsProgress(telegramId) {
  let progress;
  try {
    progress = JSON.parse(localStorage.getItem(window.MOKSHA_SIGNS_WORLD.storageKey + ':' + telegramId));
  } catch { /* Invalid local data should not block the cabinet. */ }
  const rooms = {
    aries: 'Овен', taurus: 'Телец', gemini: 'Близнецы', cancer: 'Рак',
    leo: 'Лев', virgo: 'Дева', libra: 'Весы', scorpio: 'Скорпион',
    sagittarius: 'Стрелец', capricorn: 'Козерог', aquarius: 'Водолей', pisces: 'Рыбы',
  };
  const lessons = [
    ['kailash', 'Кайлас · Бхригу Муни', 12, 'bhriguFinished'],
    ['varuna', 'Побережье · Варуна', 5, 'varunaFinished'],
    ...Object.entries(rooms).map(([key, name]) => [key, name, 7, key + 'Restored']),
  ].map(([key, name, total, flag]) => {
    const step = progress?.[key + 'LessonStep'];
    const complete = progress?.[flag] === true;
    const count = complete ? total : Number.isInteger(step) ? Math.max(0, Math.min(total, step)) : 0;
    return { name, count, total, complete, round: progress?.[key + 'Round'], heard: progress?.[key + 'LectureHeard'] === true };
  });
  const heard = lessons.filter(lesson => lesson.heard).length;
  const restored = lessons.slice(2).filter(item => item.complete).length;
  const teachers = lessons.slice(0, 2).filter(item => item.complete).length;
  const done = lessons.reduce((sum, item) => sum + item.count, 0);
  const total = lessons.reduce((sum, item) => sum + item.total, 0);
  return { durga: progress?.durga, ganesha: progress?.ganeshaLessonStep || 0, ganeshaRound: progress?.ganeshaRound, indraJoined: progress?.indraJoined === true, lessons, heard, restored, teachers, done, total, percent: Math.round(100 * done / total) };
}

function renderSignsProgress(signs) {
  document.getElementById('progressPanelTitle').textContent = 'Раси-таттва';
  document.querySelector('.cabinet-progress-subtitle').textContent = 'Природа знаков зодиака';
  document.getElementById('progressText').textContent =
    'Пройдено уроков: ' + (signs.teachers + signs.restored) + ' из ' + signs.lessons.length +
    ' · лекций прослушано: ' + signs.heard + ' из ' + signs.lessons.length +
    ' · заданий: ' + signs.done + ' из ' + signs.total + ' (' + signs.percent + '%)';
  document.getElementById('progressFill').style.width = signs.percent + '%';
  const list = document.getElementById('planetList');
  list.replaceChildren();
  for (const lesson of signs.lessons) {
    const item = document.createElement('li');
    item.className = 'cabinet-planet-item' + (lesson.complete ? ' is-done' : '');
    const name = document.createElement('span');
    name.textContent = lesson.name;
    if (lesson.heard) {
      const heard = document.createElement('small');
      heard.textContent = 'Лекция прослушана';
      name.append(document.createElement('br'), heard);
    }
    if (lesson.round?.done && lesson.round.step === lesson.count && !lesson.complete) {
      const detail = document.createElement('small');
      detail.textContent = 'Задание ' + (lesson.count + 1) + ' · пройдено ' + lesson.round.done + ' из ' + lesson.round.total;
      name.append(document.createElement('br'), detail);
    }
    const mark = document.createElement('span');
    mark.className = 'cabinet-planet-mark';
    mark.textContent = lesson.complete ? '✓' : lesson.count + '/' + lesson.total;
    item.append(name, mark);
    list.append(item);
  }
  for (const title of ['Уроки Ганеши', 'Экзамен Дурги']) {
    const item = document.createElement('li');
    item.className = 'cabinet-planet-item';
    item.textContent = title;
    if (title === 'Экзамен Дурги' && signs.durga) {
      const {complete,award,attempt}=signs.durga;
      item.append(' · '+complete.length+'/10 · Попытка '+attempt);
      if (award) item.classList.add('is-done');
    }
    if (title === 'Уроки Ганеши' && signs.ganesha !== undefined) {
      const done = signs.ganeshaRound?.done;
      item.append(document.createTextNode(' · ' + signs.ganesha + '/12' + (done ? ' · Тест ' + done + '/3' : '')));
    }
    list.append(item);
  }
}

function renderZodiacGift(award) {
  const gift = document.getElementById('zodiacGift');
  gift.hidden = !award;
  if (!award) { gift.replaceChildren(); return; }
  if (gift.dataset.date === award.date && gift.childElementCount) return;
  gift.dataset.date = award.date;
  gift.className = 'ma-prize';
  gift.innerHTML = `
    <details>
      <summary>
        <img class="ma-badge" alt="Золотой зодиак" src="durga-badge.svg?v=2">
        <strong>Раси-таттва-гья</strong>
        <span>Знающий природу знаков зодиака</span>
        <small>Подарок Шакти и Шивы · <b></b></small>
      </summary>
      <div class="ma-gift-info"><p></p><div></div></div>
    </details>`;
  gift.querySelector('b').textContent = new Date(award.date).toLocaleDateString('ru-RU');
  const info = gift.querySelector('.ma-gift-info');
  info.querySelector('p').textContent = award.blessing;
  info.querySelector('div').textContent = 'Экзамен · '+Number(award.total.toFixed(2))+'% · Попытка '+award.attempt;
  award.scores.forEach((n,i)=>{
    const line=document.createElement('div');
    line.textContent=['Раковина','Лотос','Чакра','Меч','Лук','Булава','Копьё','Трезубец','Петля','Благословение'][i]+' · '+Number(n.toFixed(2))+'/'+[10,12,7,14,14,14,7,12,6,4][i];
    info.append(line);
  });
}

function renderTattvaPath(percent, courseComplete) {
  renderZodiacGift(signsProgress(getUserState().telegramId).durga?.award);
  const state = getUserState();
  const container = document.getElementById('tattvaPath');
  container.innerHTML = TATTVA_BLOCKS.map((block) => {
    if (block.id === 'rashi' && (state.hasSignsAccess || state.activeBlock === 'signs')) {
      const signs = signsProgress(state.telegramId);
      return `
        <div class="tattva-block is-active">
          <span class="tattva-block-sanskrit">${block.sanskrit}</span>
          <strong class="tattva-block-title">${block.title}</strong>
          <span class="tattva-block-subtitle">${block.subtitle}</span>
          <div class="tattva-block-progress"><div class="tattva-block-progress-fill" style="width:${signs.percent}%"></div></div>
          <span class="tattva-block-status">Лекции · ${signs.heard}/${signs.lessons.length}<br>Вводные уроки · ${signs.teachers}/2<br>Залы · ${signs.restored}/12<br>Задания · ${signs.done}/${signs.total} (${signs.percent}%)</span>
        </div>`;
    }
    if (block.locked || (block.id === 'graha' && state.hasPlanetsAccess === false && !courseComplete && !percent)) {
      return `
        <div class="tattva-block is-locked">
          <span class="tattva-block-lock">🔒</span>
          <span class="tattva-block-sanskrit">${block.sanskrit}</span>
          <strong class="tattva-block-title">${block.title}</strong>
          <span class="tattva-block-subtitle">${block.subtitle}</span>
          <span class="tattva-block-status">${block.id === 'bhava' ? 'Откроется позже' : 'Нет доступа'}</span>
        </div>
      `;
    }
    const achievement = courseComplete
      ? `<span class="tattva-block-achievement">🏅 ${block.achievementTitle}<br /><small>${block.achievementSubtitle}</small></span>
         ${
           block.artifactName
             ? `<div class="tattva-block-artifact">
                  <span class="tattva-block-artifact-icon">${block.artifactIcon || ''}</span>
                  <span class="tattva-block-artifact-name">${block.artifactName}</span>
                  <span class="tattva-block-artifact-desc">${block.artifactDescription || ''}</span>
                </div>`
             : ''
         }`
      : `
        <div class="tattva-block-progress"><div class="tattva-block-progress-fill" style="width:${percent}%"></div></div>
        <span class="tattva-block-status">${percent}%</span>
      `;
    return `
      <div class="tattva-block is-active${courseComplete ? ' is-complete' : ''}">
        <span class="tattva-block-sanskrit">${block.sanskrit}</span>
        <strong class="tattva-block-title">${block.title}</strong>
        <span class="tattva-block-subtitle">${block.subtitle}</span>
        ${achievement}
      </div>
    `;
  }).join('');
}

function renderProgress(state) {
  const progressText = document.getElementById('progressText');
  const progressFill = document.getElementById('progressFill');
  // Keep the first block totals for the overview and its certificate.
  const signsActive = state.activeBlock === 'signs';
  const planetList = signsActive ? document.createDocumentFragment() : document.getElementById('planetList');

  const totalTasks =
    CABINET_INTRO_TASK_IDS.length + CABINET_UNLOCK_ORDER.length * CABINET_PLANET_TASK_IDS.length + CABINET_EXAM_ROUND_IDS.length;

  planetList.innerHTML = '';

  const introProgress = (state.taskProgress && state.taskProgress.intro) || {};
  const introDone = CABINET_INTRO_TASK_IDS.filter((taskId) => introProgress[taskId]).length;
  let doneTasks = introDone;
  let donePlanets = 0;
  const introItem = document.createElement('li');
  introItem.className = `cabinet-planet-item${introDone === CABINET_INTRO_TASK_IDS.length ? ' is-done' : ''}`;
  introItem.innerHTML = `
    <span>Введение</span>
    <span class="cabinet-planet-mark">${introDone === CABINET_INTRO_TASK_IDS.length ? '✓' : `${introDone}/${CABINET_INTRO_TASK_IDS.length}`}</span>
  `;
  planetList.appendChild(introItem);

  CABINET_UNLOCK_ORDER.forEach((planetId) => {
    const progress = (state.taskProgress && state.taskProgress[planetId]) || {};
    const completedCount = CABINET_PLANET_TASK_IDS.filter((taskId) => progress[taskId]).length;
    doneTasks += completedCount;
    const isDone = completedCount === CABINET_PLANET_TASK_IDS.length;
    if (isDone) donePlanets += 1;

    const character = getCharacterById(planetId);
    const item = document.createElement('li');
    item.className = `cabinet-planet-item${isDone ? ' is-done' : ''}`;
    item.innerHTML = `
      <span>${character ? character.title : planetId} · ${character ? character.subtitle : ''}</span>
      <span class="cabinet-planet-mark">${isDone ? '✓' : `${completedCount}/${CABINET_PLANET_TASK_IDS.length}`}</span>
    `;
    planetList.appendChild(item);
  });

  const allPlanetsDone = donePlanets === CABINET_UNLOCK_ORDER.length;
  const examProgress = (state.taskProgress && state.taskProgress.relationships) || {};
  const examDone = CABINET_EXAM_ROUND_IDS.filter((taskId) => examProgress[taskId]).length;
  doneTasks += examDone;
  const examComplete = examDone === CABINET_EXAM_ROUND_IDS.length;
  // Раньше строка появлялась только после allPlanetsDone — но задания
  // экзамена уже считаются в totalTasks/doneTasks и прогресс-баре всегда,
  // так что строка должна быть видна всегда же, как "Введение" и планеты.
  const examItem = document.createElement('li');
  examItem.className = `cabinet-planet-item${examComplete ? ' is-done' : ''}`;
  examItem.innerHTML = `
    <span>Экзамен Шивы</span>
    <span class="cabinet-planet-mark">${examComplete ? '✓' : `${examDone}/${CABINET_EXAM_ROUND_IDS.length}`}</span>
  `;
  planetList.appendChild(examItem);

  const percent = Math.round((doneTasks / totalTasks) * 100);
  progressFill.style.width = `${percent}%`;
  // Экзамен Шивы — тоже урок (11-й: Введение + 9 планет + экзамен), и он
  // уже построен и проходится — раньше этот +1 не начислялся, из-за чего
  // "Пройдено уроков" застревало на 10 из 11 даже при 100% заданий.
  const doneLessons =
    donePlanets + (introDone === CABINET_INTRO_TASK_IDS.length ? 1 : 0) + (examComplete ? 1 : 0);
  if (signsActive) renderSignsProgress(signsProgress(state.telegramId));
  else progressText.textContent = `Пройдено уроков: ${doneLessons} из ${GRAHA_TATTVA_LESSON_COUNT} · заданий: ${doneTasks} из ${totalTasks} (${percent}%)`;

  return { courseComplete: allPlanetsDone && examComplete, percent };
}

function renderCertificatePanel(courseComplete, profile) {
  const panel = document.getElementById('certificatePanel');
  const signs = getUserState().activeBlock === 'signs';
  const block = signs ? 'signs' : 'planets';
  if (signs) courseComplete = !!profile?.signs_progress?.durga?.award?.certificateId;
  panel.hidden = !courseComplete;
  if (!courseComplete) {
    panel.innerHTML = '';
    return;
  }

  const emailReady = !!(profile && profile.email && profile.email_verified);

  panel.innerHTML = `
    <h3>Сертификат ${signs ? "«Раси-таттва»" : "«Граха-таттва»"}</h3>
    <p class="cabinet-progress-text">Курс полностью пройден — можно получить сертификат с QR-кодом для проверки подлинности.</p>
    <div class="cabinet-certificate-actions">
      <button type="button" class="btn btn-primary" id="issueCertificateBtn">Получить сертификат</button>
    </div>
    <div class="cabinet-certificate-actions" id="certificateLinks" hidden></div>
  `;

  document.getElementById('issueCertificateBtn').addEventListener('click', async (event) => {
    event.target.disabled = true;
    event.target.textContent = 'Готовим…';
    const result = await issueQuestCertificate(block).catch(() => ({ ok: false }));
    if (!result.ok) {
      event.target.disabled = false;
      event.target.textContent = 'Не удалось получить. Повторить';
      return;
    }
    const links = document.getElementById('certificateLinks');
    links.hidden = false;
    links.innerHTML = `
      <a class="btn btn-secondary" href="${MOKSHA_CONFIG.questApiBaseUrl}/api/certificate/${result.id}/pdf" target="_blank" rel="noopener">Скачать PDF</a>
      <a class="btn btn-secondary" href="verify.html?id=${result.id}" target="_blank" rel="noopener">Страница проверки</a>
      ${emailReady ? '<button type="button" class="btn btn-secondary" id="emailCertificateBtn">Отправить на почту</button>' : ''}
    `;
    event.target.hidden = true;
    if (!emailReady) links.insertAdjacentHTML('beforeend','<a href="#emailPanel">Подтвердить почту для отправки</a>');

    if (emailReady) {
      document.getElementById('emailCertificateBtn').addEventListener('click', async (sendEvent) => {
        sendEvent.target.disabled = true;
        sendEvent.target.textContent = 'Отправляем…';
        const sendResult = await emailCertificate(block).catch(() => ({ ok: false }));
        sendEvent.target.textContent = sendResult.ok ? 'Отправлено ✓' : 'Не удалось отправить';
        if (!sendResult.ok) sendEvent.target.disabled = false;
      });
    }
  });
}

function renderEmailPanel(profile) {
  const panel = document.getElementById('emailPanel');
  const email = profile && profile.email;
  const verified = !!(profile && profile.email_verified);

  if (verified) {
    panel.innerHTML = `
      <h3>Почта</h3>
      <p class="cabinet-progress-text">${email} — <strong class="cabinet-email-verified">подтверждена ✓</strong></p>
    `;
    return;
  }

  panel.innerHTML = `
    <h3>Почта</h3>
    <p class="cabinet-progress-text">Подтверди почту, чтобы получать диплом и уведомления на неё.</p>
    <div class="registration-actions cabinet-email-form">
      <input type="email" id="emailInput" placeholder="you@example.com" value="${email || ''}" />
      <button type="button" class="btn btn-primary" id="confirmEmailBtn">Подтвердить почту</button>
    </div>
    <p class="cabinet-progress-text" id="emailStatus" hidden></p>
  `;

  document.getElementById('confirmEmailBtn').addEventListener('click', async (event) => {
    const input = document.getElementById('emailInput');
    const value = input.value.trim();
    const status = document.getElementById('emailStatus');
    if (!value) return;

    event.target.disabled = true;
    event.target.textContent = 'Отправляем…';
    try {
      if (value !== email) await saveQuestProfile({ email: value });
      const result = await sendEmailVerification();
      status.hidden = false;
      status.textContent = result.ok
        ? 'Письмо отправлено — перейди по ссылке из письма, чтобы подтвердить.'
        : 'Не удалось отправить письмо. Попробуй ещё раз чуть позже.';
    } finally {
      event.target.disabled = false;
      event.target.textContent = 'Подтвердить почту';
    }
  });
}

function renderCurrentCharacter(state) {
  const block = document.getElementById('currentCharacterBlock');
  if (state.activeBlock === 'signs') {
    const { indraJoined } = signsProgress(state.telegramId);
    block.innerHTML = indraJoined ? `
      <img src="assets/signs/characters/indra-idle.webp" alt="Индра" />
      <div>
        <strong>Индра</strong> — Царь Небес<br />
        <span class="cabinet-progress-text">Индра помогает тебе восстанавливать обитель.</span>
      </div>
    ` : `
      <img src="assets/prologue/shiva.webp" alt="Шива" />
      <div>
        <strong>Шива</strong> — твой проводник<br />
        <span class="cabinet-progress-text">Шива сопровождает тебя до встречи с Индрой.</span>
      </div>
    `;
    return;
  }
  const character = state.character ? getCharacterById(state.character.patronPlanet) : null;
  if (!character) {
    block.innerHTML = '<p>Покровитель ещё не выбран.</p>';
    return;
  }
  block.innerHTML = `
    <img src="${character.file}" alt="${character.title}" />
    <div>
      <strong>${character.title}</strong> — ${character.subtitle}<br />
      <span class="cabinet-progress-text">${character.epithet}</span>
    </div>
  `;
}

function renderCharacterGrid(currentPlanetId, onPick) {
  const grid = document.getElementById('characterGrid');
  grid.innerHTML = '';
  MOKSHA_CHARACTERS.forEach((character) => {
    const option = document.createElement('button');
    option.type = 'button';
    option.className = `cabinet-character-option${character.id === currentPlanetId ? ' is-current' : ''}`;
    option.innerHTML = `<img src="${character.file}" alt="${character.title}" /><span>${character.title}</span>`;
    option.addEventListener('click', () => {
      // Видимая подсветка того, что реально выбрано сейчас — иначе на
      // телефоне непонятно, среагировал ли тап вообще.
      grid.querySelectorAll('.cabinet-character-option').forEach((el) => el.classList.remove('is-selected'));
      option.classList.add('is-selected');
      onPick(character.id);
    });
    grid.appendChild(option);
  });
}

function renderCharacterPreview(candidateId, currentPlanetId, onConfirm) {
  const preview = document.getElementById('characterPreview');
  const character = getCharacterById(candidateId);
  if (!character) {
    preview.hidden = true;
    return;
  }

  const reactionPool = (typeof patronReactions !== 'undefined' && patronReactions[candidateId]) || null;
  const otherIds = CABINET_UNLOCK_ORDER.filter((id) => id !== candidateId).slice(0, 2);
  const reactionLines = reactionPool
    ? otherIds.map((id) => {
        const other = getCharacterById(id);
        return `«${reactionPool[id]}» — про ${other ? other.title : id}`;
      })
    : [];

  preview.hidden = false;
  preview.innerHTML = `
    <strong>${character.title}, ${character.epithet}</strong>
    <span>${character.description}</span>
    <div class="cabinet-character-preview-reactions">${reactionLines.map((line) => `<p>${line}</p>`).join('')}</div>
    <button type="button" class="btn btn-primary" id="confirmCharacterBtn">
      ${candidateId === currentPlanetId ? 'Уже твой покровитель' : 'Выбрать этого покровителя'}
    </button>
  `;

  if (candidateId !== currentPlanetId) {
    document.getElementById('confirmCharacterBtn').addEventListener('click', () => onConfirm(candidateId));
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  let state = getUserState();
  if (!state.telegramId) {
    window.location.href = 'login.html';
    return;
  }

  if (!isLocalDevHost()) {
    const panel = document.getElementById('courseAccessPanel');
    const status = document.getElementById('courseAccessStatus');
    panel.hidden = false;
    status.textContent = 'Проверяем доступ к блокам…';
    try {
      const access = await checkSubscription();
      const { hasPlanetsAccess, hasSignsAccess } = access;
      if (String(access.telegramId) !== String(state.telegramId) || (!hasPlanetsAccess && !hasSignsAccess)) {
        location.replace('checking.html');
        return;
      }
      const activeBlock = hasSignsAccess && (!hasPlanetsAccess || state.activeBlock === 'signs') ? 'signs' : 'planets';
      state = setUserState({ hasPlanetsAccess, hasSignsAccess, activeBlock });
      document.getElementById('planetsCourseLink').hidden = !hasPlanetsAccess;
      document.getElementById('signsCourseLink').hidden = !hasSignsAccess;
      status.textContent = access.unavailableBlocks?.length ? 'Участие в одном из чатов сейчас не удалось проверить.' : '';
    } catch (error) {
      if (error.status === 401) location.replace('login.html');
      status.textContent = 'Не удалось проверить доступ. Обнови страницу.';
      document.querySelectorAll('[data-return-to-course]').forEach(link => link.href = 'checking.html');
      return;
    }
  }
  let progressState = state;
  if (!isLocalDevHost() && state.hasSignsAccess) {
    const sync = createSignsSync(state.telegramId, () => {
      const result = renderProgress(progressState);
      renderTattvaPath(result.percent, result.courseComplete);
      if (state.activeBlock === 'signs') renderCurrentCharacter(state);
    });
    sync.sync();
  }
  const currentBlock = state.activeBlock === 'signs' ? 'signs' : 'planets';
  document.querySelectorAll('[data-return-to-course]').forEach(link => {
    link.href = currentBlock === 'signs' ? 'signs-preview.html' : 'village.html';
  });
  document.getElementById(currentBlock === 'signs' ? 'signsCourseLink' : 'planetsCourseLink')
    .setAttribute('aria-current', 'true');


  const greeting = document.getElementById('cabinetGreeting');
  const { courseComplete, percent } = renderProgress(state);
  renderTattvaPath(percent, courseComplete);
  renderCurrentCharacter(state);
  document.querySelector('.cabinet-layout').hidden = false;
  renderCertificatePanel(courseComplete);

  fetchQuestProfile()
    .then((profile) => {
      if (profile && (profile.first_name || profile.last_name)) {
        greeting.textContent = `Привет, ${[profile.first_name, profile.last_name].filter(Boolean).join(' ')}!`;
      } else {
        greeting.textContent = 'Твой прогресс и покровитель';
      }
      if (profile) {
        const serverState = {
          ...state,
          taskProgress: Object.keys(profile.task_progress || {}).length ? profile.task_progress : state.taskProgress,
          stepProgress: Object.keys(profile.step_progress || {}).length ? profile.step_progress : state.stepProgress,
        };
        progressState = serverState;
        const result = renderProgress(serverState);
        renderTattvaPath(result.percent, result.courseComplete);
        renderCertificatePanel(result.courseComplete, profile);
        if(location.hash === '#certificatePanel')document.getElementById('certificatePanel').scrollIntoView();
      } else {
        renderCertificatePanel(courseComplete, profile);
      }
      renderEmailPanel(profile);
    })
    .catch(() => {
      greeting.textContent = 'Твой прогресс и покровитель';
    });

  if (currentBlock === 'signs') return;
  const changeBtn = document.getElementById('changeCharacterBtn');
  changeBtn.hidden = false;
  const grid = document.getElementById('characterGrid');
  const preview = document.getElementById('characterPreview');

  changeBtn.addEventListener('click', () => {
    const opening = grid.hidden;
    grid.hidden = !opening;
    if (!opening) preview.hidden = true;
    if (opening) {
      const currentPlanetId = state.character ? state.character.patronPlanet : null;
      renderCharacterGrid(currentPlanetId, (candidateId) => {
        renderCharacterPreview(candidateId, currentPlanetId, (chosenId) => {
          const updated = setUserState({ character: { patronPlanet: chosenId } });
          saveQuestProfile({ patronPlanet: chosenId }).catch((error) => {
            console.warn('failed to sync patron switch (non-fatal):', error);
          });
          renderCurrentCharacter(updated);
          grid.hidden = true;
          preview.hidden = true;
        });
        // Превью с кнопкой подтверждения рисуется ниже сетки — на телефоне
        // после тапа оно часто оказывается вне видимой области, и кажется,
        // что тап ни на что не повлиял.
        preview.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }
  });
});
