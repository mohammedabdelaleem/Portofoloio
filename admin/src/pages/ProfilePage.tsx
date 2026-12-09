import { useEffect, useState } from 'react';
import { Box, Button, IconButton, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import { ApiError, http } from '../api/client';
import { FACT_KINDS } from '../api/types';
import type { Fact, Profile } from '../api/types';
import { ErrorNote, ImageField, Loading, PageHeader, StringListEditor, useToast } from '../components/common';

export default function ProfilePage() {
  const [form, setForm] = useState<Profile | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  useEffect(() => { http.get<Profile>('/api/admin/profile').then(setForm).catch(setError); }, []);
  if (!form) return error ? <ErrorNote error={error} /> : <Loading />;

  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setForm({ ...form, [k]: v });
  const fe = (n: string) => (error instanceof ApiError ? error.fields[n]?.[0] : undefined);
  const setFact = (i: number, patch: Partial<Fact>) => set('facts', form.facts.map((f, idx) => (idx === i ? { ...f, ...patch } : f)));

  const save = async () => {
    setSaving(true); setError(null);
    try {
      const payload = { ...form, fullName: form.fullName?.trim() || null, location: form.location?.trim() || null,
        heroRoles: form.heroRoles.filter((x) => x.trim()), aboutParagraphs: form.aboutParagraphs.filter((x) => x.trim()),
        facts: form.facts.filter((f) => f.title.trim() || f.text.trim()) };
      setForm(await http.put<Profile>('/api/admin/profile', payload));
      toast.ok('Profile saved.');
    } catch (e) { setError(e); window.scrollTo({ top: 0, behavior: 'smooth' }); } finally { setSaving(false); }
  };

  return (
    <>
      <PageHeader title="Profile & About" subtitle="Your details, hero text and the About section."
        actions={<Button variant="contained" disabled={saving} onClick={() => void save()}>{saving ? 'Saving…' : 'Save profile'}</Button>} />
      <ErrorNote error={error} />
      <Stack sx={{ gap: 3, maxWidth: 900 }}>
        <Paper sx={{ p: 3, border: 1, borderColor: 'divider' }}>
          <ImageField label="Profile photo (shown large at the top of your site)" value={form.photoUrl} onChange={(v) => set('photoUrl', v)} previewSize={{ width: 160, height: 200 }} />
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>A portrait works best (4:5, for example 800 × 1000 px). Press “Save profile” after uploading.</Typography>
        </Paper>
        <Paper sx={{ p: 3, border: 1, borderColor: 'divider' }}>
          <Stack sx={{ gap: 2 }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 2 }}>
              <TextField fullWidth label="Display name" required value={form.name} onChange={(e) => set('name', e.target.value)} error={!!fe('name')} helperText={fe('name')} />
              <TextField fullWidth label="Full name" value={form.fullName ?? ''} onChange={(e) => set('fullName', e.target.value)} />
            </Stack>
            <TextField label="Job title" required value={form.title} onChange={(e) => set('title', e.target.value)} error={!!fe('title')} helperText={fe('title')} />
            <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 2 }}>
              <TextField fullWidth label="Email" required value={form.email} onChange={(e) => set('email', e.target.value)} error={!!fe('email')} helperText={fe('email')} />
              <TextField fullWidth label="Location" value={form.location ?? ''} onChange={(e) => set('location', e.target.value)} />
            </Stack>
            <TextField label="GitHub URL" required value={form.github} onChange={(e) => set('github', e.target.value)} error={!!fe('github')} helperText={fe('github')} />
            <TextField label="LinkedIn URL" required value={form.linkedin} onChange={(e) => set('linkedin', e.target.value)} error={!!fe('linkedin')} helperText={fe('linkedin') ?? 'Check that this address opens your profile'} />
            <TextField label="Hero intro" required multiline minRows={3} value={form.intro} onChange={(e) => set('intro', e.target.value)} error={!!fe('intro')} helperText={fe('intro')} />
          </Stack>
        </Paper>
        <Paper sx={{ p: 3, border: 1, borderColor: 'divider' }}>
          <StringListEditor label="Hero typing phrases" multiline={false} items={form.heroRoles} onChange={(v) => set('heroRoles', v)} />
        </Paper>
        <Paper sx={{ p: 3, border: 1, borderColor: 'divider' }}>
          <StringListEditor label="About paragraphs" items={form.aboutParagraphs} onChange={(v) => set('aboutParagraphs', v)} />
        </Paper>
        <Paper sx={{ p: 3, border: 1, borderColor: 'divider' }}>
          <Typography sx={{ fontWeight: 700, mb: 1 }}>About cards</Typography>
          <Stack sx={{ gap: 2 }}>
            {form.facts.map((f, i) => (
              <Stack key={i} sx={{ gap: 1.5, p: 2, border: 1, borderColor: 'divider', borderRadius: 2 }}>
                <Stack direction="row" sx={{ gap: 1.5 }}>
                  <TextField select size="small" label="Icon" sx={{ minWidth: 140 }} value={f.kind} onChange={(e) => setFact(i, { kind: e.target.value as Fact['kind'] })}>
                    {FACT_KINDS.map((k) => <MenuItem key={k} value={k}>{k}</MenuItem>)}
                  </TextField>
                  <TextField size="small" fullWidth label="Title" value={f.title} onChange={(e) => setFact(i, { title: e.target.value })} />
                  <IconButton aria-label={`Remove card ${i + 1}`} onClick={() => set('facts', form.facts.filter((_, idx) => idx !== i))}><DeleteOutlineRoundedIcon /></IconButton>
                </Stack>
                <TextField size="small" label="Text (a new line becomes a line break)" multiline minRows={2} value={f.text} onChange={(e) => setFact(i, { text: e.target.value })} />
              </Stack>
            ))}
            <Box><Button size="small" onClick={() => set('facts', [...form.facts, { kind: 'Other', title: '', text: '' }])}>Add card</Button></Box>
          </Stack>
        </Paper>
      </Stack>
      {toast.node}
    </>
  );
}
