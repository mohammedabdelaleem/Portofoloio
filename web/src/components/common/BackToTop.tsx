import { Fab, useScrollTrigger, Zoom } from '@mui/material';
import KeyboardArrowUpRoundedIcon from '@mui/icons-material/KeyboardArrowUpRounded';
import { COLORS } from '../../theme/theme';

export default function BackToTop() {
  const visible = useScrollTrigger({ disableHysteresis: true, threshold: 600 });

  const scrollToTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <Zoom in={visible}>
      <Fab
        size="medium"
        aria-label="Back to top"
        onClick={scrollToTop}
        sx={{
          position: 'fixed',
          right: { xs: 16, md: 28 },
          bottom: { xs: 16, md: 28 },
          zIndex: 1200,
          color: COLORS.text,
          background: 'var(--drawer-bg)',
          border: '1px solid var(--border-strong)',
          backdropFilter: 'blur(10px)',
          '&:hover': { background: 'var(--accent-line)' },
        }}
      >
        <KeyboardArrowUpRoundedIcon />
      </Fab>
    </Zoom>
  );
}
