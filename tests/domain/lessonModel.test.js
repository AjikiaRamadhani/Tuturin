import test from 'node:test';
import assert from 'node:assert/strict';
import {
  lessonToDatabasePayload,
  lessonToFormValues,
  normalizeLesson,
  parseLessonDraft,
} from '../../src/domain/lessonModel.js';

const validForm = {
  id: 'pemula-kafe',
  title: 'Memesan di kafe',
  level: 'pemula',
  goal: 'perjalanan',
  minutes: 6,
  objectives: 'Memesan minuman\nMeminta menu',
  steps: 'Can I see the menu? | Boleh saya melihat menunya?\nI would like tea. | Saya ingin teh.',
  explanation: 'Belajar memesan dengan sopan.',
  vocabulary: 'menu | daftar makanan | Can I see the menu?',
  dialogue: 'A | Good morning. | Selamat pagi.',
};

test('parseLessonDraft returns a canonical lesson from a valid form', () => {
  const result = parseLessonDraft(validForm, { sortOrder: 7 });

  assert.equal(result.error, '');
  assert.deepEqual(result.lesson.steps[0], { en: 'Can I see the menu?', id: 'Boleh saya melihat menunya?' });
  assert.deepEqual(result.lesson.objectives, ['Memesan minuman', 'Meminta menu']);
  assert.equal(result.lesson.sortOrder, 7);
  assert.deepEqual(result.lesson.content.vocabulary[0], {
    word: 'menu', meaning: 'daftar makanan', example: 'Can I see the menu?',
  });
});

test('parseLessonDraft rejects invalid IDs and unsupported levels', () => {
  assert.match(parseLessonDraft({ ...validForm, id: 'Pemula Kafe' }).error, /ID pelajaran/);
  assert.match(parseLessonDraft({ ...validForm, level: 'expert' }).error, /tingkat kesulitan/);
});

test('parseLessonDraft requires an active goal and database-safe duration/objective counts', () => {
  const options = { activeGoals: [{ id: 'karier' }] };
  assert.match(parseLessonDraft(validForm, options).error, /tujuan belajar yang masih aktif/);
  assert.match(parseLessonDraft({ ...validForm, minutes: 0 }).error, /1 sampai 60 menit/);
  assert.match(parseLessonDraft({ ...validForm, objectives: '1\n2\n3\n4\n5\n6' }).error, /1 sampai 5 tujuan/);
});

test('parseLessonDraft identifies malformed lesson, vocabulary, and dialogue rows', () => {
  assert.match(parseLessonDraft({ ...validForm, steps: 'Missing translation' }).error, /Langkah latihan baris 1/);
  assert.match(parseLessonDraft({ ...validForm, vocabulary: 'menu | daftar' }).error, /Kosakata baris 1/);
  assert.match(parseLessonDraft({ ...validForm, dialogue: 'A | Hello' }).error, /Dialog baris 1/);
});

test('normalizeLesson maps Supabase rows and sorts nested steps by position', () => {
  const lesson = normalizeLesson({
    id: 'pemula-kafe',
    level: 'pemula',
    goal: 'perjalanan',
    title: 'Memesan di kafe',
    minutes: 6,
    objectives: ['Memesan minuman'],
    content: JSON.stringify({ explanation: 'Ringkas', vocabulary: [{ word: 'menu', meaning: 'daftar', example: 'The menu.' }] }),
    published: true,
    sort_order: 3,
    lesson_steps: [
      { position: 1, en: 'I would like tea.', id_text: 'Saya ingin teh.' },
      { position: 0, en: 'Can I see the menu?', id_text: 'Boleh saya melihat menunya?' },
    ],
  });

  assert.equal(lesson.sortOrder, 3);
  assert.equal(lesson.published, true);
  assert.equal(lesson.content.explanation, 'Ringkas');
  assert.equal(lesson.steps[0].en, 'Can I see the menu?');
});

test('form values and database payload preserve the canonical lesson shape', () => {
  const parsed = parseLessonDraft(validForm, { sortOrder: 4 });
  const form = lessonToFormValues(parsed.lesson);
  const payload = lessonToDatabasePayload(parsed.lesson);

  assert.equal(form.steps, validForm.steps);
  assert.equal(form.dialogue, validForm.dialogue);
  assert.equal(payload.sort_order, 4);
  assert.equal('sortOrder' in payload, false);
  assert.equal(payload.steps[0].id, 'Boleh saya melihat menunya?');
});

test('admin draft accepts valid lesson with optional vocabulary and dialogue omitted', () => {
  const result = parseLessonDraft({
    ...validForm,
    vocabulary: '',
    dialogue: '',
  }, { sortOrder: 5 });

  assert.equal(result.error, '');
  assert.equal(result.lesson.published, false);
  assert.deepEqual(result.lesson.content.vocabulary, []);
  assert.deepEqual(result.lesson.content.dialogue, []);
});

test('admin draft rejects missing title and malformed step rows', () => {
  const missingTitle = parseLessonDraft({ ...validForm, title: '' });
  const malformedStep = parseLessonDraft({ ...validForm, steps: 'Hello only' });

  assert.equal(missingTitle.lesson, null);
  assert.match(missingTitle.error, /Judul pelajaran/);
  assert.equal(malformedStep.lesson, null);
  assert.match(malformedStep.error, /Langkah latihan baris 1/);
});
