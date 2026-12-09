import { Box } from '@mui/material';
import { AnimatePresence, motion } from 'framer-motion';
import type { Project } from '../../types/project';
import ProjectCard from './ProjectCard';

interface ProjectGridProps {
  projects: readonly Project[];
  revealedId: number | null;
  onOpen: (project: Project) => void;
  onReveal: (id: number | null) => void;
}

export default function ProjectGrid({ projects, revealedId, onOpen, onReveal }: ProjectGridProps) {
  return (
    <Box
      role="list"
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))' },
        gap: { xs: 2.5, md: 3.5 },
        // Room for the scale-up on hover without clipping.
        py: 1,
      }}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {projects.map((project) => (
          <motion.div
            key={project.id}
            role="listitem"
            layout
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            style={{ height: '100%' }}
          >
            <ProjectCard
              project={project}
              revealed={revealedId === project.id}
              onOpen={onOpen}
              onReveal={onReveal}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </Box>
  );
}
