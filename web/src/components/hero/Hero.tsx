import { useEffect, useState } from 'react';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import { CV_FILENAME, CV_URL, PROFILE_PHOTO_URL } from '../../data/profile';
import { Box, Button, Container, IconButton, Stack, Tooltip, Typography, keyframes } from '@mui/material';
import GitHubIcon from '@mui/icons-material/GitHub';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded';
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded';
import { m } from 'framer-motion';
import { usePortfolio } from '../../data/PortfolioProvider';
import { useTypewriter } from '../../hooks/useTypewriter';
import { COLORS, GRADIENT } from '../../theme/theme';
import GlassPanel from '../common/GlassPanel';

const blink = keyframes`
  0%, 49% { opacity: 1; }
  50%, 100% { opacity: 0; }
`;

/** Small "code window" that summarizes the stack, using only facts from the CV. */
function CodeCard() {
  const key = { color: 'var(--code-key)' };
  const str = { color: 'var(--code-str)' };
  const punct = { color: COLORS.muted };
  return (
    <GlassPanel
      aria-hidden="true"
      sx={{
        p: 0,
        overflow: 'hidden',
        fontFamily: '"JetBrains Mono", monospace',
        fontSize: 13.5,
        boxShadow: '0 30px 80px -30px var(--accent-line-strong)',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, px: 2, py: 1.5, borderBottom: `1px solid ${COLORS.border}` }}>
        {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
          <Box key={c} sx={{ width: 10, height: 10, borderRadius: '50%', background: c, opacity: 0.85 }} />
        ))}
        <Typography sx={{ ml: 1.5, fontSize: 12, color: COLORS.muted, fontFamily: 'inherit' }}>
          developer.ts
        </Typography>
      </Box>
      <Box component="pre" sx={{ m: 0, p: 2.5, lineHeight: 1.9, color: COLORS.text, overflowX: 'auto' }}>
        <span style={{ color: 'var(--code-kw)' }}>const</span> developer <span style={punct}>=</span> {'{'}
        {'\n'}  <span style={key}>role</span>
        <span style={punct}>: </span>
        <span style={str}>"Full-Stack Developer"</span>
        <span style={punct}>,</span>
        {'\n'}  <span style={key}>backend</span>
        <span style={punct}>: [</span>
        <span style={str}>"C#"</span>
        <span style={punct}>, </span>
        <span style={str}>"ASP.NET Core"</span>
        <span style={punct}>,</span>
        {'\n'}    <span style={str}>"EF Core"</span>
        <span style={punct}>, </span>
        <span style={str}>"SQL Server"</span>
        <span style={punct}>],</span>
        {'\n'}  <span style={key}>frontend</span>
        <span style={punct}>: [</span>
        <span style={str}>"React"</span>
        <span style={punct}>, </span>
        <span style={str}>"TypeScript"</span>
        <span style={punct}>, </span>
        <span style={str}>"MUI"</span>
        <span style={punct}>],</span>
        {'\n'}  <span style={key}>realtime</span>
        <span style={punct}>: </span>
        <span style={str}>"SignalR"</span>
        <span style={punct}>,</span>
        {'\n'}  <span style={key}>focus</span>
        <span style={punct}>: </span>
        <span style={str}>"clean, maintainable code"</span>
        <span style={punct}>,</span>
        {'\n'}
        {'}'};
      </Box>
    </GlassPanel>
  );
}

/** Large portrait with a soft gradient glow behind it. */
function ProfilePhoto({ src, name }: { src: string; name: string }) {
  // Show the locally hosted portrait immediately, then swap to the admin-uploaded photo once it has loaded.
  const [shown, setShown] = useState(PROFILE_PHOTO_URL);
  useEffect(() => {
    if (!src || src === PROFILE_PHOTO_URL) {
      setShown(PROFILE_PHOTO_URL);
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) setShown(src);
    };
    img.src = src; // on error we simply keep the local portrait
    return () => {
      cancelled = true;
    };
  }, [src]);

  return (
    <Box sx={{ position: 'relative', width: '100%', maxWidth: { xs: 300, sm: 360, md: 440 }, mx: { xs: 'auto', md: 0 }, ml: { md: 'auto' } }}>
      <Box
        aria-hidden="true"
        sx={{ position: 'absolute', inset: -3, borderRadius: '32px', background: GRADIENT, opacity: 0.85, filter: 'blur(22px)' }}
      />
      <Box
        sx={{
          position: 'relative',
          aspectRatio: '4 / 5',
          borderRadius: '30px',
          overflow: 'hidden',
          border: `1px solid ${COLORS.border}`,
          background: 'var(--surface)',
          boxShadow: '0 40px 90px -40px var(--accent-glow)',
        }}
      >
        <Box
          component="img"
          src={shown}
          alt={`Portrait of ${name}`}
          width={800}
          height={1000}
          decoding="async"
          fetchPriority="high"
          sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      </Box>
    </Box>
  );
}

export default function Hero() {
  const { profile } = usePortfolio();
  const typed = useTypewriter(profile.heroRoles);
  const SOCIALS = [
    { label: 'GitHub', href: profile.github, icon: <GitHubIcon />, external: true },
    { label: 'LinkedIn', href: profile.linkedin, icon: <LinkedInIcon />, external: true },
    { label: 'Email', href: `mailto:${profile.email}`, icon: <MailOutlineRoundedIcon />, external: false },
  ] as const;

  return (
    <Box
      component="section"
      id="home"
      aria-labelledby="hero-title"
      sx={{ minHeight: '100svh', display: 'flex', alignItems: 'center', pt: { xs: 12, md: 10 }, pb: { xs: 8, md: 6 } }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1.15fr 0.85fr' },
            gap: { xs: 6, md: 8 },
            alignItems: 'center',
          }}
        >
          <Box component={m.div} initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: 'easeOut' }}>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                px: 1.5,
                py: 0.5,
                mb: 3,
                borderRadius: 99,
                border: `1px solid ${COLORS.border}`,
                background: 'var(--surface)',
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 12.5,
                color: COLORS.muted,
              }}
            >
              <Box sx={{ width: 7, height: 7, borderRadius: '50%', background: COLORS.cyan, boxShadow: `0 0 10px ${COLORS.cyan}` }} />
              {profile.title}
            </Box>

            <Typography variant="body1" color="text.secondary" sx={{ mb: 1 }}>
              Hi, I’m
            </Typography>
            <Typography
              id="hero-title"
              variant="h1"
              component="h1"
              sx={{
                fontSize: { xs: '2.8rem', sm: '3.8rem', md: '4.6rem' },
                background: GRADIENT,
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
                width: 'fit-content',
                pb: 0.5,
              }}
            >
              {profile.name}
            </Typography>

            <Typography
              component="p"
              sx={{
                mt: 2,
                minHeight: { xs: 56, sm: 36 },
                fontSize: { xs: '1.15rem', md: '1.4rem' },
                fontWeight: 600,
                color: COLORS.text,
              }}
            >
              <Box component="span" className="sr-only" sx={{
                  position: 'absolute',
                  width: '1px',
                  height: '1px',
                  margin: '-1px',
                  overflow: 'hidden',
                  clip: 'rect(0 0 0 0)',
                  whiteSpace: 'nowrap',
                }}>
                {profile.heroRoles.join(', ')}
              </Box>
              <span aria-hidden="true">
                {typed}
                <Box
                  component="span"
                  sx={{
                    display: 'inline-block',
                    width: 2,
                    height: '1.1em',
                    ml: 0.5,
                    verticalAlign: 'text-bottom',
                    background: COLORS.cyan,
                    animation: `${blink} 1s steps(1) infinite`,
                    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
                  }}
                />
              </span>
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 2.5, maxWidth: 560, fontSize: { xs: '1rem', md: '1.1rem' } }}>
              {profile.intro}
            </Typography>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 4 }}>
              <Button
                href="#projects"
                size="large"
                variant="contained"
                endIcon={<ArrowDownwardRoundedIcon />}
                sx={{
                  background: GRADIENT,
                  color: 'var(--on-accent)',
                  boxShadow: '0 12px 40px -12px var(--accent-glow)',
                  '&:hover': { filter: 'brightness(1.08)', background: GRADIENT },
                }}
              >
                View My Projects
              </Button>
              <Button
                href="#contact"
                size="large"
                variant="outlined"
                sx={{
                  color: COLORS.text,
                  borderColor: 'var(--border-strong)',
                  '&:hover': { borderColor: COLORS.cyan, background: 'var(--cyan-soft)' },
                }}
              >
                Contact Me
              </Button>
              <Button
                component="a"
                href={CV_URL}
                download={CV_FILENAME}
                size="large"
                variant="outlined"
                startIcon={<DownloadRoundedIcon />}
                sx={{
                  color: COLORS.text,
                  borderColor: 'var(--border-strong)',
                  '&:hover': { borderColor: COLORS.indigo, background: 'var(--accent-soft)' },
                }}
              >
                Download CV
              </Button>
            </Stack>

            <Stack direction="row" spacing={1} sx={{ mt: 4 }}>
              {SOCIALS.map((s) => (
                <Tooltip key={s.label} title={s.label}>
                  <IconButton
                    component="a"
                    href={s.href}
                    aria-label={s.label}
                    {...(s.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    sx={{
                      color: COLORS.muted,
                      border: `1px solid ${COLORS.border}`,
                      transition: 'all 0.25s ease',
                      '&:hover': { color: COLORS.text, borderColor: COLORS.indigo, transform: 'translateY(-3px)', background: 'var(--accent-soft)' },
                    }}
                  >
                    {s.icon}
                  </IconButton>
                </Tooltip>
              ))}
            </Stack>
          </Box>

          <Box
            component={m.div}
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
            sx={{
              display: profile.photoUrl ? 'block' : { xs: 'none', md: 'block' },
              order: profile.photoUrl ? { xs: -1, md: 0 } : 0,
            }}
          >
            {profile.photoUrl ? <ProfilePhoto src={profile.photoUrl} name={profile.name} /> : <CodeCard />}
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
