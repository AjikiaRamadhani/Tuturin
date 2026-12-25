import { useCallback, useEffect } from 'react';
import { isConfigured } from '../../config.js';
import { dateKey, normalizeProgress } from '../domain/learnerProgress.js';
import { services } from '../services/index.js';
import { defaultGoals, hasPreferences } from './tuturinDefaults.js';

export function useTuturinBootstrap({
  authReady,
  userId,
  reloadToken,
  today,
  setSession,
  setAuthReady,
  setPhase,
  setProfile,
  setLessons,
  setGoals,
  setLessonsSource,
  setProgress,
  setPathCompleted,
  setStreak,
  setVocabulary,
  setSyncWarning,
  setResult,
  setReloadToken,
}) {
  useEffect(() => {
    if (!isConfigured()) return undefined;

    let mounted = true;
    const unsubscribe = services.auth.subscribe((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      setAuthReady(true);
      setPhase(nextSession ? 'loading' : 'signedOut');
      setSyncWarning('');
      if (!nextSession) {
        setProfile(null);
        setLessons([]);
        setGoals(defaultGoals());
        setProgress(normalizeProgress(null, dateKey()));
        setPathCompleted([]);
        setStreak({ last: null, count: 0 });
        setVocabulary([]);
        setResult(null);
        setPhase('signedOut');
      }
    });

    services.auth.getSession()
      .then(({ session }) => {
        if (!mounted) return;
        setSession(session);
        setAuthReady(true);
        setPhase(session ? 'loading' : 'signedOut');
      })
      .catch((error) => {
        if (!mounted) return;
        setSyncWarning(error.message);
        setAuthReady(true);
        setPhase('error');
      });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [
    setSession, setAuthReady, setPhase, setSyncWarning, setProfile, setLessons,
    setGoals, setProgress, setPathCompleted, setStreak, setVocabulary, setResult,
  ]);

  useEffect(() => {
    if (!authReady || !isConfigured() || !userId) return undefined;

    let mounted = true;
    (async () => {
      try {
        const nextProfile = await services.profiles.findById(userId);
        if (!nextProfile) throw new Error('Profil akun tidak ditemukan.');
        if (!mounted) return;
        setProfile(nextProfile);

        if (!nextProfile.active) {
          setPhase('deactivated');
          return;
        }

        const [lessonData, activeGoals, completedIds, pathCompletedIds, nextStreakValue, nextVocabulary] = await Promise.all([
          services.lessons.listPublished(),
          services.goals.listActive().catch(() => defaultGoals()),
          services.progress.listCompleted(userId, today),
          services.progress.listAllCompleted(userId),
          services.progress.getStreak(userId),
          services.vocabulary.list(userId),
        ]);
        if (!mounted) return;

        setLessons(lessonData.lessons);
        setGoals(activeGoals.length ? activeGoals : defaultGoals());
        setLessonsSource(lessonData.source);
        setProgress({ date: today, completed: completedIds });
        setPathCompleted(pathCompletedIds);
        setStreak(nextStreakValue);
        setVocabulary(nextVocabulary);
        if (lessonData.warning) setSyncWarning('Server belum terhubung. Pelajaran dari salinan lokal ditampilkan.');
        setPhase(nextProfile.role === 'admin' || hasPreferences(nextProfile) ? 'ready' : 'onboarding');
      } catch (error) {
        if (!mounted) return;
        setSyncWarning(error.message);
        setPhase('error');
      }
    })();

    return () => { mounted = false; };
  }, [authReady, userId, reloadToken, today, setProfile, setPhase, setLessons, setGoals,
    setLessonsSource, setProgress, setPathCompleted, setStreak, setVocabulary, setSyncWarning]);

  const retry = useCallback(() => {
    if (!isConfigured()) {
      setPhase('config');
      return;
    }
    setPhase(userId ? 'loading' : 'signedOut');
    setSyncWarning('');
    setReloadToken((value) => value + 1);
  }, [userId, setPhase, setSyncWarning, setReloadToken]);

  const refreshGoals = useCallback(async () => {
    const activeGoals = await services.goals.listActive();
    setGoals(activeGoals.length ? activeGoals : defaultGoals());
  }, [setGoals]);

  return { retry, refreshGoals };
}
