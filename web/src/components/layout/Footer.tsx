import { Box, Container, IconButton, Stack, Typography } from '@mui/material';
import GitHubIcon from '@mui/icons-material/GitHub';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded';
import { usePortfolio } from '../../data/PortfolioProvider';
import { COLORS } from '../../theme/theme';

export default function Footer() {
  const { profile } = usePortfolio();
  return (
    <Box
      component="footer"
      sx={{ position: 'relative', zIndex: 1, borderTop: `1px solid ${COLORS.border}`, py: 4, mt: 4 }}
    >
      <Container maxWidth="lg">
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{ alignItems: 'center', justifyContent: 'space-between' }}
        >
          <Typography variant="body2" color="text.secondary">
            © {new Date().getFullYear()} {profile.name}. Built with React, TypeScript and Material UI.
          </Typography>
          <Stack direction="row" spacing={0.5}>
            <IconButton
              component="a"
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
            >
              <GitHubIcon fontSize="small" />
            </IconButton>
            <IconButton
              component="a"
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
            >
              <LinkedInIcon fontSize="small" />
            </IconButton>
            <IconButton component="a" href={`mailto:${profile.email}`} aria-label="Send an email">
              <MailOutlineRoundedIcon fontSize="small" />
            </IconButton>
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}
