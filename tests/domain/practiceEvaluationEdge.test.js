import test from 'node:test';
import assert from 'node:assert/strict';
import { alignWords, evaluate, normalizeText } from '../../src/domain/practiceEvaluation.js';

test('normalizeText handles punctuation and apostrophe characters', () => {
  assert.equal(normalizeText("I’m ready—yes!"), "i'm ready yes");
});

test('normalizeText returns empty string for null', () => {
  assert.equal(normalizeText(null), '');
});

test('alignWords returns zero for empty target and transcript', () => {
  assert.equal(alignWords('', '').score, 0);
});

test('alignWords handles extra words on transcript', () => {
  const result = alignWords('Hello.', 'Hello there friend.');
  assert.ok(result.extra.includes('there'));
  assert.ok(result.extra.includes('friend'));
});

test('alignWords marks matching and mismatching words', () => {
  const result = alignWords('I like tea.', 'I like coffee.');
  assert.equal(result.words[0].ok, true);
  assert.equal(result.words[1].ok, true);
  assert.equal(result.words[2].ok, false);
});

test('evaluate returns no grammar issue for correct sentence', () => {
  const result = evaluate('I am ready.', 'I am ready.');
  assert.equal(result.score, 100);
  assert.deepEqual(result.grammar, []);
});

test('evaluate detects 3rd person subject verb agreement', () => {
  const result = evaluate('He goes home.', 'He go home.');
  assert.ok(result.grammar.some((issue) => issue.id === 'sv-3sg'));
});

test('evaluate detects auxiliary verb misuse', () => {
  const result = evaluate('I can go.', 'I can goes.');
  assert.ok(result.grammar.some((issue) => issue.id === 'after-aux'));
});

test('evaluate detects after-to verb misuse', () => {
  const result = evaluate('I want to go.', 'I want to goes.');
  assert.ok(result.grammar.some((issue) => issue.id === 'after-to'));
});

test('evaluate detects be-agreement mistakes', () => {
  assert.ok(evaluate('They are ready.', 'They is ready.').grammar.some((issue) => issue.id === 'be-agreement'));
});

test('evaluate detects misuse of many with countable or uncountable', () => {
  assert.ok(evaluate('I need much water.', 'I need many water.').grammar.some((issue) => issue.id === 'much-many'));
});

test('evaluate handles punctuation without crashing', () => {
  const result = evaluate('Hello there!', 'Hello, there.');
  assert.equal(typeof result.score, 'number');
});
