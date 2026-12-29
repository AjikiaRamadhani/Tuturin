import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { applyTheme } from '../theme.js';

const THEME_STORAGE_KEY = 'tuturin_theme';
const ThemeContext = createContext({
  theme: 'light',
  setTheme: () => {},
  toggleTheme: () => {},
});

export function AppThemeProvider({ children }) {
  const [theme, setThemeState] = useState('light');

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(THEME_STORAGE_KEY).then((saved) => {
      if (!active) return;
      const next = saved === 'dark' ? 'dark' : 'light';
      applyTheme(next);
      setThemeState(next);
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  const setTheme = useCallback((next) => {
    const normalized = next === 'dark' ? 'dark' : 'light';
    applyTheme(normalized);
    setThemeState(normalized);
    AsyncStorage.setItem(THEME_STORAGE_KEY, normalized).catch(() => {});
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [setTheme, theme]);

  const value = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, setTheme, toggleTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  return useContext(ThemeContext);
}
