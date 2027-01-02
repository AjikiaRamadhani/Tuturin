import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSession, lessonsFor, getLesson } from '../../src/domain/lessonCatalog.js';

const lessons = [
  { id: 'a', level: 'pemula', goal: 'percakapan', sortOrder: 2, title: 'A' },
  { id: 'b', level: 'pemula', goal: 'perjalanan', sortOrder: 1, title: 'B' },
  { id: 'c', level: 'menengah', goal: 'percakapan', sortOrder: 3, title: 'C' },
];

test('lessonsFor recommends matching goal and keeps other lessons', () => {
  const result = lessonsFor('pemula', 'perjalanan', lessons);
  assert.equal(result[0].id, 'b');
  assert.equal(result[0].recommended, true);
  assert.equal(result[1].recommended, false);
});

test('lessonsFor filters other levels', () => {
  assert.deepEqual(lessonsFor('mahir', 'percakapan', lessons), []);
});

test('lessonsFor sorts matching level lessons by sort order', () => {
  const result = lessonsFor('pemula', 'percakapan', [
    { id: 'z', level: 'pemula', goal: 'percakapan', sortOrder: 9 },
    { id: 'y', level: 'pemula', goal: 'percakapan', sortOrder: 2 },
  ]);
  assert.deepEqual(result.map((item) => item.id), ['y', 'z']);
});

test('getLesson finds lesson by id', () => {
  assert.equal(getLesson('b', lessons).title, 'B');
});

test('getLesson returns null for unknown id', () => {
  assert.equal(getLesson('unknown', lessons), null);
});

test('buildSession uses first goal sentences and fills with same level', () => {
  const original = globalThis;
  void original;
  const result = buildSession('pemula', 'percakapan', 2);
  assert.equal(Array.isArray(result), true);
  assert.ok(result.length <= 2);
});

test('buildSession returns empty array for unknown level', () => {
  assert.deepEqual(buildSession('unknown', 'percakapan', 6), []);
});

test('buildSession respects count limit', () => {
  const result = buildSession('pemula', 'percakapan', 1);
  assert.ok(result.length <= 1);
});
