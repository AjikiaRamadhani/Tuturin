import { GOALS, LEVELS } from '../data.js';

function asObject(value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value;
  if (typeof value !== 'string') return {};
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function nonEmptyStrings(value) {
  return Array.isArray(value) ? value.filter((item) => typeof item === 'string').map((item) => item.trim()).filter(Boolean) : [];
}

function normalizeVocabulary(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item) => item && typeof item === 'object')
    .map((item) => ({ word: String(item.word || '').trim(), meaning: String(item.meaning || item.translation || '').trim(), example: String(item.example || '').trim() }))
    .filter((item) => item.word && item.meaning && item.example);
}

function normalizeDialogue(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item) => item && typeof item === 'object')
    .map((item) => ({ speaker: String(item.speaker || '').trim(), en: String(item.en || '').trim(), id: String(item.id || item.id_text || '').trim() }))
    .filter((item) => item.speaker && item.en && item.id);
}

export function normalizeLessonContent(value) {
  const content = asObject(value);
  return {
    ...content,
    explanation: typeof content.explanation === 'string' ? content.explanation : '',
    vocabulary: normalizeVocabulary(content.vocabulary),
    dialogue: normalizeDialogue(content.dialogue),
  };
}

export function normalizeLesson(row = {}) {
  const rawSteps = Array.isArray(row.lesson_steps) ? row.lesson_steps : Array.isArray(row.steps) ? row.steps : [];
  const steps = [...rawSteps]
    .sort((left, right) => (left.position ?? 0) - (right.position ?? 0))
    .map((step) => ({ en: String(step.en || '').trim(), id: String(step.id ?? step.id_text ?? '').trim() }))
    .filter((step) => step.en && step.id);

  return {
    id: String(row.id || ''),
    level: String(row.level || ''),
    goal: String(row.goal || ''),
    title: String(row.title || ''),
    minutes: Number(row.minutes) || 4,
    objectives: nonEmptyStrings(row.objectives),
    content: normalizeLessonContent(row.content),
    published: Boolean(row.published),
    sortOrder: Number(row.sortOrder ?? row.sort_order) || 0,
    steps,
  };
}

export function lessonToFormValues(lesson = {}) {
  const normalized = normalizeLesson(lesson);
  return {
    id: normalized.id,
    title: normalized.title,
    minutes: normalized.minutes,
    level: normalized.level || LEVELS[0].id,
    goal: normalized.goal || GOALS[0].id,
    objectives: normalized.objectives.join('\n'),
    steps: normalized.steps.map((step) => `${step.en} | ${step.id}`).join('\n'),
    explanation: normalized.content.explanation,
    vocabulary: normalized.content.vocabulary.map((item) => `${item.word} | ${item.meaning} | ${item.example}`).join('\n'),
    dialogue: normalized.content.dialogue.map((item) => `${item.speaker} | ${item.en} | ${item.id}`).join('\n'),
  };
}

function parseDelimitedRows(value, columns, label, { optional = false } = {}) {
  const lines = String(value || '').split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (optional && lines.length === 0) return { rows: [], error: '' };
  const rows = [];
  for (let index = 0; index < lines.length; index += 1) {
    const parts = lines[index].split('|').map((part) => part.trim());
    if (parts.length !== columns || parts.some((part) => !part)) {
      return { rows: [], error: `${label} baris ${index + 1} harus berisi ${columns} bagian yang dipisahkan tanda |.` };
    }
    rows.push(parts);
  }
  return { rows, error: '' };
}

export function parseLessonDraft(form, { sortOrder = 0, activeGoals = GOALS } = {}) {
  const id = String(form.id || '').trim();
  const title = String(form.title || '').trim();
  const level = String(form.level || '').trim();
  const goal = String(form.goal || '').trim();
  const minutes = Number(form.minutes);
  const objectives = String(form.objectives || '').split(/\r?\n/).map((item) => item.trim()).filter(Boolean);

  if (!/^[a-z0-9-]{1,120}$/.test(id)) return { lesson: null, error: 'ID pelajaran harus berisi huruf kecil, angka, atau tanda hubung.' };
  if (!title) return { lesson: null, error: 'Judul pelajaran wajib diisi.' };
  if (!LEVELS.some((item) => item.id === level)) return { lesson: null, error: 'Pilih tingkat kesulitan yang tersedia.' };
  if (!activeGoals.some((item) => item.id === goal)) return { lesson: null, error: 'Pilih tujuan belajar yang masih aktif.' };
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 60) return { lesson: null, error: 'Durasi pelajaran harus berupa angka 1 sampai 60 menit.' };
  if (objectives.length < 1 || objectives.length > 5) return { lesson: null, error: 'Isi 1 sampai 5 tujuan latihan, satu per baris.' };

  const parsedSteps = parseDelimitedRows(form.steps, 2, 'Langkah latihan');
  if (parsedSteps.error) return { lesson: null, error: parsedSteps.error };
  if (!parsedSteps.rows.length) return { lesson: null, error: 'Pelajaran harus memiliki minimal satu langkah latihan.' };

  const parsedVocabulary = parseDelimitedRows(form.vocabulary, 3, 'Kosakata', { optional: true });
  if (parsedVocabulary.error) return { lesson: null, error: parsedVocabulary.error };
  const parsedDialogue = parseDelimitedRows(form.dialogue, 3, 'Dialog', { optional: true });
  if (parsedDialogue.error) return { lesson: null, error: parsedDialogue.error };

  return {
    lesson: {
      id,
      title,
      level,
      goal,
      minutes,
      objectives,
      content: {
        explanation: String(form.explanation || '').trim(),
        vocabulary: parsedVocabulary.rows.map(([word, meaning, example]) => ({ word, meaning, example })),
        dialogue: parsedDialogue.rows.map(([speaker, en, idText]) => ({ speaker, en, id: idText })),
      },
      published: Boolean(form.published),
      sortOrder: Number(sortOrder) || 0,
      steps: parsedSteps.rows.map(([en, idText]) => ({ en, id: idText })),
    },
    error: '',
  };
}

export function lessonToDatabasePayload(lesson) {
  const { sortOrder, ...normalized } = normalizeLesson(lesson);
  return {
    ...normalized,
    sort_order: sortOrder,
  };
}
