import { useState } from 'react';
import { Box, Button, Chip, IconButton, Paper, Stack, Typography } from '@mui/material';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import { http } from '../api/client';
import type { Message } from '../api/types';
import { ConfirmDialog, ErrorNote, Loading, PageHeader, useLoad, useToast } from '../components/common';
import { useRefreshUnread } from '../unread';

export default function MessagesPage() {
  const { data, setData, error, loading, reload } = useLoad(() => http.get<Message[]>('/api/admin/messages'));
  const toast = useToast();
  const refreshUnread = useRefreshUnread();
  const [deleting, setDeleting] = useState<Message | null>(null);
  if (loading && !data) return <Loading />;
  const messages = data ?? [];

  const setRead = async (m: Message, isRead: boolean) => {
    try {
      await http.put(`/api/admin/messages/${m.id}/read`, { isRead });
      setData(messages.map((x) => (x.id === m.id ? { ...x, isRead } : x)));
      refreshUnread();
    } catch (e) { toast.fail(e); }
  };

  return (
    <>
      <PageHeader title="Messages" subtitle="Sent through the contact form on your site." />
      <ErrorNote error={error} />
      <Stack sx={{ gap: 2 }}>
        {messages.map((m) => (
          <Paper key={m.id} sx={{ p: 2.5, border: 1, borderColor: m.isRead ? 'divider' : 'primary.main' }}>
            <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 2 }}>
              <Box sx={{ minWidth: 0 }}>
                <Stack direction="row" sx={{ gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                  <Typography sx={{ fontWeight: 700 }}>{m.name}</Typography>
                  <Typography component="a" href={`mailto:${m.email}`} color="primary" variant="body2">{m.email}</Typography>
                  {!m.isRead && <Chip size="small" color="primary" label="New" />}
                </Stack>
                <Typography variant="caption" color="text.secondary">{new Date(m.createdAtUtc).toLocaleString()}</Typography>
                <Typography sx={{ mt: 1, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{m.message}</Typography>
              </Box>
              <Stack sx={{ alignItems: 'flex-end', gap: 1 }}>
                <Button size="small" onClick={() => void setRead(m, !m.isRead)}>{m.isRead ? 'Mark unread' : 'Mark read'}</Button>
                <IconButton color="error" aria-label={`Delete message from ${m.name}`} onClick={() => setDeleting(m)}><DeleteOutlineRoundedIcon /></IconButton>
              </Stack>
            </Stack>
          </Paper>
        ))}
        {messages.length === 0 && <Typography color="text.secondary" sx={{ textAlign: 'center', py: 6 }}>No messages yet.</Typography>}
      </Stack>
      <ConfirmDialog open={deleting !== null} title="Delete message?" text={`The message from ${deleting?.name ?? ''} will be removed permanently.`} onClose={() => setDeleting(null)}
        onConfirm={() => { const d = deleting; setDeleting(null); if (!d) return; http.del(`/api/admin/messages/${d.id}`).then(() => { toast.ok('Message deleted.'); refreshUnread(); return reload(); }).catch(toast.fail); }} />
      {toast.node}
    </>
  );
}
