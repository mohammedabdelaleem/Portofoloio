import { Box, keyframes } from '@mui/material';
import { COLORS } from '../../theme/theme';

const drift = keyframes`
  0%   { transform: translate3d(0, 0, 0) scale(1); }
  50%  { transform: translate3d(40px, -30px, 0) scale(1.08); }
  100% { transform: translate3d(0, 0, 0) scale(1); }
`;

interface BlobProps {
  color: string;
  size: number;
  top: string;
  left: string;
  delay?: number;
}

function Blob({ color, size, top, left, delay = 0 }: BlobProps) {
  return (
    <Box
      sx={{
        position: 'absolute',
        top,
        left,
        width: size,
        height: size,
        borderRadius: '50%',
        background: `radial-gradient(circle, ${color} 0%, transparent 65%)`,
        filter: 'blur(40px)',
        opacity: 'var(--blob-opacity)',
        animation: `${drift} 24s ease-in-out ${delay}s infinite`,
        '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
      }}
    />
  );
}

/** Fixed, pointer-transparent background: soft glows plus a faint grid. */
export default function AmbientBackground() {
  return (
    <Box
      aria-hidden="true"
      sx={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        background: COLORS.bg,
      }}
    >
      <Blob color="var(--indigo)" size={620} top="-12%" left="-8%" />
      <Blob color="var(--cyan)" size={560} top="30%" left="62%" delay={-8} />
      <Blob color="var(--violet)" size={520} top="68%" left="8%" delay={-14} />
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(var(--grid-line) 1px, transparent 1px), linear-gradient(90deg, var(--grid-line) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(ellipse at 50% 30%, #000 0%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 50% 30%, #000 0%, transparent 75%)',
        }}
      />
    </Box>
  );
}
