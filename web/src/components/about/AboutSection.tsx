import { Box, Container, Typography } from '@mui/material';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import TranslateRoundedIcon from '@mui/icons-material/TranslateRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import MilitaryTechRoundedIcon from '@mui/icons-material/MilitaryTechRounded';
import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import type { FactKind } from '../../types/portfolio';
import { usePortfolio } from '../../data/PortfolioProvider';
import { COLORS } from '../../theme/theme';
import GlassPanel from '../common/GlassPanel';
import SectionHeading from '../common/SectionHeading';

const FACT_ICONS: Record<FactKind, ReactNode> = {
  Education: <SchoolRoundedIcon />,
  Work: <MilitaryTechRoundedIcon />,
  Language: <TranslateRoundedIcon />,
  Other: <StarRoundedIcon />,
};

function Fact({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <GlassPanel sx={{ p: 2.5, display: 'flex', gap: 2 }}>
      <Box
        sx={{
          width: 40,
          height: 40,
          flexShrink: 0,
          display: 'grid',
          placeItems: 'center',
          borderRadius: '12px',
          color: COLORS.indigo,
          background: 'var(--accent-soft)',
        }}
      >
        {icon}
      </Box>
      <Box>
        <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
        <Typography variant="body2" color="text.secondary" component="div">
          {children}
        </Typography>
      </Box>
    </GlassPanel>
  );
}

export default function AboutSection() {
  const { profile } = usePortfolio();
  return (
    <Box component="section" id="about" aria-labelledby="about-title" sx={{ py: { xs: 9, md: 14 } }}>
      <Container maxWidth="lg">
        <SectionHeading id="about-title" eyebrow="// about" title="About Me" />

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.2fr 0.8fr' }, gap: { xs: 4, md: 7 } }}>
          <Box
            component={motion.div}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            sx={{ display: 'grid', gap: 2.25, alignContent: 'start' }}
          >
            {profile.aboutParagraphs.map((text) => (
              <Typography key={text} color="text.secondary" sx={{ fontSize: { xs: '1rem', md: '1.08rem' } }}>
                {text}
              </Typography>
            ))}
          </Box>

          <Box
            component={motion.div}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }}
            sx={{ display: 'grid', gap: 2, alignContent: 'start' }}
          >
            {profile.facts.map((fact) => (
              <Fact key={`${fact.kind}-${fact.title}`} icon={FACT_ICONS[fact.kind] ?? FACT_ICONS.Other} title={fact.title}>
                {fact.text.split('\n').map((line, i) => (
                  <span key={i}>
                    {i > 0 && <br />}
                    {line}
                  </span>
                ))}
              </Fact>
            ))}
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
