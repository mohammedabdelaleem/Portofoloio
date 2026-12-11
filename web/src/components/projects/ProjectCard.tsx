import type { KeyboardEvent, MouseEvent } from 'react';
import { Box, Button, Chip, IconButton, Stack, Tooltip, Typography, useMediaQuery } from '@mui/material';
import GitHubIcon from '@mui/icons-material/GitHub';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import type { Project } from '../../types/project';
import { COLORS } from '../../theme/theme';
import ProjectCover from './ProjectCover';

interface ProjectCardProps {
  project: Project;
  /** True when this card's overlay is open via tap (touch devices). */
  revealed: boolean;
  onOpen: (project: Project) => void;
  onReveal: (id: number | null) => void;
}

const MAX_BADGES_ON_CARD = 4;
const MAX_BADGES_IN_OVERLAY = 6;
const MAX_PREVIEW_FEATURES = 2;

export default function ProjectCard({ project, revealed, onOpen, onReveal }: ProjectCardProps) {
  // Hover is a mouse affordance; touch devices use tap-to-reveal instead.
  const canHover = useMediaQuery('(hover: hover) and (pointer: fine)');

  // Only a real repository link is ever shown; never fall back to the generic profile URL.
  const githubHref = project.githubUrl;
  const githubLabel = `${project.title} on GitHub`;
  const extraBadges = Math.max(0, project.technologies.length - MAX_BADGES_ON_CARD);
  const previewFeatures = project.features?.slice(0, MAX_PREVIEW_FEATURES) ?? [];

  const handleClick = () => {
    if (canHover) onOpen(project);
    else onReveal(revealed ? null : project.id);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onOpen(project);
    }
  };

  const stop = (event: MouseEvent) => event.stopPropagation();

  return (
    <Box
      component="article"
      tabIndex={0}
      aria-label={`${project.title}. Press Enter to open details.`}
      data-revealed={revealed}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      sx={{
        position: 'relative',
        height: '100%',
        cursor: 'pointer',
        borderRadius: 4,
        outlineOffset: 4,
        transition: 'transform 0.45s cubic-bezier(0.2, 0.7, 0.2, 1), box-shadow 0.45s ease',
        willChange: 'transform',
        // Overlay visibility: keyboard focus, tap-to-reveal, and (pointer devices) hover.
        '&:focus-visible .overlay, &:has(:focus-visible) .overlay, &[data-revealed="true"] .overlay': {
          opacity: 1,
          pointerEvents: 'auto',
        },
        '&:focus-visible .overlay-content, &:has(:focus-visible) .overlay-content, &[data-revealed="true"] .overlay-content':
          { transform: 'translateY(0)' },
        '&:focus-visible .cover-media, &[data-revealed="true"] .cover-media': { transform: 'scale(1.08)' },
        '@media (hover: hover) and (pointer: fine)': {
          '&:hover': {
            transform: 'scale(1.045)',
            zIndex: 5,
            boxShadow: 'var(--card-hover-shadow)',
          },
          '&:hover .overlay': { opacity: 1, pointerEvents: 'auto' },
          '&:hover .overlay-content': { transform: 'translateY(0)' },
          '&:hover .cover-media': { transform: 'scale(1.08)' },
        },
        '@media (prefers-reduced-motion: reduce)': {
          transition: 'none',
          '&:hover': { transform: 'none' },
          '& .cover-media': { transition: 'none' },
        },
      }}
    >
      <Box
        sx={{
          position: 'relative',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          borderRadius: 4,
          border: `1px solid ${COLORS.border}`,
          background: 'linear-gradient(170deg, var(--glass-from), var(--glass-to))',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
        }}
      >
        <ProjectCover project={project} />

        {/* Base card content */}
        <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.25, flexGrow: 1 }}>
          <Typography variant="h6" component="h3" sx={{ lineHeight: 1.3 }}>
            {project.title}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            title={project.description}
            sx={{
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              lineHeight: 1.5,
              minHeight: '3em', // always reserve two lines so cards stay aligned
            }}
          >
            {project.description}
          </Typography>

          <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 0.75, mt: 'auto', pt: 0.5 }}>
            {project.placeholder ? (
              <Chip size="small" label="Coming soon" variant="outlined" sx={{ borderColor: COLORS.border, color: COLORS.muted }} />
            ) : (
              <>
                {project.technologies.slice(0, MAX_BADGES_ON_CARD).map((tech) => (
                  <Chip
                    key={tech}
                    size="small"
                    label={tech}
                    sx={{ background: 'var(--accent-soft)', color: 'var(--chip-fg)', border: '1px solid var(--accent-line)' }}
                  />
                ))}
                {extraBadges > 0 && (
                  <Chip size="small" label={`+${extraBadges}`} sx={{ background: 'var(--surface-strong)', color: COLORS.muted }} />
                )}
              </>
            )}
          </Stack>
        </Box>

        {/* Netflix-style overlay */}
        <Box
          className="overlay"
          sx={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'flex-end',
            opacity: 0,
            pointerEvents: 'none',
            transition: 'opacity 0.35s ease',
            overflow: 'hidden',
            background:
              'linear-gradient(180deg, var(--overlay-top) 0%, var(--overlay-solid) 30%, var(--overlay-solid) 100%)',
          }}
        >
          <Box
            className="overlay-content"
            sx={{
              width: '100%',
              p: 2.5,
              display: 'flex',
              flexDirection: 'column',
              gap: 1.5,
              transform: 'translateY(14px)',
              transition: 'transform 0.45s cubic-bezier(0.2, 0.7, 0.2, 1)',
              '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
            }}
          >
            {project.category.length > 0 && (
              <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 0.75 }}>
                {project.category.map((cat) => (
                  <Chip
                    key={cat}
                    size="small"
                    label={cat}
                    sx={{ background: 'var(--cyan-soft)', color: COLORS.cyan, border: '1px solid var(--cyan-line)' }}
                  />
                ))}
              </Stack>
            )}

            <Typography variant="h6" component="p" sx={{ lineHeight: 1.3 }}>
              {project.title}
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
            >
              {project.placeholder ? 'Details for this project will be added soon.' : project.description}
            </Typography>

            {previewFeatures.length > 0 && (
              <Box component="ul" sx={{ m: 0, pl: 2.25, color: COLORS.muted, fontSize: 13, '& li': { mb: 0.5 } }}>
                {previewFeatures.map((feature) => (
                  <Box
                    component="li"
                    key={feature}
                    sx={{ display: 'list-item', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                  >
                    {feature}
                  </Box>
                ))}
              </Box>
            )}

            {project.technologies.length > 0 && (
              <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 0.75 }}>
                {project.technologies.slice(0, MAX_BADGES_IN_OVERLAY).map((tech) => (
                  <Chip
                    key={tech}
                    size="small"
                    label={tech}
                    sx={{ background: 'var(--surface-strong)', color: COLORS.text }}
                  />
                ))}
                {project.technologies.length > MAX_BADGES_IN_OVERLAY && (
                  <Chip
                    size="small"
                    label={`+${project.technologies.length - MAX_BADGES_IN_OVERLAY}`}
                    sx={{ background: 'var(--surface-strong)', color: COLORS.muted }}
                  />
                )}
              </Stack>
            )}

            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mt: 0.5 }}>
              <Button
                size="small"
                variant="contained"
                endIcon={<ArrowOutwardRoundedIcon />}
                onClick={(event) => {
                  stop(event);
                  onOpen(project);
                }}
                sx={{ background: 'linear-gradient(120deg, var(--indigo), var(--cyan))', color: 'var(--on-accent)', borderRadius: 2.5 }}
              >
                View details
              </Button>
              {githubHref && (
              <Tooltip title={githubLabel}>
                <IconButton
                  component="a"
                  href={githubHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={githubLabel}
                  onClick={stop}
                  sx={{
                    color: COLORS.text,
                    border: `1px solid ${COLORS.border}`,
                    '&:hover': { background: 'var(--surface-hover)' },
                  }}
                >
                  <GitHubIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              )}
            </Stack>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
