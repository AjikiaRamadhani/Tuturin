import { SENTENCES, LESSONS } from '../data.js';

// ---------- Susun daftar kalimat untuk satu sesi ----------
// Kalimat dari tujuan yang dipilih dulu, sisanya dilengkapi dari tujuan lain di level yang sama.

export function buildSession(levelId, goalId, count) {
  const level = SENTENCES[levelId] || {};
  const first = level[goalId] || [];
  const others = Object.keys(level)
    .filter((g) => g !== goalId)
    .flatMap((g) => level[g]);
  return [...first, ...others].slice(0, count);
}

// ---------- Pelajaran ----------

// Pelajaran untuk satu level dari daftar yang diterbitkan (all). Yang cocok dengan tujuan diberi tanda
// recommended dan ditaruh paling atas; sisanya mengikuti urutan dari daftar (sort_order dari database).
export function lessonsFor(levelId, goalId, all = LESSONS) {
  const list = all.filter((l) => l.level === levelId).map((l) => ({ ...l, recommended: l.goal === goalId }))
    .sort((left, right) => {
      if (left.recommended !== right.recommended) return left.recommended ? -1 : 1;
      return (left.sortOrder ?? Number.MAX_SAFE_INTEGER) - (right.sortOrder ?? Number.MAX_SAFE_INTEGER)
        || String(left.title || '').localeCompare(String(right.title || ''));
    });
  return [...list.filter((l) => l.recommended), ...list.filter((l) => !l.recommended)];
}

export function getLesson(id, all = LESSONS) {
  return all.find((l) => l.id === id) || null;
}
