import React from 'react';
import { View } from 'react-native';
import { Badge, Button, Card, CardHeader, Chip, T } from '../../components/ui.js';
import { LEVELS } from '../../data.js';
import { colors } from '../../theme.js';
import AdminTextField from './AdminTextField.js';

export default function AdminLessonFormPanel({
  editing,
  aiFocus,
  setAiFocus,
  focusedInput,
  setFocusedInput,
  generatedByAi,
  busy,
  onGenerate,
  lessonId,
  setLessonId,
  title,
  setTitle,
  level,
  setLevel,
  goal,
  setGoal,
  goalCatalog,
  objectives,
  setObjectives,
  explanation,
  setExplanation,
  vocabulary,
  setVocabulary,
  dialogue,
  setDialogue,
  steps,
  setSteps,
  onSave,
  onCancel,
}) {
  return (
    <Card>
      <CardHeader icon={editing ? 'create-outline' : 'add-circle-outline'} title={editing ? 'Ubah pelajaran' : 'Tambah pelajaran'} subtitle="Isi langkah satu per baris: kalimat Inggris | terjemahan Indonesia" />
      {!editing ? (
        <>
          <T v="bodyBold">Buat paket materi dengan AI</T>
          <T v="caption" color={colors.muted} style={{ marginTop: 4 }}>AI memilih topik, level, dan tujuan berdasarkan materi yang sudah ada. Hasilnya tetap draf untuk kamu tinjau.</T>
          <AdminTextField value={aiFocus} onChangeText={setAiFocus} focusKey="ai-focus" focusedInput={focusedInput} onFocusChange={setFocusedInput} placeholder="Opsional: fokus khusus, misalnya wawancara kerja" />
          <View style={{ marginTop: 10, marginBottom: 8 }}>
            <Button testID="admin-generate-lesson" label={busy ? 'AI sedang menyusun materi…' : 'Buat paket materi dengan AI'} icon="sparkles-outline" disabled={busy} onPress={onGenerate} />
          </View>
          <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 12 }} />
        </>
      ) : null}
      {generatedByAi ? <Badge label="DRAF AI · PERIKSA SEBELUM TERBIT" tone="yellow" icon="sparkles-outline" /> : null}
      <AdminTextField label="ID pelajaran" testID="admin-lesson-id" value={lessonId} onChangeText={setLessonId} focusKey="id" focusedInput={focusedInput} onFocusChange={setFocusedInput} placeholder="contoh: pemula-kafe" autoCapitalize="none" editable={!editing} />
      <AdminTextField label="Judul" testID="admin-lesson-title" value={title} onChangeText={setTitle} focusKey="title" focusedInput={focusedInput} onFocusChange={setFocusedInput} placeholder="Pesan di kafe" />
      <T v="caption" color={colors.muted} style={{ marginTop: 12 }}>Level</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
        {LEVELS.map((item) => <Chip key={item.id} label={item.label} selected={level === item.id} onPress={() => setLevel(item.id)} />)}
      </View>
      <T v="caption" color={colors.muted} style={{ marginTop: 12 }}>Tujuan</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
        {goalCatalog.filter((item) => item.active || (editing && item.id === goal)).map((item) => <Chip key={item.id} label={item.label} selected={goal === item.id} onPress={() => setGoal(item.id)} />)}
      </View>
      <AdminTextField label="Tujuan latihan (satu per baris)" testID="admin-lesson-objectives" value={objectives} onChangeText={setObjectives} focusKey="objectives" focusedInput={focusedInput} onFocusChange={setFocusedInput} placeholder={'Memesan makanan\nMeminta tagihan'} multiline minHeight={76} />
      <AdminTextField label="Penjelasan materi" testID="admin-lesson-explanation" value={explanation} onChangeText={setExplanation} focusKey="explanation" focusedInput={focusedInput} onFocusChange={setFocusedInput} placeholder="Penjelasan singkat dalam bahasa Indonesia" multiline minHeight={76} />
      <AdminTextField label="Kosakata (satu per baris: Inggris | arti | contoh)" testID="admin-lesson-vocabulary" value={vocabulary} onChangeText={setVocabulary} focusKey="vocabulary" focusedInput={focusedInput} onFocusChange={setFocusedInput} placeholder={'reservation | reservasi | I have a reservation.\nmenu | daftar menu | Can I see the menu?'} multiline minHeight={106} />
      <AdminTextField label="Dialog (satu per baris: pembicara | Inggris | Indonesia)" testID="admin-lesson-dialogue" value={dialogue} onChangeText={setDialogue} focusKey="dialogue" focusedInput={focusedInput} onFocusChange={setFocusedInput} placeholder={'A | Good morning. | Selamat pagi.\nB | I have a reservation. | Saya punya reservasi.'} multiline minHeight={116} />
      <AdminTextField label="Langkah latihan" testID="admin-lesson-steps" value={steps} onChangeText={setSteps} focusKey="steps" focusedInput={focusedInput} onFocusChange={setFocusedInput} placeholder="Can I see the menu? | Boleh saya lihat menunya?" multiline minHeight={110} />
      <View style={{ marginTop: 14 }}>
        <Button testID="admin-lesson-save" label={busy ? 'Menyimpan…' : editing ? 'Simpan perubahan' : 'Simpan sebagai draf'} disabled={busy} onPress={onSave} />
      </View>
      {editing ? <View style={{ marginTop: 8 }}><Button label="Batal mengedit" variant="secondary" onPress={onCancel} /></View> : null}
    </Card>
  );
}
