import React, { useCallback, useEffect, useState } from 'react';
import { Alert, TextInput, useWindowDimensions, View } from 'react-native';
import { Screen, Title, Card, CardHeader, Button, Badge, Chip, Icon, T } from '../components/ui.js';
import { GOALS, LEVELS } from '../data.js';
import { colors, fonts } from '../theme.js';

const inputStyle = {
  borderWidth: 1,
  borderColor: colors.border,
  backgroundColor: colors.card,
  borderRadius: 14,
  paddingHorizontal: 14,
  paddingVertical: 12,
  color: colors.text,
  fontFamily: fonts.regular,
  fontSize: 15,
  marginTop: 8,
};

export default function AdminScreen({ profile, lessonsApi, goalsApi, analyticsApi, goals = GOALS, onGoalsChanged, usersApi, onSignOut, onOpenAccount }) {
  const { width } = useWindowDimensions();
  const compact = width < 560;
  const [tab, setTab] = useState('overview');
  const [lessons, setLessons] = useState([]);
  const [users, setUsers] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [goalCatalog, setGoalCatalog] = useState(goals);
  const [goalId, setGoalId] = useState('');
  const [goalLabel, setGoalLabel] = useState('');
  const [editingGoal, setEditingGoal] = useState(null);
  const [editing, setEditing] = useState(null);
  const [title, setTitle] = useState('');
  const [lessonId, setLessonId] = useState('');
  const [minutes, setMinutes] = useState(4);
  const [level, setLevel] = useState('pemula');
  const [goal, setGoal] = useState('percakapan');
  const [objectives, setObjectives] = useState('');
  const [steps, setSteps] = useState('');
  const [aiFocus, setAiFocus] = useState('');
  const [explanation, setExplanation] = useState('');
  const [vocabulary, setVocabulary] = useState('');
  const [dialogue, setDialogue] = useState('');
  const [generatedByAi, setGeneratedByAi] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [focusedInput, setFocusedInput] = useState('');
  const [lessonLevelFilter, setLessonLevelFilter] = useState('all');
  const [lessonGoalFilter, setLessonGoalFilter] = useState('all');

  const refresh = useCallback(async () => {
    setBusy(true);
    setError('');
    try {
      const [nextLessons, nextUsers, nextGoals, nextDashboard] = await Promise.all([
        lessonsApi.listAll(), usersApi.listUsers(), goalsApi.listAll(), analyticsApi.getSummary(),
      ]);
      setLessons(nextLessons);
      setUsers(nextUsers);
      setGoalCatalog(nextGoals);
      setDashboard(nextDashboard);
    } catch (e) {
      setError(e.message || 'Data admin gagal dimuat.');
    } finally {
      setBusy(false);
    }
  }, [lessonsApi, usersApi, goalsApi, analyticsApi]);

  useEffect(() => {
    const timer = setTimeout(refresh, 0);
    return () => clearTimeout(timer);
  }, [refresh]);

  const clearEditor = () => {
    setEditing(null);
    setTitle('');
    setLessonId('');
    setMinutes(4);
    setLevel('pemula');
    setGoal('percakapan');
    setObjectives('');
    setSteps('');
    setExplanation('');
    setVocabulary('');
    setDialogue('');
    setGeneratedByAi(false);
  };

  const clearGoalEditor = () => {
    setEditingGoal(null);
    setGoalId('');
    setGoalLabel('');
  };

  const saveGoal = async () => {
    const id = goalId.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!/^[a-z0-9-]{2,40}$/.test(id) || goalLabel.trim().length < 2 || goalLabel.trim().length > 60) {
      setError('ID harus 2Ã¢â‚¬â€œ40 karakter berupa huruf kecil/angka/tanda hubung. Nama tujuan 2Ã¢â‚¬â€œ60 karakter.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await goalsApi.save({
        id,
        label: goalLabel.trim(),
        icon: editingGoal?.icon || 'flag-outline',
        active: editingGoal?.active ?? true,
        sortOrder: editingGoal?.sortOrder ?? goalCatalog.length + 1,
      });
      setNotice(editingGoal ? 'Tujuan belajar diperbarui.' : 'Tujuan belajar ditambahkan.');
      clearGoalEditor();
      await refresh();
      await onGoalsChanged?.();
    } catch (e) {
      setError(e.message || 'Tujuan belajar gagal disimpan.');
    } finally {
      setBusy(false);
    }
  };

  const toggleGoalActive = async (item) => {
    setBusy(true);
    setError('');
    try {
      await goalsApi.save({ ...item, active: !item.active });
      setNotice(item.active ? 'Tujuan dinonaktifkan. Materi dan progres lama tetap tersimpan.' : 'Tujuan diaktifkan kembali.');
      await refresh();
      await onGoalsChanged?.();
    } catch (e) {
      setError(e.message || 'Status tujuan gagal diperbarui.');
    } finally {
      setBusy(false);
    }
  };

  const editLesson = (lesson) => {
    setEditing(lesson);
    setTitle(lesson.title);
    setLessonId(lesson.id);
    setMinutes(lesson.minutes || 4);
    setLevel(lesson.level);
    setGoal(lesson.goal);
    setObjectives((lesson.objectives || []).join('\n'));
    setSteps((lesson.steps || []).map((step) => `${step.en} | ${step.id}`).join('\n'));
    setExplanation(lesson.content?.explanation || '');
    setVocabulary((lesson.content?.vocabulary || []).map((item) => `${item.word} | ${item.meaning} | ${item.example}`).join('\n'));
    setDialogue((lesson.content?.dialogue || []).map((item) => `${item.speaker} | ${item.en} | ${item.id}`).join('\n'));
    setGeneratedByAi(false);
    setTab('lessons');
  };

  const generateLesson = async () => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result = await lessonsApi.generateDraft(aiFocus);
      const lesson = result.lesson;
      const slug = lesson.title.toLowerCase().normalize('NFD').replace(/[^a-z0-9 -]/g, '')
        .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 36);
      setEditing(null);
      setLessonId(`ai-${slug}-${Date.now().toString().slice(-5)}`);
      setTitle(lesson.title);
      setMinutes(lesson.minutes || 6);
      setLevel(lesson.level);
      setGoal(lesson.goal);
      setObjectives((lesson.objectives || []).join('\n'));
      setSteps((lesson.steps || []).map((step) => `${step.en} | ${step.id}`).join('\n'));
      setExplanation(lesson.content?.explanation || '');
      setVocabulary((lesson.content?.vocabulary || []).map((item) => `${item.word} | ${item.meaning} | ${item.example}`).join('\n'));
      setDialogue((lesson.content?.dialogue || []).map((item) => `${item.speaker} | ${item.en} | ${item.id}`).join('\n'));
      setGeneratedByAi(true);
      setNotice('Draf AI siap. Periksa dan edit semua bagian sebelum disimpan atau diterbitkan.');
    } catch (e) {
      setError(e.message || 'Materi AI gagal dibuat.');
    } finally {
      setBusy(false);
    }
  };

  const saveLesson = async () => {
    const parsedSteps = steps.split('\n').map((line) => line.split('|').map((part) => part.trim()))
      .filter((parts) => parts.length >= 2 && parts[0] && parts[1])
      .map(([en, id]) => ({ en, id }));
    const parsedObjectives = objectives.split('\n').map((item) => item.trim()).filter(Boolean);
    const parsedVocabulary = vocabulary.split('\n').map((line) => line.split('|').map((part) => part.trim()))
      .filter((parts) => parts.length >= 3 && parts[0] && parts[1] && parts[2])
      .map(([word, meaning, example]) => ({ word, meaning, example }));
    const parsedDialogue = dialogue.split('\n').map((line) => line.split('|').map((part) => part.trim()))
      .filter((parts) => parts.length >= 3 && parts[0] && parts[1] && parts[2])
      .map(([speaker, en, id]) => ({ speaker, en, id }));
    if (!title.trim() || !/^[a-z0-9-]+$/.test(lessonId) || !parsedObjectives.length || !parsedSteps.length) {
      setError('Isi judul, ID berupa huruf kecil/angka/tanda hubung, minimal satu tujuan, dan langkah berformat Ã¢â‚¬Å“Inggris | IndonesiaÃ¢â‚¬Â.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await lessonsApi.save({
        id: lessonId,
        title: title.trim(),
        level,
        goal,
        minutes,
        objectives: parsedObjectives,
        content: {
          explanation: explanation.trim(),
          vocabulary: parsedVocabulary,
          dialogue: parsedDialogue,
        },
        published: editing ? editing.published : false,
        sort_order: editing?.sortOrder ?? lessons.length + 1,
        steps: parsedSteps,
      });
      setNotice(editing ? 'Perubahan pelajaran tersimpan.' : 'Pelajaran tersimpan sebagai draf.');
      clearEditor();
      await refresh();
    } catch (e) {
      setError(e.message || 'Pelajaran gagal disimpan.');
    } finally {
      setBusy(false);
    }
  };

  const togglePublished = async (lesson) => {
    setBusy(true);
    setError('');
    try {
      await lessonsApi.save({
        id: lesson.id, title: lesson.title, level: lesson.level, goal: lesson.goal,
        minutes: lesson.minutes, objectives: lesson.objectives, published: !lesson.published,
        sort_order: lesson.sortOrder, steps: lesson.steps, content: lesson.content || {},
      });
      setNotice(lesson.published ? 'Pelajaran disimpan sebagai draf.' : 'Pelajaran diterbitkan.');
      await refresh();
    } catch (e) {
      setError(e.message || 'Status publikasi gagal diubah.');
    } finally {
      setBusy(false);
    }
  };

  const removeLesson = (lesson) => {
    const run = async () => {
      setBusy(true);
      setError('');
      try {
        await lessonsApi.remove(lesson.id);
        setNotice('Pelajaran dihapus.');
        await refresh();
      } catch (e) {
        setError(e.message || 'Pelajaran gagal dihapus.');
      } finally {
        setBusy(false);
      }
    };
    if (typeof window !== 'undefined' && window.confirm) {
      if (window.confirm(`Hapus pelajaran Ã¢â‚¬Å“${lesson.title}Ã¢â‚¬Â?`)) run();
    } else {
      Alert.alert('Hapus pelajaran?', lesson.title, [
        { text: 'Batal', style: 'cancel' },
        { text: 'Hapus', style: 'destructive', onPress: run },
      ]);
    }
  };

  const updateUser = async (user, changes) => {
    setBusy(true);
    setError('');
    try {
      await usersApi.updateUser(user.id, changes);
      setNotice(`Akun ${user.email} diperbarui.`);
      await refresh();
    } catch (e) {
      setError(e.message || 'Perubahan akun gagal disimpan.');
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    setError('');
    try {
      await onSignOut();
    } catch (e) {
      setError(e.message || 'Gagal keluar. Coba lagi.');
    }
  };

  return (
    <Screen contentMaxWidth={width >= 900 ? 1120 : 640}>
      <View style={{ flexDirection: compact ? 'column' : 'row', justifyContent: 'space-between', alignItems: compact ? 'stretch' : 'center', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Badge label="RUANG ADMIN" tone="coral" icon="shield-checkmark-outline" />
          <Title testID="admin-title" style={{ marginTop: 10 }}>Hai, {profile.display_name || 'Admin'}!</Title>
          <T color={colors.muted} style={{ marginTop: 4 }}>{profile.email}</T>
        </View>
        <View style={{ flexDirection: compact ? 'row' : 'column', gap: 8 }}>
          <Button label="Akun" variant="secondary" icon="person-outline" onPress={onOpenAccount} />
          <Button label="Keluar" variant="ghost" icon="log-out-outline" onPress={logout} />
        </View>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 22, marginBottom: 16 }}>
        <Chip testID="admin-tab-overview" label="Ringkasan" selected={tab === 'overview'} onPress={() => setTab('overview')} icon="stats-chart-outline" />
        <Chip testID="admin-tab-create-lesson" label="Buat materi" selected={tab === 'lesson-create'} onPress={() => { setTab('lesson-create'); if (!editing) clearEditor(); }} icon="add-circle-outline" />
        <Chip testID="admin-tab-manage-lessons" label="Manajemen materi" selected={tab === 'lesson-manage'} onPress={() => { setTab('lesson-manage'); setEditing(null); }} icon="library-outline" />
        <Chip testID="admin-tab-goals" label="Tujuan belajar" selected={tab === 'goals'} onPress={() => setTab('goals')} icon="flag-outline" />
        <Chip testID="admin-tab-users" label="Pengguna" selected={tab === 'users'} onPress={() => setTab('users')} icon="people-outline" />
      </View>

      {error ? <Card tone="coralSoft"><T testID="admin-error" color={colors.bad}>{error}</T></Card> : null}
      {notice ? <Card tone="tealSoft"><T color={colors.teal}>{notice}</T></Card> : null}

      {tab === 'overview' ? (
        <>
          <Card>
            <CardHeader testID="admin-overview-heading" icon="stats-chart-outline" title="Ringkasan belajar" subtitle="Gambaran penggunaan dan hasil belajar dari data yang sudah tersimpan." right={<Button label="Muat ulang" variant="secondary" disabled={busy} onPress={refresh} />} />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {[
                { label: 'Pelajar aktif', value: dashboard?.totals?.active_learners ?? 'Ã¢â‚¬â€', icon: 'people-outline', tone: colors.tealSoft },
                { label: 'Materi terbit', value: dashboard?.totals?.published_lessons ?? 'Ã¢â‚¬â€', icon: 'book-outline', tone: colors.coralSoft },
                { label: 'Materi draf', value: dashboard?.totals?.draft_lessons ?? 'Ã¢â‚¬â€', icon: 'document-outline', tone: colors.yellowSoft },
                { label: 'Rata-rata hasil', value: dashboard?.totals?.average_mastery == null ? 'Ã¢â‚¬â€' : `${dashboard.totals.average_mastery}%`, icon: 'trending-up-outline', tone: colors.surface },
              ].map((stat) => (
                <View key={stat.label} style={{ width: compact ? '48%' : '24%', minWidth: 112, flexGrow: 1, padding: 14, borderRadius: 18, backgroundColor: stat.tone }}>
                  <Icon name={stat.icon} size={19} color={colors.teal} />
                  <T v="h2" style={{ marginTop: 6 }}>{stat.value}</T>
                  <T v="caption" color={colors.muted} style={{ marginTop: 2 }}>{stat.label}</T>
                </View>
              ))}
            </View>
            <T v="caption" color={colors.muted} style={{ marginTop: 10 }}>{dashboard?.totals?.completion_records ?? 0} catatan penyelesaian tersimpan.</T>
          </Card>

          <Card>
            <CardHeader icon="people-outline" title="Progres pelajar" subtitle="Maksimal 20 akun, diurutkan dari aktivitas belajar terbaru." />
            {dashboard?.learners?.map((learner) => (
              <View key={learner.id} style={{ paddingVertical: 11, borderTopWidth: 1, borderTopColor: colors.border }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <T v="bodyBold" style={{ flex: 1 }}>{learner.display_name || 'Pelajar'}</T>
                  <Badge label={learner.active ? 'Aktif' : 'Nonaktif'} tone={learner.active ? 'mint' : 'surface'} />
                </View>
                <T v="caption" color={colors.muted} style={{ marginTop: 4 }}>
                  {`${learner.completed_lessons} materi unik selesai Ã‚Â· ${learner.average_mastery == null ? 'belum ada nilai' : `rata-rata ${learner.average_mastery}%`}${learner.last_active ? ` Ã‚Â· terakhir ${new Date(`${learner.last_active}T12:00:00`).toLocaleDateString('id-ID')}` : ' Ã‚Â· belum mulai'}`}
                </T>
              </View>
            ))}
            {!dashboard?.learners?.length ? <T color={colors.muted}>Belum ada akun pelajar.</T> : null}
          </Card>

          <Card>
            <CardHeader icon="analytics-outline" title="Materi yang perlu ditinjau" subtitle="Diurutkan dari rata-rata nilai mastery terendah. Nilai ini berasal dari materi yang sudah diselesaikan." />
            {dashboard?.lessons_to_review?.map((lesson) => (
              <View key={lesson.id} style={{ paddingVertical: 11, borderTopWidth: 1, borderTopColor: colors.border }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <T v="bodyBold" style={{ flex: 1 }}>{lesson.title}</T>
                  <Badge label={`${lesson.average_mastery}%`} tone={lesson.average_mastery < 60 ? 'coral' : 'yellow'} />
                </View>
                <T v="caption" color={colors.muted} style={{ marginTop: 4 }}>{`${lesson.level} Ã‚Â· ${lesson.goal} Ã‚Â· ${lesson.completion_records} catatan penyelesaian`}</T>
              </View>
            ))}
            {!dashboard?.lessons_to_review?.length ? <T color={colors.muted}>Belum ada hasil belajar untuk dibandingkan.</T> : null}
          </Card>

          <Card>
            <CardHeader icon="help-circle-outline" title="Langkah latihan yang sering sulit" subtitle="Rata-rata nilai terbaik per langkah, dari minimal dua sesi belajar." />
            {dashboard?.questions_to_review?.map((question) => (
              <View key={`${question.lesson_id}-${question.position}`} style={{ paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.border }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <T v="bodyBold" style={{ flex: 1 }}>{question.lesson_title} Ã‚Â· Langkah {question.position + 1}</T>
                  <Badge label={`${question.average_score}%`} tone={question.average_score < 60 ? 'coral' : 'yellow'} />
                </View>
                <T style={{ marginTop: 7 }}>{question.en}</T>
                <T v="caption" color={colors.muted} style={{ marginTop: 3 }}>{question.id_text}</T>
                <T v="caption" color={colors.muted} style={{ marginTop: 5 }}>{`${question.responses} sesi tercatat`}</T>
              </View>
            ))}
            {!dashboard?.questions_to_review?.length ? <T color={colors.muted}>Analitik per langkah akan muncul setelah minimal dua sesi menyimpan nilai latihan.</T> : null}
          </Card>
        </>
      ) : tab === 'lesson-create' ? (
        <>
          <Card>
            <CardHeader icon={editing ? 'create-outline' : 'add-circle-outline'} title={editing ? 'Ubah pelajaran' : 'Tambah pelajaran'} subtitle="Isi langkah satu per baris: kalimat Inggris | terjemahan Indonesia" />
            {!editing ? <>
              <T v="bodyBold">Buat paket materi dengan AI</T>
              <T v="caption" color={colors.muted} style={{ marginTop: 4 }}>AI memilih topik, level, dan tujuan berdasarkan materi yang sudah ada. Hasilnya tetap draf untuk kamu tinjau.</T>
              <TextInput value={aiFocus} onChangeText={setAiFocus} onFocus={() => setFocusedInput('ai-focus')} onBlur={() => setFocusedInput('')} selectionColor={colors.primary} cursorColor={colors.primary} placeholderTextColor={colors.muted} placeholder="Opsional: fokus khusus, misalnya wawancara kerja" style={[inputStyle, focusedInput === 'ai-focus' && { borderColor: colors.primary, backgroundColor: '#FFFFFF' }]} />
              <View style={{ marginTop: 10, marginBottom: 8 }}><Button testID="admin-generate-lesson" label={busy ? 'AI sedang menyusun materiÃ¢â‚¬Â¦' : 'Buat paket materi dengan AI'} icon="sparkles-outline" disabled={busy} onPress={generateLesson} /></View>
              <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 12 }} />
            </> : null}
            {generatedByAi ? <Badge label="DRAF AI Ã‚Â· PERIKSA SEBELUM TERBIT" tone="yellow" icon="sparkles-outline" /> : null}
            <T v="caption" color={colors.muted}>ID pelajaran</T>
            <TextInput testID="admin-lesson-id" value={lessonId} onChangeText={setLessonId} onFocus={() => setFocusedInput('id')} onBlur={() => setFocusedInput('')} selectionColor={colors.primary} cursorColor={colors.primary} placeholderTextColor={colors.muted} placeholder="contoh: pemula-kafe" autoCapitalize="none" editable={!editing} style={[inputStyle, focusedInput === 'id' && { borderColor: colors.primary, backgroundColor: '#FFFFFF' }]} />
            <T v="caption" color={colors.muted} style={{ marginTop: 12 }}>Judul</T>
            <TextInput testID="admin-lesson-title" value={title} onChangeText={setTitle} onFocus={() => setFocusedInput('title')} onBlur={() => setFocusedInput('')} selectionColor={colors.primary} cursorColor={colors.primary} placeholderTextColor={colors.muted} placeholder="Pesan di kafe" style={[inputStyle, focusedInput === 'title' && { borderColor: colors.primary, backgroundColor: '#FFFFFF' }]} />
            <T v="caption" color={colors.muted} style={{ marginTop: 12 }}>Level</T>
            <View style={{ flexDirection: 'row', gap: 6, marginTop: 8 }}>{LEVELS.map((item) => <Chip key={item.id} label={item.label} selected={level === item.id} onPress={() => setLevel(item.id)} />)}</View>
            <T v="caption" color={colors.muted} style={{ marginTop: 12 }}>Tujuan</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>{(goalCatalog.filter((item) => item.active)).map((item) => <Chip key={item.id} label={item.label} selected={goal === item.id} onPress={() => setGoal(item.id)} />)}</View>
            <T v="caption" color={colors.muted} style={{ marginTop: 12 }}>Tujuan latihan (satu per baris)</T>
            <TextInput testID="admin-lesson-objectives" value={objectives} onChangeText={setObjectives} onFocus={() => setFocusedInput('objectives')} onBlur={() => setFocusedInput('')} selectionColor={colors.primary} cursorColor={colors.primary} placeholderTextColor={colors.muted} placeholder={'Memesan makanan\nMeminta tagihan'} multiline style={[inputStyle, { minHeight: 76, textAlignVertical: 'top' }, focusedInput === 'objectives' && { borderColor: colors.primary, backgroundColor: '#FFFFFF' }]} />
            <T v="caption" color={colors.muted} style={{ marginTop: 12 }}>Penjelasan materi</T>
            <TextInput testID="admin-lesson-explanation" value={explanation} onChangeText={setExplanation} onFocus={() => setFocusedInput('explanation')} onBlur={() => setFocusedInput('')} selectionColor={colors.primary} cursorColor={colors.primary} placeholderTextColor={colors.muted} placeholder="Penjelasan singkat dalam bahasa Indonesia" multiline style={[inputStyle, { minHeight: 76, textAlignVertical: 'top' }, focusedInput === 'explanation' && { borderColor: colors.primary, backgroundColor: '#FFFFFF' }]} />
            <T v="caption" color={colors.muted} style={{ marginTop: 12 }}>Kosakata (satu per baris: Inggris | arti | contoh)</T>
            <TextInput testID="admin-lesson-vocabulary" value={vocabulary} onChangeText={setVocabulary} onFocus={() => setFocusedInput('vocabulary')} onBlur={() => setFocusedInput('')} selectionColor={colors.primary} cursorColor={colors.primary} placeholderTextColor={colors.muted} placeholder={'reservation | reservasi | I have a reservation.\nmenu | daftar menu | Can I see the menu?'} multiline style={[inputStyle, { minHeight: 106, textAlignVertical: 'top' }, focusedInput === 'vocabulary' && { borderColor: colors.primary, backgroundColor: '#FFFFFF' }]} />
            <T v="caption" color={colors.muted} style={{ marginTop: 12 }}>Dialog (satu per baris: pembicara | Inggris | Indonesia)</T>
            <TextInput testID="admin-lesson-dialogue" value={dialogue} onChangeText={setDialogue} onFocus={() => setFocusedInput('dialogue')} onBlur={() => setFocusedInput('')} selectionColor={colors.primary} cursorColor={colors.primary} placeholderTextColor={colors.muted} placeholder={'A | Good morning. | Selamat pagi.\nB | I have a reservation. | Saya punya reservasi.'} multiline style={[inputStyle, { minHeight: 116, textAlignVertical: 'top' }, focusedInput === 'dialogue' && { borderColor: colors.primary, backgroundColor: '#FFFFFF' }]} />
            <T v="caption" color={colors.muted} style={{ marginTop: 12 }}>Langkah latihan</T>
            <TextInput testID="admin-lesson-steps" value={steps} onChangeText={setSteps} onFocus={() => setFocusedInput('steps')} onBlur={() => setFocusedInput('')} selectionColor={colors.primary} cursorColor={colors.primary} placeholderTextColor={colors.muted} placeholder={'Can I see the menu? | Boleh saya lihat menunya?'} multiline style={[inputStyle, { minHeight: 110, textAlignVertical: 'top' }, focusedInput === 'steps' && { borderColor: colors.primary, backgroundColor: '#FFFFFF' }]} />
            <View style={{ marginTop: 14 }}><Button testID="admin-lesson-save" label={busy ? 'MenyimpanÃ¢â‚¬Â¦' : editing ? 'Simpan perubahan' : 'Simpan sebagai draf'} disabled={busy} onPress={saveLesson} /></View>
            {editing ? <View style={{ marginTop: 8 }}><Button label="Batal mengedit" variant="secondary" onPress={clearEditor} /></View> : null}
          </Card>
        </>
      ) : tab === 'lesson-manage' ? (
        <>
          <Card>
            <CardHeader testID="admin-manage-lessons-heading" icon="library-outline" title={`Manajemen materi (${lessons.length})`} subtitle="Saring materi menurut level dan kategori tujuan belajar." right={<Button label="Muat ulang" variant="secondary" disabled={busy} onPress={refresh} />} />
            <T v="caption" color={colors.muted}>Tingkat kesulitan</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8, marginBottom: 14 }}>
              <Chip label="Semua level" selected={lessonLevelFilter === 'all'} onPress={() => setLessonLevelFilter('all')} />
              {LEVELS.map((item) => <Chip key={item.id} label={item.label} selected={lessonLevelFilter === item.id} onPress={() => setLessonLevelFilter(item.id)} />)}
            </View>
            <T v="caption" color={colors.muted}>Kategori tujuan</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8, marginBottom: 12 }}>
              <Chip label="Semua kategori" selected={lessonGoalFilter === 'all'} onPress={() => setLessonGoalFilter('all')} />
              {goalCatalog.map((item) => <Chip key={item.id} label={item.label} selected={lessonGoalFilter === item.id} onPress={() => setLessonGoalFilter(item.id)} />)}
            </View>
            {LEVELS.filter((item) => lessonLevelFilter === 'all' || item.id === lessonLevelFilter).map((levelItem) => {
              const matching = lessons.filter((item) => item.level === levelItem.id && (lessonGoalFilter === 'all' || item.goal === lessonGoalFilter));
              if (!matching.length) return null;
              return (
                <View key={levelItem.id} style={{ marginTop: 8 }}>
                  <View style={{ paddingVertical: 10, paddingHorizontal: 12, borderRadius: 14, backgroundColor: colors.tealSoft }}>
                    <T v="bodyBold" color={colors.teal}>{`${levelItem.label} Â· ${matching.length} materi`}</T>
                  </View>
                  {goalCatalog.filter((item) => lessonGoalFilter === 'all' || item.id === lessonGoalFilter).map((goalItem) => {
                    const categoryLessons = matching.filter((item) => item.goal === goalItem.id);
                    if (!categoryLessons.length) return null;
                    return (
                      <View key={goalItem.id} style={{ marginTop: 8 }}>
                        <T v="bodyBold" style={{ paddingVertical: 6 }}>{goalItem.label}</T>
                        {categoryLessons.map((lesson) => (
                          <View key={lesson.id} style={{ paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.border }}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                              <T v="bodyBold" style={{ flex: 1 }}>{lesson.title}</T>
                              <Badge label={lesson.published ? 'Terbit' : 'Draf'} tone={lesson.published ? 'mint' : 'yellow'} />
                            </View>
                            <T v="caption" color={colors.muted} style={{ marginTop: 4 }}>{`${lesson.steps.length} langkah${lesson.content?.vocabulary?.length ? ` Â· ${lesson.content.vocabulary.length} kosakata` : ''}`}</T>
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                              <Button label="Edit" variant="secondary" onPress={() => editLesson(lesson)} />
                              <Button label={lesson.published ? 'Jadikan draf' : 'Terbitkan'} variant="secondary" disabled={busy} onPress={() => togglePublished(lesson)} />
                              <Button label="Hapus" variant="ghost" disabled={busy} onPress={() => removeLesson(lesson)} />
                            </View>
                          </View>
                        ))}
                      </View>
                    );
                  })}
                </View>
              );
            })}
            {lessons.length > 0 && !LEVELS.some((item) => item.level === lessonLevelFilter && lessons.some((lesson) => lesson.level === item.id && (lessonGoalFilter === 'all' || lesson.goal === lessonGoalFilter))) && lessonLevelFilter !== 'all' ? <T color={colors.muted} style={{ marginTop: 12 }}>Tidak ada materi untuk filter ini.</T> : null}
            {!lessons.length && !busy ? <T color={colors.muted}>Belum ada pelajaran.</T> : null}
          </Card>
        </>
      ) : tab === 'goals' ? (
        <>
          <Card>
            <CardHeader icon={editingGoal ? 'create-outline' : 'add-circle-outline'} title={editingGoal ? 'Ubah tujuan belajar' : 'Tambah tujuan belajar'} subtitle="Tujuan aktif muncul di pilihan onboarding dan bisa dipakai untuk materi." />
            <T v="caption" color={colors.muted}>ID tujuan (unik, huruf kecil dan tanda hubung)</T>
            <TextInput value={goalId} editable={!editingGoal} onChangeText={setGoalId} autoCapitalize="none" onFocus={() => setFocusedInput('goal-id')} onBlur={() => setFocusedInput('')} selectionColor={colors.primary} cursorColor={colors.primary} placeholderTextColor={colors.muted} placeholder="contoh: komunikasi-kampus" style={[inputStyle, focusedInput === 'goal-id' && { borderColor: colors.primary, backgroundColor: '#FFFFFF' }]} />
            <T v="caption" color={colors.muted} style={{ marginTop: 12 }}>Nama tujuan yang dilihat pelajar</T>
            <TextInput value={goalLabel} onChangeText={setGoalLabel} onFocus={() => setFocusedInput('goal-label')} onBlur={() => setFocusedInput('')} selectionColor={colors.primary} cursorColor={colors.primary} placeholderTextColor={colors.muted} placeholder="contoh: Komunikasi di kampus" style={[inputStyle, focusedInput === 'goal-label' && { borderColor: colors.primary, backgroundColor: '#FFFFFF' }]} />
            <View style={{ marginTop: 14 }}><Button label={busy ? 'MenyimpanÃ¢â‚¬Â¦' : editingGoal ? 'Simpan perubahan' : 'Tambah tujuan'} disabled={busy} onPress={saveGoal} /></View>
            {editingGoal ? <View style={{ marginTop: 8 }}><Button label="Batal mengedit" variant="secondary" disabled={busy} onPress={clearGoalEditor} /></View> : null}
          </Card>
          <Card>
            <CardHeader testID="admin-goals-heading" icon="flag-outline" title={`Daftar tujuan (${goalCatalog.length})`} subtitle="Nonaktifkan tujuan lama untuk menyembunyikannya dari pilihan pelajar. Data materi yang sudah memakai tujuan itu tetap aman." right={<Button label="Muat ulang" variant="secondary" disabled={busy} onPress={refresh} />} />
            {goalCatalog.map((item) => (
              <View key={item.id} style={{ paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.border }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <View style={{ flex: 1 }}><T v="bodyBold">{item.label}</T><T v="caption" color={colors.muted} style={{ marginTop: 3 }}>{item.id}</T></View>
                  <Badge label={item.active ? 'Aktif' : 'Nonaktif'} tone={item.active ? 'mint' : 'surface'} />
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                  <Button label="Edit nama" variant="secondary" disabled={busy} onPress={() => { setEditingGoal(item); setGoalId(item.id); setGoalLabel(item.label); }} />
                  <Button label={item.active ? 'Nonaktifkan' : 'Aktifkan'} variant="secondary" disabled={busy || (item.active && goalCatalog.filter((goalItem) => goalItem.active).length <= 1)} onPress={() => toggleGoalActive(item)} />
                </View>
              </View>
            ))}
          </Card>
        </>
      ) : (
        <Card>
          <CardHeader testID="admin-users-heading" icon="people-outline" title={`Pengguna (${users.length})`} subtitle="Atur akses berdasarkan role akun." />
          {users.map((user) => (
            <View key={user.id} style={{ paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.border }}>
              <T v="bodyBold">{user.display_name || user.email}</T>
              <T v="caption" color={colors.muted} style={{ marginTop: 3 }}>{user.email}</T>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                <Button label={user.role === 'admin' ? 'Admin' : 'Jadikan admin'} variant={user.role === 'admin' ? 'primary' : 'secondary'} disabled={busy || user.id === profile.id || (user.role === 'admin' && users.filter((item) => item.role === 'admin' && item.active).length <= 1)} onPress={() => updateUser(user, { role: user.role === 'admin' ? 'learner' : 'admin' })} />
                <Button label={user.active ? 'Nonaktifkan' : 'Aktifkan'} variant="secondary" disabled={busy || user.id === profile.id || (user.role === 'admin' && user.active && users.filter((item) => item.role === 'admin' && item.active).length <= 1)} onPress={() => updateUser(user, { active: !user.active })} />
              </View>
            </View>
          ))}
        </Card>
      )}
    </Screen>
  );
}
