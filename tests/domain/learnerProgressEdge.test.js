import test from 'node:test';
import assert from 'node:assert/strict';
import { activeStreak, dateKey, previousDateKey, normalizePrefs, freshProgress, mastery } from '../../src/domain/learnerProgress.js';

test('dateKey formats date as YYYY-MM-DD', () => {
  assert.equal(dateKey(new Date(2026, 0, 2)), '2026-01-02');
});

test('previousDateKey crosses month boundary', () => {
  assert.equal(previousDateKey('2026-01-01'), '2025-12-31');
});

test('activeStreak keeps streak on yesterday', () => {
  assert.equal(activeStreak({ last: '2026-12-30', count: 4 }, '2026-12-31'), 4);
});

test('activeStreak resets streak after missed day', () => {
  assert.equal(activeStreak({ last: '2026-12-28', count: 4 }, '2026-12-31'), 0);
});

test('normalizePrefs rejects missing preferences', () => {
  assert.equal(normalizePrefs(null), null);
  assert.equal(normalizePrefs({ level: 'pemula' }), null);
});

test('normalizePrefs normalizes invalid target to default 2', () => {
  assert.deepEqual(normalizePrefs({ level: 'pemula', goal: 'percakapan', target: 9 }), {
    level: 'pemula',
    goal: 'percakapan',
    target: 2,
  });
});

test('freshProgress starts with empty completed list', () => {
  assert.deepEqual(freshProgress('2026-12-31'), { date: '2026-12-31', completed: [] });
});

test('mastery rounds average score', () => {
  assert.equal(mastery([80, 81]), 81);
  assert.equal(mastery([0, 0, 0]), 0);
});
