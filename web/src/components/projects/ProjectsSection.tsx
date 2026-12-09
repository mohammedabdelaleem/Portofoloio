import { Suspense, lazy, useState } from 'react';
import { Box, Container, Typography } from '@mui/material';
import { AnimatePresence } from 'framer-motion';
import { HIDE_EMPTY_FILTERS } from '../../data/filters';
import { usePortfolio } from '../../data/PortfolioProvider';
import { useProjectFilter } from '../../hooks/useProjectFilter';
import type { Project } from '../../types/project';
import { COLORS } from '../../theme/theme';
import SectionHeading from '../common/SectionHeading';
import EmptyState from './EmptyState';
import FilterBar from './FilterBar';
import ProjectGrid from './ProjectGrid';

// The modal is only needed after a click, so keep it out of the first bundle.
const ProjectModal = lazy(() => import('./ProjectModal'));

export default function ProjectsSection() {
  const { projects, filterGroups } = usePortfolio();
  const { selectedId, selectedOption, filtered, counts, total, select, reset } = useProjectFilter(
    projects,
    filterGroups,
  );
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [revealedId, setRevealedId] = useState<number | null>(null);

  const handleSelect = (id: string) => {
    setRevealedId(null);
    select(id);
  };

  const handleReset = () => {
    setRevealedId(null);
    reset();
  };

  const handleOpen = (project: Project) => {
    setActiveProject(project);
    setModalOpen(true);
  };

  return (
    <Box component="section" id="projects" aria-labelledby="projects-title" sx={{ py: { xs: 9, md: 14 } }}>
      <Container maxWidth="lg">
        <SectionHeading
          id="projects-title"
          eyebrow="// selected work"
          title="Projects"
          subtitle="Web applications I have built with ASP.NET Core, Entity Framework Core and SQL Server. Filter by technology or type, then open a project for the details."
        />

        <FilterBar
          groups={filterGroups}
          selectedId={selectedId}
          counts={counts}
          hideEmpty={HIDE_EMPTY_FILTERS}
          onSelect={handleSelect}
        />

        <Typography
          role="status"
          aria-live="polite"
          sx={{ mt: 3.5, mb: 2, fontFamily: '"JetBrains Mono", monospace', fontSize: 13, color: COLORS.muted }}
        >
          Showing {filtered.length} of {total} {total === 1 ? 'project' : 'projects'}
          {selectedOption ? ` · ${selectedOption.label}` : ''}
        </Typography>

        {filtered.length > 0 ? (
          <ProjectGrid
            projects={filtered}
            revealedId={revealedId}
            onOpen={handleOpen}
            onReveal={setRevealedId}
          />
        ) : (
          <AnimatePresence>
            <EmptyState filterLabel={selectedOption?.label ?? ''} onReset={handleReset} />
          </AnimatePresence>
        )}
      </Container>

      <Suspense fallback={null}>
        {activeProject && (
          <ProjectModal project={activeProject} open={modalOpen} onClose={() => setModalOpen(false)} />
        )}
      </Suspense>
    </Box>
  );
}
