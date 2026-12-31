'use strict';

const signs = 'aries taurus gemini cancer leo virgo libra scorpio sagittarius capricorn aquarius pisces'.split(' ');
const stages = new Set([
  'shiva', 'map', 'kailash', 'shiva-depths', 'coast', 'shiva-indra', 'indra',
  'mangala', 'shukra', 'budha', 'guru', 'shani', ...signs,
  ...signs.slice(1).map(sign => 'indra-' + sign),
]);
const milestones = [
  'bhriguFinished', 'varunaFinished', 'indraJoined', 'ganeshaIntroSeen',
  ...signs.slice(1).map(sign => sign + 'Unlocked'),
  ...signs.map(sign => sign + 'Restored'),
];
const lessons = [
  ['kailash', 'bhriguFinished', 12], ['varuna', 'varunaFinished', 5],
  ...signs.map(sign => [sign, sign + 'Restored', 7]),
];

const tracks = [...lessons, ['ganesha', 'ganeshaFinished', 12]];

function normalize(value) {
  const data = {};
  for (const key of milestones) if (value[key] === true) data[key] = true;
  for (const [name, done, limit] of tracks) {
    const lecture = name + 'LectureHeard';
    if (value[lecture] === true) data[lecture] = true;
    const key = name + 'LessonStep';
    if (!data[done] && Number.isInteger(value[key]) && value[key] > 0 && value[key] <= limit) {
      data[key] = value[key];
    }
    const step = data[key] || 0;
    const round = value[name + 'Round'];
    const total = name === 'ganesha' ? 4 : name === 'varuna' ? [4, 3, 3, 2, 4][step] : name === 'kailash' ? (step === 1 ? 9 : 0) : 3;
    if (!data[done] && step < limit && round?.step === step && round.total === total &&
        Number.isInteger(round.done) && round.done >= 0 && round.done < total &&
        Number.isSafeInteger(round.attempt) && round.attempt >= 0) {
      data[name + 'Round'] = { step, total, done: round.done, attempt: round.attempt };
    }
  }
  return data;
}

// Only a current client can move the resume point. Older devices can
// still contribute newly completed work, never undo a later milestone.
const exam = require('./durga-engine.js');
function merge(current, incoming, revision) {
  const base = mergeLessons(current, incoming, revision);
  if (!exam.ready(base)) return base;
  const old = current.durga;
  let next = old;
  if (incoming.durga?.version > (old?.version || 0)) {
    const value = exam.normalize(incoming.durga);
    if (value && (!old?.award || value.award) && (!old || (value.attempt >= old.attempt &&
        old.complete.every(j => value.complete.includes(j) || (value.attempt > old.attempt && value.j === j))))) {
      if (old?.award) value.award = old.award;
      if (value.award && !value.award.certificateId) {
        value.award = { ...value.award, certificateId: 'signs-' + require('node:crypto').randomUUID() };
      }
      next = value;
    }
  }
  if (!next || base.durga === next) return base;
  return { ...base, durga: next, revision: (current.revision || 0) + 1 };
}
function mergeLessons(current, incoming, revision) {
  const previous = normalize(current);
  const next = normalize(incoming);
  const merged = { ...previous, ...next };
  for (const [name, done] of tracks) {
    const key = name + 'LessonStep';
    if (merged[done]) delete merged[key];
    else if (previous[key]) merged[key] = Math.max(previous[key], next[key] || 0);
    const field = name + 'Round';
    const step = merged[key] || 0;
    const candidates = [previous[field], next[field]].filter(item => item?.step === step);
    if (merged[done] || !candidates.length) delete merged[field];
    else merged[field] = candidates.sort((a, b) => b.attempt - a.attempt || b.done - a.done)[0];
  }
  const covers = data => Object.keys(merged).every(k => merged[k] === data[k] ||
    (k.endsWith('Round') && JSON.stringify(merged[k]) === JSON.stringify(data[k])));
  const version = current.revision || 0;
  const stage = stages.has(incoming.stage) && covers(next) &&
    (!current.stage || !covers(previous) || revision === version)
    ? incoming.stage : current.stage || 'shiva';
  if (stage === current.stage && covers(previous)) return current;
  return { ...merged, stage, revision: version + 1 };
}

async function saveSigns(pool, req, res) {
  const { telegramId, progress, revision } = req.body || {};
  if (String(telegramId) !== req.telegramId) return res.sendStatus(403);
  if (!progress || typeof progress !== 'object' || Array.isArray(progress)) return res.sendStatus(400);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // A signed-in player can reach the map before profile setup (e.g. an admin).
    // Do not create records for a read-only sync with an empty cache.
    const hasProgress = stages.has(progress.stage) || Object.keys(normalize(progress)).length > 0;
    if (hasProgress) {
      await client.query('INSERT INTO users (telegram_id) VALUES ($1) ON CONFLICT (telegram_id) DO NOTHING',
        [req.telegramId]);
    }
    const { rows } = await client.query(
      'SELECT signs_progress FROM users WHERE telegram_id = $1 FOR UPDATE', [req.telegramId]);
    if (!rows.length) {
      await client.query('ROLLBACK');
      if (hasProgress) throw new Error('missing_signs_profile');
      return res.json({});
    }
    const current = rows[0].signs_progress;
    const result = merge(current, progress, revision);
    if (result !== current) {
      await client.query('UPDATE users SET signs_progress = $2, updated_at = NOW() WHERE telegram_id = $1',
        [req.telegramId, result]);
    }
    await client.query('COMMIT');
    return res.json(result);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

function summarizeSigns(value) {
  const progress = normalize(value || {});
  if (!value?.stage && !Object.keys(progress).length) return null;
  const items = lessons.map(([key, flag, total]) => ({
    key, total,
    round: progress[key + "Round"] || null,
    heard: !!progress[key + 'LectureHeard'],
    complete: !!progress[flag],
    done: progress[flag] ? total : progress[key + 'LessonStep'] || 0,
  }));
  return {
    lessons: items,
    ganesha: { done: progress.ganeshaLessonStep || 0, round: progress.ganeshaRound || null },
    heard: items.filter(item => item.heard).length,
    doneLessons: items.filter(item => item.complete).length,
    doneTasks: items.reduce((sum, item) => sum + item.done, 0),
    totalTasks: items.reduce((sum, item) => sum + item.total, 0),
  };
}

module.exports = { merge, saveSigns, summarizeSigns };
