import { IconButton, Tooltip } from '@mui/material';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import { useColorMode } from '../../theme/ColorModeProvider';
import { COLORS } from '../../theme/theme';

/** Icon button that switches between dark and light mode. */
export default function ThemeToggle() {
  const { mode, toggle } = useColorMode();
  const next = mode === 'dark' ? 'light' : 'dark';
  const label = `Switch to ${next} mode`;

  return (
    <Tooltip title={label}>
      <IconButton
        onClick={toggle}
        aria-label={label}
        sx={{
          color: COLORS.text,
          border: `1px solid ${COLORS.border}`,
          transition: 'background 0.25s ease, border-color 0.25s ease',
          '&:hover': { background: 'var(--accent-soft)', borderColor: 'var(--accent-line-strong)' },
        }}
      >
        {mode === 'dark' ? <LightModeRoundedIcon fontSize="small" /> : <DarkModeRoundedIcon fontSize="small" />}
      </IconButton>
    </Tooltip>
  );
}
