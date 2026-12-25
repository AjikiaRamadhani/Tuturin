// ---------- Ringkasan pelajaran ----------

export function mastery(bestScores) {
  if (!bestScores || bestScores.length === 0) return 0;
  const sum = bestScores.reduce((a, b) => a + b, 0);
  return Math.round(sum / bestScores.length);
}

export function formatDuration(seconds) {
  const s = Math.max(0, Math.round(seconds || 0));
  if (s < 60) return `${s} dtk`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  return r === 0 ? `${m} mnt` : `${m} mnt ${r} dtk`;
}

// ---------- Tanggal, progres, streak ----------

export function dateKey(d = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function previousDateKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return dateKey(new Date(y, m - 1, d - 1));
}

// streak = { last: 'YYYY-MM-DD' | null, count: number }
export function nextStreak(streak, today) {
  const cur = streak || { last: null, count: 0 };
  if (cur.last === today) return cur;
  if (cur.last === previousDateKey(today)) return { last: today, count: cur.count + 1 };
  return { last: today, count: 1 };
}

// Streak yang ditampilkan: 0 kalau sudah lewat dari kemarin.
export function activeStreak(streak, today) {
  if (!streak || !streak.last) return 0;
  if (streak.last === today || streak.last === previousDateKey(today)) return streak.count;
  return 0;
}

// Progres hari ini: { date, completed: [lessonId] }
export function freshProgress(today) {
  return { date: today, completed: [] };
}

export function normalizeProgress(saved, today) {
  if (!saved || saved.date !== today || !Array.isArray(saved.completed)) return freshProgress(today);
  return { date: today, completed: [...new Set(saved.completed)] };
}

export function normalizePrefs(saved) {
  if (!saved || !saved.level || !saved.goal) return null;
  const target = [1, 2, 3].includes(saved.target) ? saved.target : 2;
  return { level: saved.level, goal: saved.goal, target };
}

export function completeLesson(progress, lessonId, today) {
  const base = normalizeProgress(progress, today);
  if (base.completed.includes(lessonId)) return base;
  return { date: today, completed: [...base.completed, lessonId] };
}

// ---------- Kosakata tersimpan ----------

export function toggleVocab(list, item) {
  const cur = Array.isArray(list) ? list : [];
  if (cur.some((v) => v.en === item.en)) return cur.filter((v) => v.en !== item.en);
  return [...cur, { en: item.en, id: item.id }];
}
