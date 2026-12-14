// Tema Tuturin: warna, font, dan gaya teks.
// Font Plus Jakarta Sans dimuat pada root Expo Router.

export const colors = {
  // Dasar
  bg: '#F9FAFB',
  card: '#FFFFFF',
  surface: '#FDFCFF',
  surfaceHigh: '#F1F5F9',
  border: '#E2E8F0',
  outline: '#68788F',
  text: '#0B1C30',
  muted: '#38485D',
  ink: '#0B1C30',

  // Merah muda (aksi utama)
  primary: '#BC0B3B',
  primaryLedge: '#85082D',
  coral: '#F43F5E',
  coralDeep: '#BC0B3B',
  coralSoft: '#FFECEC',

  // Hijau teal (struktur, jawaban benar)
  teal: '#006B5F',
  tealSoft: '#E5F8F4',
  mint: '#B4FFF1',
  onMint: '#00201C',

  // Kuning (tips, kata tambahan)
  yellow: '#FBBF24',
  yellowSoft: '#FFEFD4',
  onYellow: '#795900',

  // Umpan balik salah
  bad: '#BA1A1A',
  badBg: '#FCE8E6',

  // Alias lama supaya kode lain tetap kompatibel
  good: '#006B5F',
  goodBg: '#B4FFF1',
  warn: '#795900',
  warnBg: '#FFEFD4',
};

export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
};

export const type = {
  display: { fontFamily: fonts.extrabold, fontSize: 40, lineHeight: 48, letterSpacing: -0.8 },
  h1: { fontFamily: fonts.extrabold, fontSize: 26, lineHeight: 34 },
  h2: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 28 },
  h3: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24 },
  bodyBold: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 24 },
  label: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 18 },
  caption: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16, letterSpacing: 0.3 },
};
