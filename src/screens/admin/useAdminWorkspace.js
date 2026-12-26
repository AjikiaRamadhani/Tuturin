import { useCallback, useEffect, useState } from 'react';
import { Alert, useWindowDimensions } from 'react-native';
import { GOALS } from '../../data.js';
import { useAdminGoalActions } from './useAdminGoalActions.js';
import { useAdminLessonEditor } from './useAdminLessonEditor.js';

export function useAdminWorkspace({ lessonsApi, goalsApi, analyticsApi, goals = GOALS, onGoalsChanged, usersApi, onSignOut }) {
  const { width } = useWindowDimensions();
  const compact = width < 560;
  const [tab, setTab] = useState('overview');
  const [lessons, setLessons] = useState([]);
  const [users, setUsers] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [goalCatalog, setGoalCatalog] = useState(goals);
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
    } catch (loadError) {
      setError(loadError.message || 'Data admin gagal dimuat.');
    } finally {
      setBusy(false);
    }
  }, [lessonsApi, usersApi, goalsApi, analyticsApi]);

  useEffect(() => {
    const timer = setTimeout(refresh, 0);
    return () => clearTimeout(timer);
  }, [refresh]);

  const lessonEditor = useAdminLessonEditor({
    lessons, goalCatalog, lessonsApi, refresh, setTab, setBusy, setError, setNotice,
  });
  const goalActions = useAdminGoalActions({
    goalsApi, goalCatalog, refresh, onGoalsChanged, setBusy, setError, setNotice,
  });

  const togglePublished = async (lesson) => {
    setBusy(true);
    setError('');
    try {
      await lessonsApi.save({ ...lesson, published: !lesson.published });
      setNotice(lesson.published ? 'Pelajaran disimpan sebagai draf.' : 'Pelajaran diterbitkan.');
      await refresh();
    } catch (actionError) {
      setError(actionError.message || 'Status publikasi gagal diubah.');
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
      } catch (actionError) {
        setError(actionError.message || 'Pelajaran gagal dihapus.');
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
    } catch (actionError) {
      setError(actionError.message || 'Perubahan akun gagal disimpan.');
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    setError('');
    try {
      await onSignOut();
    } catch (actionError) {
      setError(actionError.message || 'Gagal keluar. Coba lagi.');
    }
  };

  return {
    width, compact, tab, setTab, lessons, users, dashboard, goalCatalog,
    busy, error, notice, focusedInput, setFocusedInput,
    lessonLevelFilter, setLessonLevelFilter, lessonGoalFilter, setLessonGoalFilter,
    refresh, togglePublished, removeLesson, updateUser, logout,
    ...lessonEditor,
    ...goalActions,
  };
}
