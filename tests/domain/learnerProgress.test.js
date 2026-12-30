import test from 'node:test';
import assert from 'node:assert/strict';
import {
  completeLesson,
  normalizeProgress,
  nextStreak,
  activeStreak,
  toggleVocab,
  mastery,
  formatDuration,
} from '../../src/domain/learnerProgress.js';

test('normalizeProgress resets stale or malformed progress', () => {
  assert.deepEqual(normalizeProgress({ date: '2026-12-29', completed: ['a'] }, '2026-12-30'), {
    date: '2026-12-30',
    completed: [],
  });
  assert.deepEqual(normalizeProgress({ date: '2026-12-30', completed: ['a', 'a'] }, '2026-12-30'), {
    date: '2026-12-30',
    completed: ['a'],
  });
});

test('completeLesson does not add duplicate lesson completion', () => {
  const progress = { date: '2026-12-30', completed: ['lesson-a'] };
  assert.deepEqual(completeLesson(progress, 'lesson-a', '2026-12-30'), progress);
  assert.deepEqual(completeLesson(progress, 'lesson-b', '2026-12-30'), {
    date: '2026-12-30',
    completed: ['lesson-a', 'lesson-b'],
  });
});

test('streak continues only for consecutive days', () => {
  assert.deepEqual(nextStreak({ last: '2026-12-29', count: 3 }, '2026-12-30'), {
    last: '2026-12-30',
    count: 4,
  });
  assert.deepEqual(nextStreak({ last: '2026-12-28', count: 3 }, '2026-12-30'), {
    last: '2026-12-30',
    count: 1,
  });
  assert.equal(activeStreak({ last: '2026-12-28', count: 2 }, '2026-12-30'), 0);
});

test('toggleVocab adds and removes the same vocabulary item', () => {
  const item = { en: 'I would like tea.', id: 'Saya ingin teh.' };
  const added = toggleVocab([], item);
  assert.deepEqual(added, [item]);
  assert.deepEqual(toggleVocab(added, item), []);
});

test('mastery and duration format results for profile summaries', () => {
  assert.equal(mastery([80, 100, 60]), 80);
  assert.equal(mastery([]), 0);
  assert.equal(formatDuration(45), '45 dtk');
  assert.equal(formatDuration(120), '2 mnt');
  assert.equal(formatDuration(125), '2 mnt 5 dtk');
});
