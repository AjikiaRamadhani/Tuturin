import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function validLesson(value: unknown, goalIds: string[]) {
  if (!value || typeof value !== 'object') return false;
  const lesson = value as Record<string, unknown>;
  const content = lesson.content as Record<string, unknown> | undefined;
  return ['pemula', 'menengah', 'mahir'].includes(String(lesson.level))
    && goalIds.includes(String(lesson.goal))
    && typeof lesson.title === 'string'
    && Array.isArray(lesson.objectives) && lesson.objectives.length >= 1 && lesson.objectives.length <= 5
    && Array.isArray(lesson.steps) && lesson.steps.length >= 6 && lesson.steps.length <= 8
    && lesson.steps.every((step) => step && typeof step.en === 'string' && typeof step.id === 'string')
    && !!content && typeof content.explanation === 'string'
    && Array.isArray(content.vocabulary) && content.vocabulary.length >= 4
    && Array.isArray(content.dialogue) && content.dialogue.length >= 4;
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return json({ error: 'Metode tidak didukung.' }, 405);

  const authorization = request.headers.get('Authorization');
  if (!authorization) return json({ error: 'Silakan masuk sebagai admin.' }, 401);

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const geminiKey = Deno.env.get('GEMINI_API_KEY');
  if (!supabaseUrl || !anonKey || !geminiKey) {
    return json({ error: 'Konfigurasi generator belum lengkap. Periksa secret Supabase.' }, 503);
  }

  const supabase = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return json({ error: 'Sesi login tidak valid. Silakan masuk kembali.' }, 401);

  const { data: profile, error: profileError } = await supabase
    .from('profiles').select('role, active').eq('id', user.id).maybeSingle();
  if (profileError || profile?.role !== 'admin' || !profile.active) {
    return json({ error: 'Hanya admin aktif yang boleh membuat materi.' }, 403);
  }

  let focus = '';
  try {
    const body = await request.json();
    focus = typeof body.focus === 'string' ? body.focus.trim().slice(0, 240) : '';
  } catch {
    return json({ error: 'Permintaan tidak valid.' }, 400);
  }

  const [{ data: existing, error: lessonsError }, { data: goals, error: goalsError }] = await Promise.all([
    supabase.from('lessons').select('id, title, level, goal, objectives').order('sort_order'),
    supabase.from('learning_goals').select('id, label').eq('active', true).order('sort_order'),
  ]);
  if (lessonsError) return json({ error: 'Daftar materi tidak bisa dibaca.' }, 500);
  if (goalsError || !goals?.length) return json({ error: 'Daftar tujuan belajar aktif tidak tersedia.' }, 500);
  const goalIds = goals.map((goal: { id: string }) => goal.id);

  const prompt = `Buat satu pelajaran bahasa Inggris yang utuh untuk aplikasi Tuturin berbahasa Indonesia.
Pilih sendiri topik, level (pemula/menengah/mahir), dan satu tujuan dari daftar tujuan aktif berikut yang paling mengisi celah kurikulum: ${JSON.stringify(goals)}. Gunakan nilai id persis dari daftar. Hindari pengulangan judul, tema, dan frasa dari materi yang sudah ada.
${focus ? `Permintaan fokus admin (jadikan preferensi, tetap jaga kualitas dan hindari duplikasi): ${focus}` : ''}
Materi saat ini: ${JSON.stringify(existing || [])}
Balas hanya JSON dengan bentuk tepat berikut:
{"level":"pemula|menengah|mahir","goal":"id tujuan aktif persis dari daftar di atas","title":"judul Indonesia","minutes":6,"objectives":["tujuan yang terukur"],"content":{"explanation":"penjelasan singkat bahasa Indonesia, maksimal 3 kalimat","vocabulary":[{"word":"English word/phrase","meaning":"arti Indonesia","example":"contoh kalimat Inggris"}],"dialogue":[{"speaker":"A","en":"English line","id":"terjemahan Indonesia"}]},"steps":[{"en":"kalimat latihan Inggris","id":"terjemahan Indonesia"}]}
Buat 4-6 tujuan, 5 kosakata, dialog 4-6 giliran, dan 6 langkah latihan. Pastikan bahasa Inggris alami, terjemahan tepat, variasi kalimat sesuai level, semua kalimat latihan berbeda, dan dialog sesuai topik. Jangan masukkan markdown atau properti lain.`;

  const model = Deno.env.get('GEMINI_MODEL') || 'gemini-3.8-flash';
  const aiResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'x-goog-api-key': geminiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.7,
        maxOutputTokens: 3500,
      },
    }),
  });
  if (!aiResponse.ok) {
    const providerError = await aiResponse.text();
    console.error('Gemini API request failed', aiResponse.status, providerError.slice(0, 1200));
    return json({ error: 'Gemini belum bisa membuat materi. Periksa GEMINI_API_KEY, kelayakan kuota gratis, atau model.', providerStatus: aiResponse.status }, 502);
  }

  const responseBody = await aiResponse.json();
  const outputText = responseBody.candidates?.[0]?.content?.parts
    ?.map((part: { text?: string }) => part.text || '').join('') || '';
  let lesson;
  try {
    lesson = JSON.parse(outputText);
  } catch {
    return json({ error: 'AI memberi format materi yang belum bisa dibaca. Coba lagi.' }, 502);
  }
  if (!validLesson(lesson, goalIds)) return json({ error: 'Struktur materi dari AI belum lengkap. Coba buat ulang.' }, 502);

  return json({ lesson });
});
