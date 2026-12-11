import type { ReactNode } from 'react';
import { Box, Button, Container, Typography } from '@mui/material';
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import GitHubIcon from '@mui/icons-material/GitHub';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import PhoneRoundedIcon from '@mui/icons-material/PhoneRounded';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import { m } from 'framer-motion';
import { CONTACT_EXTRAS, CV_FILENAME, CV_URL } from '../../data/profile';
import { usePortfolio } from '../../data/PortfolioProvider';
import { COLORS } from '../../theme/theme';
import GlassPanel from '../common/GlassPanel';
import SectionHeading from '../common/SectionHeading';
import ContactForm from './ContactForm';

interface ChannelProps {
  icon: ReactNode;
  label: string;
  value: string;
  href: string;
  external?: boolean;
  /** Render without a link (e.g. location). */
  plain?: boolean;
  /** Break points allowed inside the value (used for the email so it wraps only at '@'). */
  breakAtAt?: boolean;
}

function Channel({ icon, label, value, href, external = true, plain = false, breakAtAt = false }: ChannelProps) {
  const parts = breakAtAt ? value.split('@') : [value];
  return (
    <Box
      component={plain ? 'div' : 'a'}
      {...(plain ? {} : { href })}
      {...(!plain && external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        p: 2,
        borderRadius: 3,
        textDecoration: 'none',
        color: 'inherit',
        border: `1px solid ${COLORS.border}`,
        background: 'var(--surface)',
        transition: 'all 0.25s ease',
        '&:hover': {
          borderColor: 'var(--accent-line-strong)',
          background: 'var(--accent-soft)',
          transform: 'translateX(4px)',
        },
        '@media (prefers-reduced-motion: reduce)': { transition: 'none', '&:hover': { transform: 'none' } },
      }}
    >
      <Box
        sx={{
          width: 42,
          height: 42,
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
      <Box sx={{ minWidth: 0, flexGrow: 1 }}>
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>
        <Typography sx={{ fontWeight: 600, overflowWrap: 'break-word', wordBreak: 'normal' }}>
          {parts.length === 2 ? (
            <>
              {parts[0]}
              <wbr />@{parts[1]}
            </>
          ) : (
            value
          )}
        </Typography>
      </Box>
      {!plain && <ArrowOutwardRoundedIcon fontSize="small" sx={{ color: COLORS.muted }} />}
    </Box>
  );
}

export default function ContactSection() {
  const { profile } = usePortfolio();
  return (
    <Box component="section" id="contact" aria-labelledby="contact-title" sx={{ py: { xs: 9, md: 14 } }}>
      <Container maxWidth="lg">
        <SectionHeading
          id="contact-title"
          eyebrow="// contact"
          title="Let’s build something together"
          subtitle="I am open to junior full-stack and backend opportunities. Send me a message and I will get back to you."
        />

        <Box
          component={m.div}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '0.85fr 1.15fr' }, gap: { xs: 4, md: 6 } }}
        >
          <Box sx={{ display: 'grid', gap: 1.75, alignContent: 'start' }}>
            <Channel
              icon={<MailOutlineRoundedIcon />}
              label="Email"
              value={profile.email}
              href={`mailto:${profile.email}`}
              external={false}
              breakAtAt
            />
            {CONTACT_EXTRAS.phone && (
              <Channel
                icon={<PhoneRoundedIcon />}
                label="Phone"
                value={CONTACT_EXTRAS.phone}
                href={`tel:${CONTACT_EXTRAS.phone.replace(/[^\d+]/g, '')}`}
                external={false}
              />
            )}
            {(CONTACT_EXTRAS.city ?? profile.location) && (
              <Channel icon={<PlaceOutlinedIcon />} label="Location" value={(CONTACT_EXTRAS.city ?? profile.location) as string} href="" plain />
            )}
            <Channel icon={<LinkedInIcon />} label="LinkedIn" value={profile.fullName ?? profile.name} href={profile.linkedin} />
            <Channel icon={<GitHubIcon />} label="GitHub" value={`@${profile.github.replace(/\/+$/, '').split('/').pop()}`} href={profile.github} />
            {CONTACT_EXTRAS.availability && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, px: 0.5, color: COLORS.muted, fontSize: 14 }}>
                <Box
                  aria-hidden="true"
                  sx={{ width: 9, height: 9, borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 0 4px rgba(34,197,94,0.18)' }}
                />
                {CONTACT_EXTRAS.availability}
              </Box>
            )}
            <Button
              component="a"
              href={CV_URL}
              download={CV_FILENAME}
              variant="outlined"
              startIcon={<DownloadRoundedIcon />}
              sx={{ alignSelf: 'start', color: COLORS.text, borderColor: 'var(--border-strong)' }}
            >
              Download CV
            </Button>
          </Box>

          <GlassPanel sx={{ p: { xs: 2.5, md: 4 } }}>
            <ContactForm />
          </GlassPanel>
        </Box>
      </Container>
    </Box>
  );
}
