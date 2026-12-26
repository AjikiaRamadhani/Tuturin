const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateAuth(mode, { name, email, password }) {
  if (mode !== 'forgot' && mode !== 'login' && !name.trim()) return 'Nama wajib diisi.';
  if (!email.trim()) return 'Email wajib diisi.';
  if (!EMAIL_RE.test(email.trim())) return 'Format email tidak valid.';
  if (mode === 'forgot') return '';
  if (!password) return 'Password wajib diisi.';
  if (mode === 'register' && password.length < 8) return 'Password minimal 8 karakter.';
  return '';
}
