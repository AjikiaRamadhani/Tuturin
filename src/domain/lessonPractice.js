import { nalaIntro } from './logic.js';

export function exerciseTypeFor(index) {
  if (index % 6 === 1) return 'choose';
  if (index % 6 === 3) return 'order';
  if (index % 6 === 5) return 'type';
  return 'speak';
}

export function promptForStep(step, index, total) {
  const type = exerciseTypeFor(index);
  if (type === 'choose') return `Langkah ${index + 1} dari ${total}. Pilih kalimat bahasa Inggris yang sesuai dengan arti: "${step.id}"`;
  if (type === 'order') return `Langkah ${index + 1} dari ${total}. Susun kata-kata untuk membentuk kalimat yang berarti: "${step.id}"`;
  if (type === 'type') return `Langkah ${index + 1} dari ${total}. Ketik kalimat bahasa Inggris yang berarti: "${step.id}"`;
  return nalaIntro(step, index, total);
}

export function choiceOptions(steps, index, answer) {
  const alternatives = [...new Set(steps.map((item) => item.en).filter((phrase) => phrase !== answer))];
  const distractors = Array.from({ length: Math.min(3, alternatives.length) }, (_, offset) => alternatives[(index + offset) % alternatives.length]);
  const options = [answer, ...distractors];
  const shift = index % options.length;
  return [...options.slice(shift), ...options.slice(0, shift)];
}

export function wordTiles(sentence, index) {
  const words = sentence.split(/\s+/).map((word, id) => ({ id, word }));
  const shift = words.length ? (index + 2) % words.length : 0;
  return [...words.slice(shift), ...words.slice(0, shift)].reverse();
}
