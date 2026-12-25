// ---------- Balasan Nala (skrip tetap, bukan AI) ----------
// Dipilih dari skor. Variasi kalimat ditentukan oleh nomor langkah, bukan acak,
// supaya hasil uji selalu sama.

export const MAX_ATTEMPTS = 3;

const PRAISE = [
  'Hebat! Pelafalanmu sangat jelas.',
  'Bagus sekali! Itu hampir sempurna.',
  'Mantap! Kamu terdengar percaya diri.',
  'Luar biasa! Pertahankan ya.',
];
const ENCOURAGE = [
  'Sudah cukup baik. Coba lagi supaya lebih tepat, atau lanjut kalau kamu mau.',
  'Hampir! Beberapa kata masih perlu dilatih.',
  'Bagus, tinggal sedikit lagi. Mau coba sekali lagi?',
  'Lumayan! Perhatikan kata yang ditandai merah.',
];
const REPEAT = [
  'Hmm, aku belum menangkap kalimatnya. Coba ucapkan sekali lagi pelan-pelan.',
  'Belum cocok dengan kalimat target. Yuk ulangi, dengarkan dulu terjemahannya.',
  'Masih jauh dari kalimat target. Ulangi lagi ya, kamu pasti bisa.',
  'Belum tepat. Coba lagi dengan lebih pelan dan jelas.',
];

// attempts = jumlah percobaan pada langkah ini (termasuk yang barusan).
// Hasil: { kind, text, canRetry, canContinue }
export function nalaReply(score, attempts, stepIndex) {
  const i = Math.abs(stepIndex || 0) % 4;
  if (score >= 90) {
    return { kind: 'great', text: PRAISE[i], canRetry: false, canContinue: true };
  }
  if (score >= 60) {
    return { kind: 'ok', text: ENCOURAGE[i], canRetry: true, canContinue: true };
  }
  const forced = attempts >= MAX_ATTEMPTS;
  return {
    kind: 'retry',
    text: forced ? 'Tidak apa-apa, kita lanjut dulu ya. Nanti bisa diulang lagi.' : REPEAT[i],
    canRetry: true,
    canContinue: forced,
  };
}

export function nalaIntro(step, index, total, tutorName = 'Nala') {
  const opening = index === 0 ? `Hai, aku ${tutorName}! Yuk mulai. ` : '';
  return `${opening}Langkah ${index + 1} dari ${total}. Ucapkan: "${step.en}" Artinya: ${step.id}`;
}

export function hintFor(step) {
  const words = step.en.split(' ');
  const start = words.slice(0, 2).join(' ');
  return `Artinya: ${step.id}\nMulai dengan: "${start}"`;
}
