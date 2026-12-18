const { test } = require('node:test');
const assert = require('node:assert/strict');
const { merge, summarizeSigns, saveSigns } = require('./signs-progress');

test('legacy device upload, new device, stale write and replay', () => {
  const saved = merge({}, { stage: 'aries', indraJoined: true, ariesLessonStep: 2, task_progress: {} });
  assert.deepEqual(saved, { stage: 'aries', indraJoined: true, ariesLessonStep: 2, revision: 1 });
  assert.equal(merge(saved, {}), saved);
  const next = merge(saved, { ...saved, stage: 'map', ariesLessonStep: 5 }, 1);
  assert.equal(merge(next, saved, 1), next);
  const done = merge(next, { ...next, ariesRestored: true, stage: 'indra-taurus' }, 2);
  assert.equal(done.ariesLessonStep, undefined);
  assert.equal(merge(done, next, 2), done);
  assert.equal(merge(done, { ...done, stage: 'map' }, done.revision).stage, 'map');
});
test('different lessons are combined and input is bounded', () => {
  const a = merge({}, {stage:'kailash', kailashLessonStep:11});
  const b = merge(a, {stage:'coast', bhriguFinished:true, varunaLessonStep:3});
  assert.equal(b.kailashLessonStep, undefined);
  assert.equal(b.stage, 'coast');
  assert.equal(merge(b, {stage:'unknown', varunaLessonStep:99, ariesLessonStep:-1}), b);
  const c = merge(b, {piscesRestored:true, geminiLessonStep:4});
  assert.ok(c.piscesRestored && c.bhriguFinished && c.geminiLessonStep===4 && c.varunaLessonStep===3);
});

test('lecture checks survive old clients and do not complete or renumber tasks', () => {
  const saved = merge({}, {stage:'coast', bhriguFinished:true, varunaLessonStep:2});
  const heard = merge(saved, {...saved, varunaLectureHeard:true, kailashLectureHeard:true, ariesLectureHeard:'yes', otherLectureHeard:true}, saved.revision);
  const later = merge(heard, {...saved, varunaLessonStep:3}, saved.revision);
  assert.equal(later.kailashLectureHeard, true);
  assert.equal(later.varunaLectureHeard, true);
  assert.equal(later.varunaLessonStep, 3);
  assert.equal(later.varunaFinished, undefined);
  assert.equal(later.ariesLectureHeard, undefined);
  assert.equal(later.otherLectureHeard, undefined);
});

test('admin overview distinguishes empty records, lectures, steps and restorations', () => {
  assert.equal(summarizeSigns({}), null);
  assert.equal(summarizeSigns({stage: 'shiva'}).doneTasks, 0);
  const result = summarizeSigns({bhriguFinished: true, kailashLessonStep: 3,
    varunaLessonStep: 2, ariesRestored: true, ariesLectureHeard: true});
  assert.equal(result.lessons.length, 14);
  assert.equal(result.totalTasks, 101);
  assert.equal(result.doneTasks, 21);
  assert.equal(result.doneLessons, 2);
  assert.equal(result.heard, 1);
});

test('first save creates a profile only for the authenticated player and keeps previous results', async () => {
  let row;
  const client = {
    release() {},
    async query(sql, args) {
      if (sql.startsWith('INSERT')) {
        assert.equal(args[0], '42');
        assert.match(sql, /ON CONFLICT .* DO NOTHING/);
        row ??= { signs_progress: {} };
      }
      if (sql.startsWith('SELECT')) return { rows: row ? [row] : [] };
      if (sql.startsWith('UPDATE')) row.signs_progress = args[1];
    },
  };
  const save = (progress, telegramId = '42') => saveSigns({ connect: async () => client },
    { telegramId: '42', body: { telegramId, progress } }, { json: x => x, sendStatus: x => x });
  assert.equal(await save({ stage: 'map' }, '77'), 403);
  assert.deepEqual(await save({}), {});
  assert.equal(row, undefined);
  await save({ stage: 'kailash', kailashLessonStep: 6 });
  await save({ stage: 'kailash', kailashLessonStep: 2 });
  assert.equal((await save({})).kailashLessonStep, 6);
});
