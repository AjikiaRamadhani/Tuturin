import test from 'node:test';
import assert from 'node:assert/strict';
import { choiceOptions, exerciseTypeFor, promptForStep, wordTiles } from '../../src/domain/lessonPractice.js';

const steps = [
  { en: 'Hello there.', id: 'Halo.' },
  { en: 'Can I see the menu?', id: 'Boleh saya melihat menunya?' },
  { en: 'I would like tea.', id: 'Saya ingin teh.' },
  { en: 'Could you help me?', id: 'Bisakah kamu membantu saya?' },
  { en: 'Thank you very much.', id: 'Terima kasih banyak.' },
  { en: 'Where is the station?', id: 'Di mana stasiunnya?' },
];

test('exerciseTypeFor keeps the expected six-step activity rotation', () => {
  assert.deepEqual(steps.map((_, index) => exerciseTypeFor(index)), ['speak', 'choose', 'speak', 'order', 'speak', 'type']);
});

test('promptForStep names the current step and exercise instruction', () => {
  assert.match(promptForStep(steps[1], 1, steps.length), /Langkah 2 dari 6/);
  assert.match(promptForStep(steps[1], 1, steps.length), /Pilih kalimat bahasa Inggris/);
  assert.match(promptForStep(steps[5], 5, steps.length), /Ketik kalimat bahasa Inggris/);
});

test('choiceOptions includes the answer once and uses distinct distractors', () => {
  const options = choiceOptions(steps, 2, steps[2].en);

  assert.equal(options.filter((option) => option === steps[2].en).length, 1);
  assert.equal(new Set(options).size, options.length);
  assert.ok(options.length <= 4);
});

test('wordTiles preserves every word while changing their order', () => {
  const sentence = 'I would like some tea.';
  const tiles = wordTiles(sentence, 2);

  assert.deepEqual(tiles.map((tile) => tile.word).sort(), sentence.split(' ').sort());
  assert.notDeepEqual(tiles.map((tile) => tile.word), sentence.split(' '));
  assert.equal(new Set(tiles.map((tile) => tile.id)).size, tiles.length);
});
