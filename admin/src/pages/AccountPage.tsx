import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button, Paper, Stack, TextField, Typography } from '@mui/material';
import { http } from '../api/client';
import { useAuth } from '../auth';
import { ErrorNote, PageHeader, useToast } from '../components/common';

export default function AccountPage() {
  const { email } = useAuth();
  const toast = useToast();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const mismatch = confirm.length > 0 && confirm !== next;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (next !== confirm) return;
    setBusy(true); setError(null);
    try {
      await http.post('/api/auth/change-password', { currentPassword: current, newPassword: next });
      toast.ok('Password changed.'); setCurrent(''); setNext(''); setConfirm('');
    } catch (err) { setError(err); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Account" subtitle={`Signed in as ${email ?? ''}`} />
      <Paper component="form" onSubmit={submit} sx={{ p: 3, maxWidth: 480, border: 1, borderColor: 'divider' }}>
        <Typography sx={{ fontWeight: 700, mb: 2 }}>Change password</Typography>
        <ErrorNote error={error} />
        <Stack sx={{ gap: 2 }}>
          <TextField label="Current password" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} required />
          <TextField label="New password" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} required helperText="At least 10 characters, with a letter and a digit." />
          <TextField label="Confirm new password" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required error={mismatch} helperText={mismatch ? 'Passwords do not match.' : ' '} />
          <Button type="submit" variant="contained" disabled={busy || mismatch}>{busy ? 'Saving…' : 'Change password'}</Button>
        </Stack>
      </Paper>
      {toast.node}
    </>
  );
}
