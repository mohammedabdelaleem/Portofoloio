import type { ReactElement } from 'react';
import { Box, Container, Typography } from '@mui/material';
import DnsRoundedIcon from '@mui/icons-material/DnsRounded';
import WebRoundedIcon from '@mui/icons-material/WebRounded';
import StorageRoundedIcon from '@mui/icons-material/StorageRounded';
import BuildRoundedIcon from '@mui/icons-material/BuildRounded';
import { motion } from 'framer-motion';
import { usePortfolio } from '../../data/PortfolioProvider';
import type { SkillCategory } from '../../types/skill';
import { COLORS, GRADIENT } from '../../theme/theme';
import GlassPanel from '../common/GlassPanel';
import SectionHeading from '../common/SectionHeading';

const ICONS: Record<SkillCategory['icon'], ReactElement> = {
  backend: <DnsRoundedIcon />,
  frontend: <WebRoundedIcon />,
  database: <StorageRoundedIcon />,
  tools: <BuildRoundedIcon />,
};

function SkillCard({ category, index }: { category: SkillCategory; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, delay: index * 0.08, ease: 'easeOut' }}
      style={{ height: '100%' }}
    >
    <GlassPanel
      sx={{
        p: { xs: 2.5, md: 3.25 },
        height: '100%',
        transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
        '&:hover': {
          borderColor: 'var(--accent-line-strong)',
          boxShadow: '0 24px 60px -30px var(--accent-line-strong)',
        },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.75 }}>
        <Box
          sx={{
            width: 42,
            height: 42,
            display: 'grid',
            placeItems: 'center',
            borderRadius: '12px',
            color: 'var(--on-accent)',
            background: GRADIENT,
          }}
        >
          {ICONS[category.icon]}
        </Box>
        <Typography variant="h6" component="h3">
          {category.title}
        </Typography>
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2.25 }}>
        {category.description}
      </Typography>

      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {category.skills.map((skill) => (
          <Box
            component="li"
            key={skill}
            sx={{
              px: 1.5,
              py: 0.6,
              borderRadius: 2.5,
              fontSize: 13.5,
              fontWeight: 500,
              color: COLORS.text,
              border: `1px solid ${COLORS.border}`,
              background: 'var(--surface)',
              cursor: 'default',
              transition: 'transform 0.2s ease, border-color 0.2s ease, background 0.2s ease',
              '&:hover': {
                transform: 'translateY(-2px)',
                borderColor: 'var(--cyan-line)',
                background: 'var(--cyan-soft)',
              },
              '@media (prefers-reduced-motion: reduce)': { transition: 'none', '&:hover': { transform: 'none' } },
            }}
          >
            {skill}
          </Box>
        ))}
      </Box>
    </GlassPanel>
    </motion.div>
  );
}

export default function SkillsSection() {
  const { skillCategories } = usePortfolio();
  return (
    <Box component="section" id="skills" aria-labelledby="skills-title" sx={{ py: { xs: 9, md: 14 } }}>
      <Container maxWidth="lg">
        <SectionHeading
          id="skills-title"
          eyebrow="// toolbox"
          title="Technical Skills"
          subtitle="The languages, frameworks and tools I use to build and ship web applications."
        />
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 3 }}>
          {skillCategories.map((category, index) => (
            <SkillCard key={category.id} category={category} index={index} />
          ))}
        </Box>
      </Container>
    </Box>
  );
}
