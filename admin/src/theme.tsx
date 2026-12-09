import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';

type Mode = 'dark' | 'light';
const ModeContext = createContext<{ mode: Mode; toggle: () => void }>({ mode: 'dark', toggle: () => {} });
// eslint-disable-next-line react-refresh/only-export-components
export const useMode = () => useContext(ModeContext);

export function AppTheme({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>(() => {
    try { const s = localStorage.getItem('admin-theme'); if (s === 'light' || s === 'dark') return s; } catch { /* ignore */ }
    return 'dark';
  });
  useEffect(() => {
    try { localStorage.setItem('admin-theme', mode); } catch { /* ignore */ }
    document.documentElement.style.background = mode === 'light' ? '#f6f7fb' : '#0b0d14';
  }, [mode]);

  const theme = useMemo(() => createTheme({
    palette: mode === 'dark'
      ? { mode, primary: { main: '#8b9bff' }, secondary: { main: '#35d0e6' }, background: { default: '#0b0d14', paper: '#141824' } }
      : { mode, primary: { main: '#4655e0' }, secondary: { main: '#0891b2' }, background: { default: '#f6f7fb', paper: '#ffffff' } },
    shape: { borderRadius: 12 },
    typography: { fontFamily: 'Inter, system-ui, -apple-system, "Segoe UI", sans-serif', button: { textTransform: 'none', fontWeight: 600 } },
    components: { MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } } },
  }), [mode]);

  return (
    <ModeContext.Provider value={{ mode, toggle: () => setMode((m) => (m === 'dark' ? 'light' : 'dark')) }}>
      <ThemeProvider theme={theme}><CssBaseline />{children}</ThemeProvider>
    </ModeContext.Provider>
  );
}
