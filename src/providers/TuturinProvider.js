import React, { useMemo, useState } from 'react';
import { isConfigured } from '../../config.js';
import { activeStreak, dateKey, normalizeProgress } from '../domain/learnerProgress.js';
import { TuturinContext } from './TuturinContext.js';
import { defaultGoals, hasPreferences } from './tuturinDefaults.js';
import { useTuturinAccountActions } from './useTuturinAccountActions.js';
import { useTuturinBootstrap } from './useTuturinBootstrap.js';
import { useTuturinLearningActions } from './useTuturinLearningActions.js';

export function TuturinProvider({ children }) {
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(() => !isConfigured());
  const [phase, setPhase] = useState(isConfigured() ? 'loading' : 'config');
  const [profile, setProfile] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [goals, setGoals] = useState(defaultGoals);
  const [lessonsSource, setLessonsSource] = useState('bundled');
  const [progress, setProgress] = useState(() => normalizeProgress(null, dateKey()));
  const [pathCompleted, setPathCompleted] = useState([]);
  const [streak, setStreak] = useState({ last: null, count: 0 });
  const [vocabulary, setVocabulary] = useState([]);
  const [syncWarning, setSyncWarning] = useState('');
  const [result, setResult] = useState(null);
  const [reloadToken, setReloadToken] = useState(0);

  const user = session?.user || null;
  const userId = user?.id;
  const savedAvatarPath = profile?.avatar_path;
  const today = dateKey();

  const { retry, refreshGoals } = useTuturinBootstrap({
    authReady, userId, reloadToken, today, setSession, setAuthReady, setPhase,
    setProfile, setLessons, setGoals, setLessonsSource, setProgress,
    setPathCompleted, setStreak, setVocabulary, setSyncWarning, setResult,
    setReloadToken,
  });
  const accountActions = useTuturinAccountActions({
    user, savedAvatarPath, setProfile, setPhase, setSyncWarning,
  });
  const learningActions = useTuturinLearningActions({
    user, progress, streak, vocabulary, today, setProgress, setPathCompleted,
    setStreak, setResult, setVocabulary, setSyncWarning,
  });

  const value = useMemo(() => ({
    phase,
    session,
    user,
    profile,
    preferences: hasPreferences(profile)
      ? { level: profile.level, goal: profile.goal, target: profile.target }
      : null,
    lessons,
    goals,
    refreshGoals,
    lessonsSource,
    progress: normalizeProgress(progress, today),
    pathCompleted,
    streak: activeStreak(streak, today),
    vocabulary,
    syncWarning,
    result,
    setResult,
    retry,
    ...accountActions,
    ...learningActions,
  }), [
    phase, session, user, profile, lessons, goals, refreshGoals, lessonsSource,
    progress, today, pathCompleted, streak, vocabulary, syncWarning, result,
    retry, accountActions, learningActions,
  ]);

  return <TuturinContext.Provider value={value}>{children}</TuturinContext.Provider>;
}

export { useTuturin } from './TuturinContext.js';
