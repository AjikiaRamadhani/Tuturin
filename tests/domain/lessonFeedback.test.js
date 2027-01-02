import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_ATTEMPTS, nalaIntro, nalaReply, hintFor } from '../../src/domain/lessonFeedback.js';

test('nalaReply returns great result at 90 score', () => {
  const result = nalaReply(90, 1, 0);
  assert.equal(result.kind, 'great');
  assert.equal(result.canRetry, false);
  assert.equal(result.canContinue, true);
});

test('nalaReply accepts 100 score', () => {
  assert.equal(nalaReply(100, 1, 2).kind, 'great');
});

test('nalaReply returns ok result from 60 to 89', () => {
  const result = nalaReply(60, 1, 1);
  assert.equal(result.kind, 'ok');
  assert.equal(result.canRetry, true);
  assert.equal(result.canContinue, true);
});

test('nalaReply returns retry result below 60 before limit', () => {
  const result = nalaReply(59, 1, 0);
  assert.equal(result.kind, 'retry');
  assert.equal(result.canContinue, false);
});

test('nalaReply forces continue at maximum attempts', () => {
  const result = nalaReply(20, MAX_ATTEMPTS, 0);
  assert.equal(result.kind, 'retry');
  assert.equal(result.canContinue, true);
  assert.match(result.text, /Tidak apa-apa/);
});

test('nalaIntro includes tutor name and step numbering', () => {
  const text = nalaIntro({ en: 'Hello.', id: 'Halo.' }, 0, 6, 'Nala');
  assert.match(text, /Hai, aku Nala/);
  assert.match(text, /Langkah 1 dari 6/);
  assert.match(text, /Hello/);
});

test('nalaIntro omits opening for later steps', () => {
  const text = nalaIntro({ en: 'Thank you.', id: 'Terima kasih.' }, 2, 6);
  assert.doesNotMatch(text, /Hai, aku/);
  assert.match(text, /Langkah 3 dari 6/);
});

test('hintFor shows meaning and first two words', () => {
  const text = hintFor({ en: 'Where is the station?', id: 'Di mana stasiunnya?' });
  assert.match(text, /Di mana stasiunnya/);
  assert.match(text, /Where is/);
});
