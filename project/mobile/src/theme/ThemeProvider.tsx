import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DarkTheme as NavDarkTheme, DefaultTheme as NavDefaultTheme, Theme as NavTheme } from '@react-navigation/native';

import { darkTheme, lightTheme, Theme } from './theme';
import { getThemeMode, setThemeMode, ThemeMode } from '../storage/settings';

type ThemeContextValue = {
  theme: Theme;
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => Promise<void>;
  navTheme: NavTheme;
  ready: boolean;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>('light');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const m = await getThemeMode();
      if (!mounted) return;
      setModeState(m);
      setReady(true);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const theme = mode === 'dark' ? darkTheme : lightTheme;

  const navTheme = useMemo<NavTheme>(() => {
    const base = mode === 'dark' ? NavDarkTheme : NavDefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        background: theme.colors.background,
        card: theme.colors.card,
        text: theme.colors.text,
        border: theme.colors.border,
        primary: theme.colors.primary,
      },
    };
  }, [mode, theme.colors.background, theme.colors.border, theme.colors.card, theme.colors.primary, theme.colors.text]);

  async function setMode(mode: ThemeMode) {
    setModeState(mode);
    await setThemeMode(mode);
  }

  const value: ThemeContextValue = { theme, mode, setMode, navTheme, ready };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}

