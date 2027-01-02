import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeLesson, normalizeLessonContent, parseLessonDraft } from '../../src/domain/lessonModel.js';

const base = {
  id: 'uji-draft',
  title: 'Draft Uji',
  level: 'pemula',
  goal: 'percakapan',
  minutes: 5,
  objectives: 'Berlatih',
  steps: 'Hello. | Halo.',
  vocabulary: '',
  dialogue: '',
};

test('normalizeLesson trims and filters empty steps', () => {
  const lesson = normalizeLesson({ id: 'a', lesson_steps: [
    { position: 2, en: '  Bye. ', id_text: ' Sampai jumpa.' },
    { position: 1, en: ' ', id_text: 'Kosong' },
  ] });
  assert.deepEqual(lesson.steps, [{ en: 'Bye.', id: 'Sampai jumpa.' }]);
});

test('normalizeLesson sorts steps by position', () => {
  const lesson = normalizeLesson({ lesson_steps: [
    { position: 2, en: 'B', id_text: '2' },
    { position: 1, en: 'A', id_text: '1' },
  ] });
  assert.deepEqual(lesson.steps.map((step) => step.en), ['A', 'B']);
});

test('normalizeLessonContent parses JSON string', () => {
  const content = normalizeLessonContent(JSON.stringify({ explanation: 'Ringkas', vocabulary: [] }));
  assert.equal(content.explanation, 'Ringkas');
});

test('normalizeLessonContent returns empty defaults for invalid JSON', () => {
  const content = normalizeLessonContent('{bad');
  assert.equal(content.explanation, '');
  assert.deepEqual(content.vocabulary, []);
  assert.deepEqual(content.dialogue, []);
});

test('parseLessonDraft rejects ID longer than 120 characters', () => {
  const result = parseLessonDraft({ ...base, id: 'a'.repeat(121) });
  assert.match(result.error, /ID pelajaran/);
});

test('parseLessonDraft rejects invalid minutes', () => {
  assert.match(parseLessonDraft({ ...base, minutes: 61 }).error, /1 sampai 60/);
  assert.match(parseLessonDraft({ ...base, minutes: 'bukan' }).error, /1 sampai 60/);
});

test('parseLessonDraft rejects more than five objectives', () => {
  const result = parseLessonDraft({ ...base, objectives: '1\n2\n3\n4\n5\n6' });
  assert.match(result.error, /1 sampai 5 tujuan/);
});

test('parseLessonDraft rejects malformed vocabulary and dialogue', () => {
  assert.match(parseLessonDraft({ ...base, vocabulary: 'tea | minuman' }).error, /Kosakata baris 1/);
  assert.match(parseLessonDraft({ ...base, dialogue: 'A | Hello' }).error, /Dialog baris 1/);
});
