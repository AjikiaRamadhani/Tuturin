import React, { useCallback, useEffect, useState } from 'react';
import { Alert, useWindowDimensions, View } from 'react-native';
import { Screen, Card, Chip, T } from '../components/ui.js';
import { GOALS } from '../data.js';
import { lessonToFormValues, normalizeLesson, parseLessonDraft } from '../domain/lessonModel.js';
import { colors } from '../theme.js';
import AdminHeader from './admin/AdminHeader.js';
import AdminGoalsPanel from './admin/AdminGoalsPanel.js';
import AdminLessonFormPanel from './admin/AdminLessonFormPanel.js';
import AdminLessonManagerPanel from './admin/AdminLessonManagerPanel.js';
import AdminOverviewPanel from './admin/AdminOverviewPanel.js';
import AdminUsersPanel from './admin/AdminUsersPanel.js';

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
    setGoal(goalCatalog.find((item) => item.active)?.id || GOALS[0].id);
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
      setError('ID harus 2-40 karakter berupa huruf kecil/angka/tanda hubung. Nama tujuan 2-60 karakter.');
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
    const form = lessonToFormValues(lesson);
    setEditing(lesson);
    setTitle(form.title);
    setLessonId(form.id);
    setMinutes(form.minutes);
    setLevel(form.level);
    setGoal(form.goal);
    setObjectives(form.objectives);
    setSteps(form.steps);
    setExplanation(form.explanation);
    setVocabulary(form.vocabulary);
    setDialogue(form.dialogue);
    setGeneratedByAi(false);
    setTab('lesson-create');
  };

  const generateLesson = async () => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result = await lessonsApi.generateDraft(aiFocus);
      const lesson = normalizeLesson(result.lesson);
      const slug = lesson.title.toLowerCase().normalize('NFD').replace(/[^a-z0-9 -]/g, '')
        .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 36);
      const form = lessonToFormValues(lesson);
      setEditing(null);
      setLessonId(`ai-${slug}-${Date.now().toString().slice(-5)}`);
      setTitle(form.title);
      setMinutes(form.minutes || 6);
      setLevel(form.level);
      setGoal(form.goal);
      setObjectives(form.objectives);
      setSteps(form.steps);
      setExplanation(form.explanation);
      setVocabulary(form.vocabulary);
      setDialogue(form.dialogue);
      setGeneratedByAi(true);
      setNotice('Draf AI siap. Periksa dan edit semua bagian sebelum disimpan atau diterbitkan.');
    } catch (e) {
      setError(e.message || 'Materi AI gagal dibuat.');
    } finally {
      setBusy(false);
    }
  };

  const saveLesson = async () => {
    const parsed = parseLessonDraft({
      id: lessonId,
      title,
      level,
      goal,
      minutes,
      objectives,
      steps,
      explanation,
      vocabulary,
      dialogue,
      published: editing?.published,
    }, {
      sortOrder: editing?.sortOrder ?? lessons.length + 1,
      activeGoals: [
        ...goalCatalog.filter((item) => item.active),
        ...(editing && !goalCatalog.some((item) => item.id === editing.goal && item.active) ? [{ id: editing.goal }] : []),
      ],
    });
    if (!parsed.lesson) {
      setError(parsed.errors.join(' '));
      return;
    }
    setBusy(true);
    setError('');
    try {
      await lessonsApi.save(parsed.lesson);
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
      await lessonsApi.save({ ...lesson, published: !lesson.published });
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
      if (window.confirm(`Hapus pelajaran "${lesson.title}"?`)) run();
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
      <AdminHeader profile={profile} compact={compact} onOpenAccount={onOpenAccount} onSignOut={logout} />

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
        <AdminOverviewPanel dashboard={dashboard} compact={compact} busy={busy} onRefresh={refresh} />
      ) : tab === 'lesson-create' ? (
        <AdminLessonFormPanel
          editing={editing}
          aiFocus={aiFocus}
          setAiFocus={setAiFocus}
          focusedInput={focusedInput}
          setFocusedInput={setFocusedInput}
          generatedByAi={generatedByAi}
          busy={busy}
          onGenerate={generateLesson}
          lessonId={lessonId}
          setLessonId={setLessonId}
          title={title}
          setTitle={setTitle}
          level={level}
          setLevel={setLevel}
          goal={goal}
          setGoal={setGoal}
          goalCatalog={goalCatalog}
          objectives={objectives}
          setObjectives={setObjectives}
          explanation={explanation}
          setExplanation={setExplanation}
          vocabulary={vocabulary}
          setVocabulary={setVocabulary}
          dialogue={dialogue}
          setDialogue={setDialogue}
          steps={steps}
          setSteps={setSteps}
          onSave={saveLesson}
          onCancel={clearEditor}
        />
      ) : tab === 'lesson-manage' ? (
        <AdminLessonManagerPanel
          lessons={lessons}
          goalCatalog={goalCatalog}
          levelFilter={lessonLevelFilter}
          setLevelFilter={setLessonLevelFilter}
          goalFilter={lessonGoalFilter}
          setGoalFilter={setLessonGoalFilter}
          busy={busy}
          onRefresh={refresh}
          onEdit={editLesson}
          onTogglePublished={togglePublished}
          onRemove={removeLesson}
        />
      ) : tab === 'goals' ? (
        <AdminGoalsPanel
          goalId={goalId}
          setGoalId={setGoalId}
          goalLabel={goalLabel}
          setGoalLabel={setGoalLabel}
          editingGoal={editingGoal}
          goalCatalog={goalCatalog}
          busy={busy}
          focusedInput={focusedInput}
          setFocusedInput={setFocusedInput}
          onSave={saveGoal}
          onCancel={clearGoalEditor}
          onEdit={(item) => { setEditingGoal(item); setGoalId(item.id); setGoalLabel(item.label); }}
          onToggleActive={toggleGoalActive}
          onRefresh={refresh}
        />
      ) : (
        <AdminUsersPanel users={users} profile={profile} busy={busy} onUpdateUser={updateUser} />
      )}
    </Screen>
  );
}
