import { useMemo, useState } from 'react';
import {
  AppBar,
  Box,
  Button,
  Container,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Toolbar,
  Typography,
  useScrollTrigger,
} from '@mui/material';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { motion } from 'framer-motion';
import { useActiveSection } from '../../hooks/useActiveSection';
import { usePortfolio } from '../../data/PortfolioProvider';
import { COLORS, GRADIENT } from '../../theme/theme';
import ThemeToggle from '../common/ThemeToggle';

const BASE_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

export default function Navbar() {
  const { profile, certificates } = usePortfolio();
  // The Certificates link only appears once at least one certificate is published.
  const NAV_ITEMS = useMemo(
    () => BASE_ITEMS.filter((item) => item.id !== 'certificates' || certificates.length > 0),
    [certificates.length],
  );
  const SECTION_IDS = useMemo(() => NAV_ITEMS.map((item) => item.id), [NAV_ITEMS]);
  const [open, setOpen] = useState(false);
  const active = useActiveSection(SECTION_IDS);
  const scrolled = useScrollTrigger({ disableHysteresis: true, threshold: 24 });

  return (
    <>
      <AppBar
        position="fixed"
        color="transparent"
        elevation={0}
        component="header"
        sx={{
          background: scrolled ? 'var(--nav-bg)' : 'transparent',
          backdropFilter: scrolled ? 'blur(16px)' : 'none',
          WebkitBackdropFilter: scrolled ? 'blur(16px)' : 'none',
          borderBottom: `1px solid ${scrolled ? COLORS.border : 'transparent'}`,
          transition: 'background 0.3s ease, border-color 0.3s ease',
          zIndex: 1300,
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ minHeight: { xs: 64, md: 72 }, justifyContent: 'space-between' }}>
            <Box
              component="a"
              href="#home"
              aria-label={`${profile.name} – back to top`}
              sx={{ display: 'flex', alignItems: 'center', gap: 1.25, textDecoration: 'none', color: 'inherit' }}
            >
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: '10px',
                  display: 'grid',
                  placeItems: 'center',
                  fontWeight: 800,
                  fontSize: 15,
                  color: 'var(--on-accent)',
                  background: GRADIENT,
                }}
              >
                MA
              </Box>
              <Typography sx={{ fontWeight: 700, display: { xs: 'none', sm: 'block' } }}>
                {profile.name}
              </Typography>
            </Box>

            <Box component="nav" aria-label="Primary" sx={{ display: { xs: 'none', md: 'flex' }, gap: 0.5 }}>
              {NAV_ITEMS.map((item) => {
                const isActive = active === item.id;
                return (
                  <Button
                    key={item.id}
                    href={`#${item.id}`}
                    aria-current={isActive ? 'page' : undefined}
                    sx={{
                      position: 'relative',
                      color: isActive ? COLORS.text : COLORS.muted,
                      px: 1.75,
                      '&:hover': { color: COLORS.text, background: 'var(--surface)' },
                    }}
                  >
                    {item.label}
                    {isActive && (
                      <Box
                        component={motion.span}
                        layoutId="nav-indicator"
                        sx={{
                          position: 'absolute',
                          left: 14,
                          right: 14,
                          bottom: 4,
                          height: 2,
                          borderRadius: 2,
                          background: GRADIENT,
                        }}
                      />
                    )}
                  </Button>
                );
              })}
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <ThemeToggle />
              <IconButton
                aria-label="Open navigation menu"
                onClick={() => setOpen(true)}
                sx={{ display: { xs: 'inline-flex', md: 'none' }, color: COLORS.text }}
              >
                <MenuRoundedIcon />
              </IconButton>
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      <Drawer
        anchor="right"
        open={open}
        onClose={() => setOpen(false)}
        slotProps={{
          paper: {
            sx: {
              width: 'min(300px, 82vw)',
              background: 'var(--drawer-bg)',
              backdropFilter: 'blur(18px)',
              borderLeft: `1px solid ${COLORS.border}`,
            },
          },
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 1.5 }}>
          <IconButton aria-label="Close navigation menu" onClick={() => setOpen(false)}>
            <CloseRoundedIcon />
          </IconButton>
        </Box>
        <List component="nav" aria-label="Mobile" sx={{ px: 1.5 }}>
          {NAV_ITEMS.map((item) => {
            const isActive = active === item.id;
            return (
              <ListItemButton
                key={item.id}
                component="a"
                href={`#${item.id}`}
                onClick={() => setOpen(false)}
                aria-current={isActive ? 'page' : undefined}
                selected={isActive}
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  '&.Mui-selected': { background: 'var(--accent-soft)' },
                }}
              >
                <ListItemText
                  primary={item.label}
                  slotProps={{ primary: { sx: { fontWeight: isActive ? 700 : 500 } } }}
                />
              </ListItemButton>
            );
          })}
        </List>
      </Drawer>
    </>
  );
}
