'use strict';

// One per-player cache. Only the authenticated API can choose the database row.
function createSignsSync(telegramId, onUpdate) {
  const key = window.MOKSHA_SIGNS_WORLD.storageKey + ':' + telegramId;
  const notice = document.createElement('p');
  notice.hidden = true;
  notice.setAttribute('role', 'status');
  notice.textContent = 'Прогресс пока сохранён на этом устройстве. Повторяем синхронизацию…';
  document.querySelector('#previewRoot, #courseAccessPanel').before(notice);
  let busy = false;
  let retry;
  let delay = 3000;

  function read() {
    try { return JSON.parse(localStorage.getItem(key)) || {}; }
    catch { return {}; }
  }

  // Tabs and offline devices can both add work between request and response.
  function combine(base, other) {
    const result = { ...base };
    for (const [field, value] of Object.entries(other)) {
      if (value === true && /(?:Finished|Restored|Unlocked|Joined|IntroSeen|LectureHeard)$/.test(field)) result[field] = true;
      if (field.endsWith('Round') && value) {
        const prior = result[field];
        if (!prior || value.step > prior.step || (value.step === prior.step &&
            (value.attempt > prior.attempt || (value.attempt === prior.attempt && value.done > prior.done)))) {
          result[field] = value;
        }
      }
      if (field.endsWith('LessonStep') && Number.isInteger(value)) {
        result[field] = Math.max(result[field] || 0, value);
      }
    }
    for (const field of Object.keys(result)) {
      if (!field.endsWith('LessonStep') && !field.endsWith('Round')) continue;
      const lesson = field.replace(/(LessonStep|Round)$/, '');
      if (field.endsWith('Round') && result[field]?.step !== (result[lesson + 'LessonStep'] || 0)) delete result[field];
      const flag = lesson === 'kailash' ? 'bhriguFinished' : lesson === 'varuna' ? 'varunaFinished' : lesson + 'Restored';
      if (result[flag]) delete result[field];
    }
    if(other.durga && (!result.durga || other.durga.version>result.durga.version || (other.durga.award&&!result.durga.award)))result.durga=other.durga;
    return result;
  }

  async function exchange(progress) {
    const options = {
      method: 'POST', keepalive: true, signal: AbortSignal.timeout(9000),
      body: JSON.stringify({ telegramId, progress, revision: progress.pending ? progress.revision : undefined }),
    };
    let response = await questApiFetch('/api/signs-progress', options);
    if (response.status === 401 || response.status === 403) {
      await getQuestToken(true);
      response = await questApiFetch('/api/signs-progress', options);
    }
    if (!response.ok) throw Error('signs_sync_' + response.status);
    return response.json();
  }

  async function sync() {
    if (busy || String(getUserState().telegramId) !== String(telegramId)) return;
    clearTimeout(retry);
    busy = true;
    try {
      const local = read();
      const remote = await exchange(local);
      const latest = read();
      if ((latest.revision || 0) > remote.revision) return;
      const pending = latest.pending && latest.pending !== local.pending;
      const result = pending ? combine({ ...latest, revision: remote.revision }, remote) : remote;
      localStorage.setItem(key, JSON.stringify(result));
      notice.hidden = true;
      delay = 3000;
      onUpdate?.(result);
      if (pending) retry = setTimeout(sync, 0);
    } catch {
      notice.hidden = false;
      retry = setTimeout(sync, delay);
      delay = Math.min(delay * 2, 60000);
    } finally {
      busy = false;
    }
  }

  window.addEventListener('online', sync);
  window.addEventListener('pageshow', event => { if (event.persisted) sync(); });
  window.addEventListener('pagehide', () => {
    const latest = read();
    if (latest.pending) exchange(latest).catch(() => {});
  });
  function save(state) {
    const local = read();
    const next = combine({ ...state, revision: local.revision, pending: crypto.randomUUID() }, local);
    localStorage.setItem(key, JSON.stringify(next));
    sync();
  }
  return { sync, save };
}
