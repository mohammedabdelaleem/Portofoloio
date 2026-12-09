import { Box, Typography } from '@mui/material';
import { motion } from 'framer-motion';
import { COLORS, GRADIENT } from '../../theme/theme';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  id?: string;
}

export default function SectionHeading({ eyebrow, title, subtitle, id }: SectionHeadingProps) {
  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      sx={{ mb: { xs: 4, md: 6 }, maxWidth: 720 }}
    >
      <Typography
        variant="overline"
        sx={{
          fontFamily: '"JetBrains Mono", monospace',
          letterSpacing: '0.18em',
          color: COLORS.cyan,
          fontWeight: 500,
        }}
      >
        {eyebrow}
      </Typography>
      <Typography
        id={id}
        variant="h2"
        component="h2"
        sx={{
          fontSize: { xs: '2rem', md: '2.9rem' },
          mt: 0.5,
          background: GRADIENT,
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
          width: 'fit-content',
        }}
      >
        {title}
      </Typography>
      {subtitle && (
        <Typography color="text.secondary" sx={{ mt: 1.5, fontSize: { xs: '1rem', md: '1.08rem' } }}>
          {subtitle}
        </Typography>
      )}
    </Box>
  );
}
