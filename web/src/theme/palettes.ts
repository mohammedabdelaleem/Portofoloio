/**
 * Single source of truth for colors. Every token becomes a CSS variable
 * (camelCase -> --kebab-case), so components never hardcode a color and the
 * theme can switch instantly without re-rendering them.
 */
export type ThemeMode = 'dark' | 'light';

export interface Palette {
  bg: string;
  bgElevated: string;
  text: string;
  muted: string;
  mutedFaint: string;
  border: string;
  borderStrong: string;
  surface: string;
  surfaceStrong: string;
  surfaceHover: string;
  glassFrom: string;
  glassTo: string;
  indigo: string;
  cyan: string;
  violet: string;
  onAccent: string;
  onAccentBadge: string;
  accentSoft: string;
  accentLine: string;
  accentLineStrong: string;
  accentGlow: string;
  cyanSoft: string;
  cyanLine: string;
  chipFg: string;
  navBg: string;
  drawerBg: string;
  modalBg: string;
  backdrop: string;
  overlayTop: string;
  overlaySolid: string;
  cardHoverShadow: string;
  gridLine: string;
  blobOpacity: string;
  scrollThumb: string;
  codeKey: string;
  codeStr: string;
  codeKw: string;
}

export const PALETTES: Record<ThemeMode, Palette> = {
  dark: {
    bg: '#07080d',
    bgElevated: '#0d0f17',
    text: '#e8eaf2',
    muted: '#9aa1b5',
    mutedFaint: 'rgba(154,161,181,0.7)',
    border: 'rgba(255,255,255,0.08)',
    borderStrong: 'rgba(255,255,255,0.18)',
    surface: 'rgba(255,255,255,0.04)',
    surfaceStrong: 'rgba(255,255,255,0.08)',
    surfaceHover: 'rgba(255,255,255,0.1)',
    glassFrom: 'rgba(255,255,255,0.06)',
    glassTo: 'rgba(255,255,255,0.02)',
    indigo: '#818cf8',
    cyan: '#22d3ee',
    violet: '#a78bfa',
    onAccent: '#0b0c12',
    onAccentBadge: 'rgba(7,8,13,0.2)',
    accentSoft: 'rgba(129,140,248,0.12)',
    accentLine: 'rgba(129,140,248,0.2)',
    accentLineStrong: 'rgba(129,140,248,0.5)',
    accentGlow: 'rgba(129,140,248,0.7)',
    cyanSoft: 'rgba(34,211,238,0.12)',
    cyanLine: 'rgba(34,211,238,0.3)',
    chipFg: '#c7cbff',
    navBg: 'rgba(7,8,13,0.72)',
    drawerBg: 'rgba(10,11,18,0.96)',
    modalBg: 'rgba(12,13,20,0.96)',
    backdrop: 'rgba(3,4,8,0.7)',
    overlayTop: 'rgba(7,8,13,0.55)',
    overlaySolid: '#07080d',
    cardHoverShadow:
      '0 30px 70px -20px rgba(0,0,0,0.8), 0 0 0 1px rgba(129,140,248,0.45), 0 0 50px -10px rgba(129,140,248,0.4)',
    gridLine: 'rgba(255,255,255,0.035)',
    blobOpacity: '0.2',
    scrollThumb: 'rgba(255,255,255,0.14)',
    codeKey: '#7dd3fc',
    codeStr: '#a5f3c4',
    codeKw: '#c4b5fd',
  },
  light: {
    bg: '#f6f7fb',
    bgElevated: '#ffffff',
    text: '#12141f',
    muted: '#555c72',
    mutedFaint: 'rgba(85,92,114,0.6)',
    border: 'rgba(15,23,42,0.1)',
    borderStrong: 'rgba(15,23,42,0.22)',
    surface: 'rgba(15,23,42,0.035)',
    surfaceStrong: 'rgba(15,23,42,0.07)',
    surfaceHover: 'rgba(15,23,42,0.09)',
    glassFrom: 'rgba(255,255,255,0.92)',
    glassTo: 'rgba(255,255,255,0.6)',
    indigo: '#4f46e5',
    cyan: '#0e7490',
    violet: '#7c3aed',
    onAccent: '#ffffff',
    onAccentBadge: 'rgba(255,255,255,0.24)',
    accentSoft: 'rgba(79,70,229,0.1)',
    accentLine: 'rgba(79,70,229,0.22)',
    accentLineStrong: 'rgba(79,70,229,0.5)',
    accentGlow: 'rgba(79,70,229,0.4)',
    cyanSoft: 'rgba(14,116,144,0.1)',
    cyanLine: 'rgba(14,116,144,0.32)',
    chipFg: '#3730a3',
    navBg: 'rgba(246,247,251,0.78)',
    drawerBg: 'rgba(255,255,255,0.98)',
    modalBg: 'rgba(255,255,255,0.99)',
    backdrop: 'rgba(15,23,42,0.45)',
    overlayTop: 'rgba(255,255,255,0.5)',
    overlaySolid: '#ffffff',
    cardHoverShadow:
      '0 28px 60px -22px rgba(15,23,42,0.35), 0 0 0 1px rgba(79,70,229,0.4), 0 0 40px -12px rgba(79,70,229,0.3)',
    gridLine: 'rgba(15,23,42,0.05)',
    blobOpacity: '0.16',
    scrollThumb: 'rgba(15,23,42,0.22)',
    codeKey: '#0369a1',
    codeStr: '#15803d',
    codeKw: '#7c3aed',
  },
};

const toKebab = (key: string): string => key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);

/** `--bg: #07080d; --bg-elevated: ...;` */
export function paletteToCss(palette: Palette): string {
  return Object.entries(palette)
    .map(([key, value]) => `--${toKebab(key)}:${value};`)
    .join('');
}

/** Global stylesheet: dark is the default, light applies via [data-theme="light"]. */
export function buildThemeCss(): string {
  return (
    `:root{color-scheme:dark;${paletteToCss(PALETTES.dark)}}` +
    `:root[data-theme="light"]{color-scheme:light;${paletteToCss(PALETTES.light)}}`
  );
}
