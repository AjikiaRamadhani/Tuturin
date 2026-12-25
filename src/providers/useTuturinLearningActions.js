import { useCallback, useMemo } from 'react';
import { completeLesson, mastery as calculateMastery, nextStreak, normalizeProgress, toggleVocab } from '../domain/learnerProgress.js';
import { services } from '../services/index.js';

export function useTuturinLearningActions({
  user, progress, streak, vocabulary, today,
  setProgress, setPathCompleted, setStreak, setResult, setVocabulary, setSyncWarning,
}) {
  const finishLesson = useCallback(async (lessonId, lessonResult) => {
    if (!user) throw new Error('Sesi akun berakhir. Silakan masuk kembali.');
    const completedToday = normalizeProgress(progress, today);
    const nextProgressValue = completeLesson(completedToday, lessonId, today);
    const nextStreakValue = nextStreak(streak, today);
    const score = calculateMastery(lessonResult.bests);
    const elapsed = lessonResult.seconds || 0;

    setProgress(nextProgressValue);
    setPathCompleted((current) => [...new Set([...current, lessonId])]);
    setStreak(nextStreakValue);
    setResult({ ...lessonResult, lessonId });
    setSyncWarning('');

    try {
      const stepScores = (lessonResult.stepScores || []).map((item, index) => ({
        position: index,
        en: String(item.en || ''),
        id: String(item.id || ''),
        score: Number.isFinite(item.score) ? Math.max(0, Math.min(100, Math.round(item.score))) : 0,
      })).filter((item) => item.en && item.id);
      await services.progress.saveLessonResult(user.id, lessonId, today, score, elapsed, stepScores);
      await services.progress.saveStreak(user.id, nextStreakValue);
    } catch {
      setSyncWarning('Pelajaran selesai, tetapi progres belum tersinkron ke server. Periksa koneksi lalu coba lagi.');
    }
  }, [user, progress, streak, today, setProgress, setPathCompleted, setStreak, setResult, setSyncWarning]);

  const toggleVocabulary = useCallback(async (phrase) => {
    if (!user) return;
    const nextVocabulary = toggleVocab(vocabulary, phrase);
    setVocabulary(nextVocabulary);
    setSyncWarning('');
    try {
      const wasSaved = vocabulary.some((item) => item.en === phrase.en);
      if (wasSaved) await services.vocabulary.remove(user.id, phrase);
      else await services.vocabulary.save(user.id, phrase);
    } catch {
      setVocabulary(vocabulary);
      setSyncWarning('Perubahan kosakata belum tersimpan. Periksa koneksi lalu coba lagi.');
    }
  }, [user, vocabulary, setVocabulary, setSyncWarning]);

  return useMemo(() => ({ finishLesson, toggleVocabulary }), [finishLesson, toggleVocabulary]);
}
