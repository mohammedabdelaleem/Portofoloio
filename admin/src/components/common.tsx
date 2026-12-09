import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle,
  IconButton, Snackbar, Stack, TextField, Typography,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import CloudUploadRoundedIcon from '@mui/icons-material/CloudUploadRounded';
import { ApiError, assetUrl, http } from '../api/client';

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, gap: 2, mb: 3 }}>
      <Box>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 800 }}>{title}</Typography>
        {subtitle && <Typography color="text.secondary">{subtitle}</Typography>}
      </Box>
      {actions}
    </Stack>
  );
}

export function Loading() {
  return <Box sx={{ display: 'grid', placeItems: 'center', py: 10 }}><CircularProgress aria-label="Loading" /></Box>;
}

export function ErrorNote({ error }: { error: unknown }) {
  if (!error) return null;
  const text = error instanceof ApiError ? error.summary : error instanceof Error ? error.message : 'Something went wrong.';
  return <Alert severity="error" sx={{ whiteSpace: 'pre-line', mb: 2 }}>{text}</Alert>;
}

/** Loads data on mount; `reload` refetches. */
export function useLoad<T>(loader: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  const reload = async () => {
    setLoading(true);
    try { setData(await loaderRef.current()); setError(null); }
    catch (e) { setError(e); }
    finally { setLoading(false); }
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { void reload(); }, []);
  return { data, setData, error, loading, reload };
}

export function useToast() {
  const [toast, setToast] = useState<{ severity: 'success' | 'error'; text: string } | null>(null);
  const node = (
    <Snackbar open={toast !== null} autoHideDuration={5000} onClose={() => setToast(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
      {toast ? <Alert severity={toast.severity} variant="filled" onClose={() => setToast(null)} sx={{ whiteSpace: 'pre-line' }}>{toast.text}</Alert> : undefined}
    </Snackbar>
  );
  return {
    ok: (text: string) => setToast({ severity: 'success', text }),
    fail: (e: unknown) => setToast({ severity: 'error', text: e instanceof ApiError ? e.summary : 'Something went wrong.' }),
    node,
  };
}

export function ConfirmDialog({ open, title, text, confirmLabel = 'Delete', onClose, onConfirm }:
  { open: boolean; title: string; text: string; confirmLabel?: string; onClose: () => void; onConfirm: () => void }) {
  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent><DialogContentText>{text}</DialogContentText></DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button color="error" variant="contained" onClick={onConfirm}>{confirmLabel}</Button>
      </DialogActions>
    </Dialog>
  );
}

/** Edit a list of strings: one row per item, with add and remove. */
export function StringListEditor({ label, items, onChange, multiline = true, placeholder }:
  { label: string; items: string[]; onChange: (items: string[]) => void; multiline?: boolean; placeholder?: string }) {
  const set = (i: number, v: string) => onChange(items.map((x, idx) => (idx === i ? v : x)));
  return (
    <Box>
      <Typography sx={{ fontWeight: 700, mb: 1 }}>{label}</Typography>
      <Stack sx={{ gap: 1 }}>
        {items.map((item, i) => (
          <Stack key={i} direction="row" sx={{ gap: 1, alignItems: 'flex-start' }}>
            <TextField size="small" fullWidth multiline={multiline} value={item} placeholder={placeholder}
              onChange={(e) => set(i, e.target.value)} slotProps={{ htmlInput: { 'aria-label': `${label} ${i + 1}` } }} />
            <IconButton aria-label={`Remove ${label} ${i + 1}`} onClick={() => onChange(items.filter((_, idx) => idx !== i))}>
              <DeleteOutlineRoundedIcon />
            </IconButton>
          </Stack>
        ))}
        <Box><Button size="small" startIcon={<AddRoundedIcon />} onClick={() => onChange([...items, ''])}>Add</Button></Box>
      </Stack>
    </Box>
  );
}

/** Pick an image file, upload it, and report the stored path. */
export function ImageField({ label, value, onChange, kind = 'image', previewSize = { width: 160, height: 100 } }: {
  label: string; value: string | null; onChange: (path: string | null) => void;
  /** "document" also accepts PDFs (certificates) and uses the 10 MB document endpoint. */
  kind?: 'image' | 'document'; previewSize?: { width: number; height: number };
}) {
  const isDocument = kind === 'document';
  const isPdf = !!value && value.split('?')[0].toLowerCase().endsWith('.pdf');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const input = useRef<HTMLInputElement>(null);

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true); setError(null);
    try {
      const form = new FormData(); form.append('file', file);
      const result = await http.upload<{ url: string }>(isDocument ? '/api/admin/uploads/document' : '/api/admin/uploads', form);
      onChange(result.url);
    } catch (e) { setError(e); }
    finally { setBusy(false); if (input.current) input.current.value = ''; }
  };

  return (
    <Box>
      <Typography sx={{ fontWeight: 700, mb: 1 }}>{label}</Typography>
      <ErrorNote error={error} />
      <Stack direction="row" sx={{ gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
        {value && !isPdf ? (
          <Box component="img" src={assetUrl(value)} alt="" sx={{ ...previewSize, objectFit: 'cover', borderRadius: 2, border: 1, borderColor: 'divider' }} />
        ) : value && isPdf ? (
          <Box component="a" href={assetUrl(value)} target="_blank" rel="noopener noreferrer" sx={{ ...previewSize, borderRadius: 2, border: 1, borderColor: 'divider', display: 'grid', placeItems: 'center', color: 'primary.main', fontWeight: 700, textDecoration: 'none' }}>PDF · open</Box>
        ) : (
          <Box sx={{ ...previewSize, borderRadius: 2, border: 1, borderStyle: 'dashed', borderColor: 'divider', display: 'grid', placeItems: 'center', color: 'text.secondary', fontSize: 13 }}>{isDocument ? 'No file' : 'No image'}</Box>
        )}
        <Stack sx={{ gap: 1 }}>
          <Button component="label" variant="outlined" startIcon={busy ? <CircularProgress size={16} /> : <CloudUploadRoundedIcon />} disabled={busy}>
            {value ? 'Replace' : 'Upload'}
            <input ref={input} hidden type="file" accept={isDocument ? 'application/pdf,image/png,image/jpeg,image/gif,image/webp' : 'image/png,image/jpeg,image/gif,image/webp'} onChange={(e) => void pick(e.target.files?.[0])} />
          </Button>
          {value && <Button color="error" onClick={() => onChange(null)}>Remove</Button>}
          <Typography variant="caption" color="text.secondary">{isDocument ? 'PDF, PNG, JPG, GIF or WebP, up to 10 MB' : 'PNG, JPG, GIF or WebP, up to 5 MB'}</Typography>
        </Stack>
      </Stack>
    </Box>
  );
}
