import { useState } from 'react';
import { Box, Button, Container, Dialog, IconButton, Stack, Typography } from '@mui/material';
import PictureAsPdfRoundedIcon from '@mui/icons-material/PictureAsPdfRounded';
import WorkspacePremiumRoundedIcon from '@mui/icons-material/WorkspacePremiumRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { motion } from 'framer-motion';
import { usePortfolio } from '../../data/PortfolioProvider';
import type { Certificate } from '../../types/portfolio';
import { COLORS, GRADIENT } from '../../theme/theme';
import GlassPanel from '../common/GlassPanel';
import SectionHeading from '../common/SectionHeading';

const formatDate = (iso: string | null): string | null => {
  if (!iso) return null;
  const date = new Date(`${iso}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date.toLocaleDateString('en', { month: 'short', year: 'numeric' });
};

function Preview({ certificate, onOpenImage }: { certificate: Certificate; onOpenImage: (c: Certificate) => void }) {
  const box = {
    height: 170,
    borderRadius: '14px',
    overflow: 'hidden',
    border: `1px solid ${COLORS.border}`,
    background: 'var(--surface)',
    display: 'grid',
    placeItems: 'center',
    width: '100%',
    p: 0,
  } as const;

  if (certificate.fileType === 'image' && certificate.fileUrl) {
    return (
      <Box
        component="button"
        type="button"
        onClick={() => onOpenImage(certificate)}
        aria-label={`Enlarge the ${certificate.title} certificate`}
        sx={{ ...box, cursor: 'zoom-in', '&:focus-visible': { outline: `2px solid ${COLORS.cyan}`, outlineOffset: 2 } }}
      >
        <Box component="img" src={certificate.fileUrl} alt="" loading="lazy" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </Box>
    );
  }

  return (
    <Box sx={{ ...box, color: COLORS.indigo }} aria-hidden="true">
      {certificate.fileType === 'pdf' ? <PictureAsPdfRoundedIcon sx={{ fontSize: 56 }} /> : <WorkspacePremiumRoundedIcon sx={{ fontSize: 56 }} />}
    </Box>
  );
}

export default function CertificatesSection() {
  const { certificates } = usePortfolio();
  const [zoomed, setZoomed] = useState<Certificate | null>(null);

  // Nothing to show yet, so the section stays out of the page entirely.
  if (certificates.length === 0) return null;

  return (
    <Box component="section" id="certificates" aria-labelledby="certificates-title" sx={{ py: { xs: 9, md: 14 } }}>
      <Container maxWidth="lg">
        <SectionHeading
          id="certificates-title"
          eyebrow="// credentials"
          title="Certificates"
          subtitle="Courses and credentials I have completed. Open a certificate to view the original file."
        />

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' }, gap: 3 }}>
          {certificates.map((certificate, index) => {
            const date = formatDate(certificate.issuedOn);
            return (
              <motion.div
                key={certificate.id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: (index % 3) * 0.08, ease: 'easeOut' }}
                style={{ height: '100%' }}
              >
                <GlassPanel sx={{ p: 2.5, height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Preview certificate={certificate} onOpenImage={setZoomed} />
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" component="h3" sx={{ fontSize: '1.05rem', lineHeight: 1.35 }}>
                      {certificate.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      {certificate.issuer}
                      {date ? ` · ${date}` : ''}
                    </Typography>
                  </Box>
                  <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
                    {certificate.fileUrl && (
                      <Button
                        size="small"
                        variant="contained"
                        href={certificate.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        endIcon={<OpenInNewRoundedIcon />}
                        sx={{ background: GRADIENT, color: 'var(--on-accent)', '&:hover': { filter: 'brightness(1.08)', background: GRADIENT } }}
                      >
                        {certificate.fileType === 'pdf' ? 'View PDF' : 'View'}
                      </Button>
                    )}
                    {certificate.credentialUrl && (
                      <Button
                        size="small"
                        variant="outlined"
                        href={certificate.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        startIcon={<VerifiedRoundedIcon />}
                        sx={{ color: COLORS.text, borderColor: 'var(--border-strong)' }}
                      >
                        Verify
                      </Button>
                    )}
                  </Stack>
                </GlassPanel>
              </motion.div>
            );
          })}
        </Box>
      </Container>

      <Dialog open={zoomed !== null} onClose={() => setZoomed(null)} maxWidth="lg" slotProps={{ paper: { sx: { background: 'var(--drawer-bg)', backgroundImage: 'none', m: 1.5 } } }}>
        {zoomed && (
          <Box sx={{ position: 'relative' }}>
            <IconButton aria-label="Close" onClick={() => setZoomed(null)} sx={{ position: 'absolute', top: 8, right: 8, background: 'var(--nav-bg)' }}>
              <CloseRoundedIcon />
            </IconButton>
            <Box component="img" src={zoomed.fileUrl ?? ''} alt={zoomed.title} sx={{ display: 'block', maxWidth: '100%', maxHeight: '88vh', mx: 'auto' }} />
          </Box>
        )}
      </Dialog>
    </Box>
  );
}
