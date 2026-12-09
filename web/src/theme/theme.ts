import { createTheme } from '@mui/material/styles';
import type { Theme } from '@mui/material/styles';
import { PALETTES } from './palettes';
import type { ThemeMode } from './palettes';

/**
 * Color tokens for use inside `sx`. They resolve to CSS variables, so a
 * theme switch updates the page without re-rendering components.
 */
export const COLORS = {
  bg: 'var(--bg)',
  bgElevated: 'var(--bg-elevated)',
  indigo: 'var(--indigo)',
  cyan: 'var(--cyan)',
  violet: 'var(--violet)',
  text: 'var(--text)',
  muted: 'var(--muted)',
  border: 'var(--border)',
  onAccent: 'var(--on-accent)',
} as const;

export const GRADIENT = 'linear-gradient(120deg, var(--indigo) 0%, var(--cyan) 100%)';

/** The MUI theme needs real color values (it does color math), so it reads PALETTES. */
export function getTheme(mode: ThemeMode): Theme {
  const p = PALETTES[mode];
  return createTheme({
    palette: {
      mode,
      primary: { main: p.indigo },
      secondary: { main: p.cyan },
      background: { default: p.bg, paper: p.bgElevated },
      text: { primary: p.text, secondary: p.muted },
      divider: p.border,
    },
    shape: { borderRadius: 14 },
    typography: {
      fontFamily: '"Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
      h1: { fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.05 },
      h2: { fontWeight: 800, letterSpacing: '-0.025em', lineHeight: 1.1 },
      h3: { fontWeight: 700, letterSpacing: '-0.02em' },
      h4: { fontWeight: 700, letterSpacing: '-0.02em' },
      h5: { fontWeight: 700 },
      h6: { fontWeight: 600 },
      button: { textTransform: 'none', fontWeight: 600, letterSpacing: 0 },
      body1: { lineHeight: 1.7 },
      body2: { lineHeight: 1.65 },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          html: { scrollBehavior: 'smooth', scrollPaddingTop: '76px' },
          '@media (prefers-reduced-motion: reduce)': {
            html: { scrollBehavior: 'auto' },
          },
          body: {
            backgroundColor: 'var(--bg)',
            color: 'var(--text)',
            overflowX: 'hidden',
            WebkitFontSmoothing: 'antialiased',
          },
          '::selection': { background: 'var(--accent-line)' },
          '*::-webkit-scrollbar': { width: 10, height: 10 },
          '*::-webkit-scrollbar-thumb': { background: 'var(--scroll-thumb)', borderRadius: 8 },
          '*::-webkit-scrollbar-track': { background: 'transparent' },
          ':focus-visible': { outline: '2px solid var(--cyan)', outlineOffset: 3 },
          '.skip-link': {
            position: 'absolute',
            left: 12,
            top: -64,
            zIndex: 2000,
            padding: '10px 16px',
            borderRadius: 10,
            background: 'var(--indigo)',
            color: 'var(--on-accent)',
            fontWeight: 700,
            textDecoration: 'none',
            transition: 'top 0.2s ease',
          },
          '.skip-link:focus': { top: 12 },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: { root: { borderRadius: 12, paddingInline: 22, paddingBlock: 11 } },
      },
      MuiChip: { styleOverrides: { root: { fontWeight: 500 } } },
      MuiTooltip: { defaultProps: { arrow: true } },
    },
  });
}
