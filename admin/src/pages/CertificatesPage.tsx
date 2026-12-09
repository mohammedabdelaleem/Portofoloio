import { useState } from 'react';
import {
  Box, Button, Checkbox, Chip, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, IconButton, Paper, Stack, TextField, Typography,
} from '@mui/material';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import PictureAsPdfRoundedIcon from '@mui/icons-material/PictureAsPdfRounded';
import { ApiError, assetUrl, http } from '../api/client';
import type { Certificate, CertificateInput } from '../api/types';
import { ConfirmDialog, ErrorNote, ImageField, Loading, PageHeader, useLoad, useToast } from '../components/common';

export default function CertificatesPage() {
  const { data, error, loading, reload } = useLoad(() => http.get<Certificate[]>('/api/admin/certificates'));
  const toast = useToast();
  const [editing, setEditing] = useState<{ id: number | null; value: CertificateInput } | null>(null);
  const [saveError, setSaveError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState<Certificate | null>(null);
  if (loading && !data) return <Loading />;

  const blank: CertificateInput = { title: '', issuer: '', issuedOn: null, credentialUrl: '', fileUrl: null, isPublished: true, sortOrder: (data?.length ?? 0) + 1 };
  const close = () => { setEditing(null); setSaveError(null); };
  const fe = (f: string) => (saveError instanceof ApiError ? saveError.fields[f]?.[0] : undefined);

  const save = async () => {
    if (!editing) return;
    setBusy(true); setSaveError(null);
    const payload = { ...editing.value, credentialUrl: editing.value.credentialUrl?.trim() || null, issuedOn: editing.value.issuedOn || null };
    try {
      if (editing.id === null) await http.post('/api/admin/certificates', payload); else await http.put(`/api/admin/certificates/${editing.id}`, payload);
      toast.ok('Certificate saved.'); close(); await reload();
    } catch (e) { setSaveError(e); } finally { setBusy(false); }
  };
  const v = editing?.value;
  const set = (patch: Partial<CertificateInput>) => editing && v && setEditing({ ...editing, value: { ...v, ...patch } });

  return (
    <>
      <PageHeader title="Certificates" subtitle="Attach each certificate as a PDF or image. Published ones appear in a Certificates section on your site."
        actions={<Button variant="contained" onClick={() => setEditing({ id: null, value: blank })}>Add certificate</Button>} />
      <ErrorNote error={error} />
      <Stack sx={{ gap: 2 }}>
        {(data ?? []).map((c) => (
          <Paper key={c.id} sx={{ p: 2, border: 1, borderColor: 'divider' }}>
            <Stack direction="row" sx={{ gap: 2, alignItems: 'center' }}>
              <Box sx={{ width: 96, height: 64, borderRadius: 1.5, bgcolor: 'action.hover', overflow: 'hidden', flexShrink: 0, display: 'grid', placeItems: 'center' }}>
                {c.fileType === 'image' && c.fileUrl ? <Box component="img" src={assetUrl(c.fileUrl)} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : c.fileType === 'pdf' ? <PictureAsPdfRoundedIcon color="primary" /> : <Typography variant="caption" color="text.secondary">No file</Typography>}
              </Box>
              <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Typography noWrap sx={{ fontWeight: 700 }}>{c.title}</Typography>
                <Typography variant="body2" color="text.secondary" noWrap>{c.issuer}{c.issuedOn ? ` · ${c.issuedOn}` : ''}</Typography>
                {!c.isPublished && <Chip size="small" label="Hidden from site" variant="outlined" sx={{ mt: 0.5 }} />}
              </Box>
              <Box sx={{ whiteSpace: 'nowrap' }}>
                <IconButton aria-label={`Edit ${c.title}`} onClick={() => setEditing({ id: c.id, value: { title: c.title, issuer: c.issuer, issuedOn: c.issuedOn, credentialUrl: c.credentialUrl ?? '', fileUrl: c.fileUrl, isPublished: c.isPublished, sortOrder: c.sortOrder } })}><EditRoundedIcon /></IconButton>
                <IconButton color="error" aria-label={`Delete ${c.title}`} onClick={() => setDeleting(c)}><DeleteOutlineRoundedIcon /></IconButton>
              </Box>
            </Stack>
          </Paper>
        ))}
        {(data ?? []).length === 0 && <Typography color="text.secondary" sx={{ textAlign: 'center', py: 6 }}>No certificates yet. Add your first one.</Typography>}
      </Stack>

      <Dialog open={editing !== null} onClose={close} fullWidth maxWidth="sm">
        <DialogTitle>{editing?.id === null ? 'Add certificate' : 'Edit certificate'}</DialogTitle>
        <DialogContent>
          <ErrorNote error={saveError} />
          {v && (
            <Stack sx={{ gap: 2, pt: 1 }}>
              <TextField label="Certificate title" required value={v.title} onChange={(e) => set({ title: e.target.value })} error={!!fe('title')} helperText={fe('title')} />
              <TextField label="Issued by" required value={v.issuer} onChange={(e) => set({ issuer: e.target.value })} error={!!fe('issuer')} helperText={fe('issuer') ?? 'Platform or organization, e.g. Udemy'} />
              <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 2 }}>
                <TextField fullWidth label="Issue date" type="date" value={v.issuedOn ?? ''} onChange={(e) => set({ issuedOn: e.target.value || null })} slotProps={{ inputLabel: { shrink: true } }} error={!!fe('issuedOn')} helperText={fe('issuedOn')} />
                <TextField fullWidth label="Sort order" type="number" value={v.sortOrder} onChange={(e) => set({ sortOrder: Number(e.target.value) })} />
              </Stack>
              <TextField label="Verification link (optional)" value={v.credentialUrl ?? ''} onChange={(e) => set({ credentialUrl: e.target.value })} error={!!fe('credentialUrl')} helperText={fe('credentialUrl') ?? 'A link where anyone can check this credential'} />
              <ImageField kind="document" label="Certificate file (PDF or image)" value={v.fileUrl} onChange={(path) => set({ fileUrl: path })} previewSize={{ width: 140, height: 100 }} />
              {fe('fileUrl') && <Typography color="error" variant="caption">{fe('fileUrl')}</Typography>}
              <FormControlLabel control={<Checkbox checked={v.isPublished} onChange={(e) => set({ isPublished: e.target.checked })} />} label="Show on my site" />
            </Stack>
          )}
        </DialogContent>
        <DialogActions><Button onClick={close}>Cancel</Button><Button variant="contained" disabled={busy} onClick={() => void save()}>Save</Button></DialogActions>
      </Dialog>

      <ConfirmDialog open={deleting !== null} title="Delete certificate?" text={`"${deleting?.title ?? ''}" will be removed from your site.`} onClose={() => setDeleting(null)}
        onConfirm={() => { const d = deleting; setDeleting(null); if (!d) return; http.del(`/api/admin/certificates/${d.id}`).then(() => { toast.ok('Certificate deleted.'); return reload(); }).catch(toast.fail); }} />
      {toast.node}
    </>
  );
}
