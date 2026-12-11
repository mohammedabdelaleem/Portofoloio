import { useState } from 'react';
import { Box } from '@mui/material';
import CodeRoundedIcon from '@mui/icons-material/CodeRounded';
import type { Project } from '../../types/project';

const GRADIENTS: ReadonlyArray<readonly [string, string]> = [
  ['#312e81', '#0e7490'],
  ['#4c1d95', '#1e40af'],
  ['#134e4a', '#3730a3'],
  ['#581c87', '#0f766e'],
  ['#1e3a8a', '#6d28d9'],
];

interface ProjectCoverProps {
  project: Project;
  /** Extra styles for the wrapper (aspect ratio, radius, ...). */
  aspectRatio?: string;
}

/**
 * Shows the project's cover image. When there is none (or it fails to load) it
 * renders a generated gradient with the project's initials instead....
 */
export default function ProjectCover({ project, aspectRatio = '16 / 10' }: ProjectCoverProps) {
  const [failed, setFailed] = useState(false);
  const [from, to] = GRADIENTS[project.id % GRADIENTS.length] ?? GRADIENTS[0]!;
  const initials = project.title
    .split(/[\s–-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <Box
      className="cover"
      sx={{ position: 'relative', width: '100%', aspectRatio, overflow: 'hidden', background: 'var(--bg-elevated)' }}
    >
      {project.image && !failed ? (
        <Box
          component="img"
          src={project.image}
          alt={`${project.title} cover`}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          sx={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
            transition: 'transform 0.7s cubic-bezier(0.2, 0.7, 0.2, 1)',
          }}
          className="cover-media"
        />
      ) : (
        <Box
          aria-hidden="true"
          className="cover-media"
          sx={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            background: `radial-gradient(circle at 20% 15%, ${from} 0%, transparent 60%), linear-gradient(135deg, ${from}, ${to})`,
            transition: 'transform 0.7s cubic-bezier(0.2, 0.7, 0.2, 1)',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
          <CodeRoundedIcon sx={{ position: 'absolute', top: 14, right: 14, color: 'rgba(255,255,255,0.35)' }} />
          <Box
            sx={{
              position: 'relative',
              fontSize: { xs: 52, md: 60 },
              fontWeight: 800,
              letterSpacing: '-0.04em',
              color: 'rgba(255,255,255,0.88)',
              textShadow: '0 8px 30px rgba(0,0,0,0.35)',
            }}
          >
            {initials}
          </Box>
        </Box>
      )}
    </Box>
  );
}
