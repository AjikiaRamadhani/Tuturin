import test from 'node:test';
import assert from 'node:assert/strict';
import { alignWords, checkGrammar, evaluate, normalizeText } from '../../src/domain/practiceEvaluation.js';

test('normalizeText creates a stable comparison text', () => {
  assert.equal(normalizeText("  CAN'T  open-the door! "), "can't open the door");
});

test('alignWords gives perfect score for exact target', () => {
  const result = alignWords('I would like tea.', 'I would like tea.');
  assert.equal(result.score, 100);
  assert.equal(result.extra.length, 0);
  assert.equal(result.words.every((word) => word.ok), true);
});

test('alignWords lowers score for missing or extra words', () => {
  const missing = alignWords('Can I see the menu?', 'Can I see');
  const extra = alignWords('I want tea.', 'I really want tea.');
  assert.ok(missing.score < 100);
  assert.ok(extra.score < 100);
  assert.ok(extra.extra.includes('really'));
});

test('checkGrammar detects subject verb agreement and be agreement', () => {
  assert.ok(checkGrammar('He go to school').some((issue) => issue.id === 'sv-3sg'));
  assert.ok(checkGrammar('They is ready').some((issue) => issue.id === 'be-agreement'));
});

test('evaluate combines speech score and grammar issues', () => {
  const exact = evaluate('I would like tea.', 'I would like tea.');
  const wrong = evaluate('I would like tea.', 'He go');
  assert.equal(exact.score, 100);
  assert.ok(wrong.score < 100);
  assert.ok(wrong.grammar.length > 0);
});
