import { Box } from '@mui/material';
import type { BoxProps } from '@mui/material';
import { forwardRef } from 'react';

/** Frosted-glass surface used by cards, panels and dialogs. */
const GlassPanel = forwardRef<HTMLDivElement, BoxProps>(function GlassPanel(
  { sx, children, ...rest },
  ref,
) {
  return (
    <Box
      ref={ref}
      {...rest}
      sx={[
        {
          background: 'linear-gradient(160deg, var(--glass-from), var(--glass-to))',
          border: '1px solid var(--border)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          borderRadius: 4,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {children}
    </Box>
  );
});

export default GlassPanel;
