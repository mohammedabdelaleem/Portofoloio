import type { ReactNode } from 'react';
import { Box, Button, Chip, Dialog, IconButton, Stack, Typography, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import GitHubIcon from '@mui/icons-material/GitHub';
import LaunchRoundedIcon from '@mui/icons-material/LaunchRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import type { Project } from '../../types/project';
import { COLORS, GRADIENT } from '../../theme/theme';
import ProjectCover from './ProjectCover';

interface ProjectModalProps {
  project: Project | null;
  open: boolean;
  onClose: () => void;
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box component="section" sx={{ mt: 4 }}>
      <Typography
        variant="overline"
        component="h3"
        sx={{ fontFamily: '"JetBrains Mono", monospace', letterSpacing: '0.16em', color: COLORS.cyan }}
      >
        {title}
      </Typography>
      <Box sx={{ mt: 1 }}>{children}</Box>
    </Box>
  );
}

function BulletList({ items, icon }: { items: readonly string[]; icon: ReactNode }) {
  return (
    <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 1.25 }}>
      {items.map((item) => (
        <Box component="li" key={item} sx={{ display: 'flex', gap: 1.25, alignItems: 'flex-start' }}>
          <Box sx={{ color: COLORS.indigo, display: 'flex', mt: '3px', flexShrink: 0 }}>{icon}</Box>
          <Typography variant="body2" color="text.secondary">
            {item}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

export default function ProjectModal({ project, open, onClose }: ProjectModalProps) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  if (!project) return null;

  // Only a real repository link is shown; never the generic profile URL.
  const githubHref = project.githubUrl;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={fullScreen}
      fullWidth
      maxWidth="md"
      scroll="paper"
      aria-labelledby="project-modal-title"
      slotProps={{
        backdrop: { sx: { backdropFilter: 'blur(6px)', background: 'var(--backdrop)' } },
        paper: {
          sx: {
            background: 'var(--modal-bg)',
            border: `1px solid ${COLORS.border}`,
            borderRadius: fullScreen ? 0 : 4,
            backgroundImage: 'none',
          },
        },
      }}
    >
      <IconButton
        aria-label="Close project details"
        onClick={onClose}
        sx={{
          position: 'absolute',
          top: 12,
          right: 12,
          zIndex: 2,
          background: 'var(--nav-bg)',
          backdropFilter: 'blur(6px)',
          '&:hover': { background: 'var(--modal-bg)' },
        }}
      >
        <CloseRoundedIcon />
      </IconButton>

      <Box sx={{ overflowY: 'auto' }}>
        <ProjectCover project={project} aspectRatio="16 / 6" />

        <Box sx={{ p: { xs: 2.5, sm: 4 } }}>
          {project.category.length > 0 && (
            <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 0.75, mb: 1.5 }}>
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

          <Typography id="project-modal-title" variant="h4" component="h2" sx={{ fontSize: { xs: '1.6rem', sm: '2.1rem' } }}>
            {project.title}
          </Typography>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} sx={{ mt: 2.5 }}>
            {githubHref && (
              <Button
                component="a"
                href={githubHref}
                target="_blank"
                rel="noopener noreferrer"
                variant="contained"
                startIcon={<GitHubIcon />}
                sx={{ background: GRADIENT, color: 'var(--on-accent)' }}
              >
                View on GitHub
              </Button>
            )}
            {project.liveUrl && (
              <Button
                component="a"
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="outlined"
                startIcon={<LaunchRoundedIcon />}
                sx={{ color: COLORS.text, borderColor: 'var(--border-strong)' }}
              >
                Live demo
              </Button>
            )}
          </Stack>

          {project.placeholder ? (
            <Block title="Overview">
              <Typography color="text.secondary">
                Details for this project will be added soon.
              </Typography>
            </Block>
          ) : (
            <>
              <Block title="Overview">
                <Typography color="text.secondary">{project.overview ?? project.description}</Typography>
              </Block>

              {project.features && project.features.length > 0 && (
                <Block title="Main features">
                  <BulletList items={project.features} icon={<CheckCircleOutlineRoundedIcon fontSize="small" />} />
                </Block>
              )}

              {project.technologies.length > 0 && (
                <Block title="Technologies used">
                  <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 0.9 }}>
                    {project.technologies.map((tech) => (
                      <Chip
                        key={tech}
                        label={tech}
                        sx={{ background: 'var(--accent-soft)', color: 'var(--chip-fg)', border: '1px solid var(--accent-line)' }}
                      />
                    ))}
                  </Stack>
                </Block>
              )}

              {project.architecture && project.architecture.length > 0 && (
                <Block title="Architecture & implementation">
                  <BulletList items={project.architecture} icon={<ChevronRightRoundedIcon fontSize="small" />} />
                </Block>
              )}

              {project.screenshots && project.screenshots.length > 0 && (
                <Block title="Screenshots">
                  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 1.5 }}>
                    {project.screenshots.map((src, index) => (
                      <Box
                        key={src}
                        sx={{
                          aspectRatio: '16 / 10',
                          overflow: 'hidden',
                          borderRadius: 2.5,
                          border: `1px solid ${COLORS.border}`,
                          background: 'var(--bg-elevated)',
                          '&:hover img': { transform: 'scale(1.03)' },
                          '@media (prefers-reduced-motion: reduce)': { '&:hover img': { transform: 'none' } },
                        }}
                      >
                        <Box
                          component="img"
                          src={src}
                          alt={`${project.title} screenshot ${index + 1}`}
                          loading="lazy"
                          decoding="async"
                          onError={(event: React.SyntheticEvent<HTMLImageElement>) => {
                            // Hide a broken screenshot instead of showing a broken-image icon.
                            const frame = event.currentTarget.parentElement;
                            if (frame) frame.style.display = 'none';
                          }}
                          sx={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            objectPosition: 'top',
                            display: 'block',
                            transition: 'transform 0.5s ease',
                          }}
                        />
                      </Box>
                    ))}
                  </Box>
                </Block>
              )}
            </>
          )}
        </Box>
      </Box>
    </Dialog>
  );
}
