import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { CssBaseline, GlobalStyles, ThemeProvider } from '@mui/material';
import { buildThemeCss, PALETTES } from './palettes';
import type { ThemeMode } from './palettes';
import { getTheme } from './theme';

export const STORAGE_KEY = 'portfolio-theme';

interface ColorModeValue {
  mode: ThemeMode;
  toggle: () => void;
}

const ColorModeContext = createContext<ColorModeValue | null>(null);

const THEME_CSS = buildThemeCss();

/** Reads the mode the inline script in index.html already applied (so there is no flash). */
function readInitialMode(): ThemeMode {
  if (typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light') {
    return 'light';
  }
  return 'dark';
}

export function ColorModeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>(readInitialMode);

  useEffect(() => {
    document.documentElement.dataset.theme = mode;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', PALETTES[mode].bg);
    document
      .querySelector('meta[name="color-scheme"]')
      ?.setAttribute('content', mode);
  }, [mode]);

  const toggle = useCallback(() => {
    setMode((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        /* storage can be blocked (private mode); the toggle still works for this visit */
      }
      return next;
    });
  }, []);

  const theme = useMemo(() => getTheme(mode), [mode]);
  const value = useMemo(() => ({ mode, toggle }), [mode, toggle]);

  return (
    <ColorModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <GlobalStyles styles={THEME_CSS} />
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
}

export function useColorMode(): ColorModeValue {
  const ctx = useContext(ColorModeContext);
  if (!ctx) throw new Error('useColorMode must be used inside <ColorModeProvider>');
  return ctx;
}
