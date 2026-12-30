import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAuth } from '../../src/screens/auth/authValidation.js';

test('validateAuth rejects empty login fields', () => {
  assert.equal(validateAuth('login', { name: '', email: '', password: '' }), 'Email wajib diisi.');
  assert.equal(validateAuth('login', { name: '', email: 'pelajar@tuturin.id', password: '' }), 'Password wajib diisi.');
});

test('validateAuth requires a name for registration', () => {
  assert.equal(
    validateAuth('register', { name: '   ', email: 'pelajar@tuturin.id', password: 'password123' }),
    'Nama wajib diisi.'
  );
});

test('validateAuth validates email format and registration password', () => {
  assert.equal(validateAuth('login', { name: '', email: 'bukan-email', password: 'password123' }), 'Format email tidak valid.');
  assert.equal(
    validateAuth('register', { name: 'Pelajar', email: 'pelajar@tuturin.id', password: 'pendek' }),
    'Password minimal 8 karakter.'
  );
});

test('validateAuth accepts valid login and reset flows', () => {
  assert.equal(validateAuth('login', { name: '', email: 'pelajar@tuturin.id', password: 'password123' }), '');
  assert.equal(validateAuth('forgot', { name: '', email: 'pelajar@tuturin.id', password: '' }), '');
  assert.equal(validateAuth('register', { name: 'Pelajar', email: 'pelajar@tuturin.id', password: 'password123' }), '');
});
