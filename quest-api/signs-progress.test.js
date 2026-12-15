const { test } = require('node:test');
const assert = require('node:assert/strict');
const { merge } = require('./signs-progress');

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
