import { useState } from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, MenuItem, Paper, Stack, TextField, Typography, Chip } from '@mui/material';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import { ApiError, http } from '../api/client';
import { SKILL_ICONS } from '../api/types';
import type { SkillCategory, SkillCategoryInput } from '../api/types';
import { ConfirmDialog, ErrorNote, Loading, PageHeader, StringListEditor, useLoad, useToast } from '../components/common';

export default function SkillsPage() {
  const { data, error, loading, reload } = useLoad(() => http.get<SkillCategory[]>('/api/admin/skill-categories'));
  const toast = useToast();
  const [editing, setEditing] = useState<{ id: number | null; value: SkillCategoryInput } | null>(null);
  const [saveError, setSaveError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState<SkillCategory | null>(null);
  if (loading && !data) return <Loading />;

  const blank: SkillCategoryInput = { title: '', description: '', icon: 'Backend', sortOrder: (data?.length ?? 0) + 1, skills: [] };
  const close = () => { setEditing(null); setSaveError(null); };

  const save = async () => {
    if (!editing) return;
    setBusy(true); setSaveError(null);
    const payload = { ...editing.value, skills: editing.value.skills.map((s) => s.trim()).filter(Boolean) };
    try {
      if (editing.id === null) await http.post('/api/admin/skill-categories', payload); else await http.put(`/api/admin/skill-categories/${editing.id}`, payload);
      toast.ok('Skill group saved.'); close(); await reload();
    } catch (e) { setSaveError(e); } finally { setBusy(false); }
  };
  const err = (f: string) => (saveError instanceof ApiError ? saveError.fields[f]?.[0] : undefined);
  const v = editing?.value;

  return (
    <>
      <PageHeader title="Skills" subtitle="Groups of skills shown in the Technical Skills section."
        actions={<Button variant="contained" onClick={() => setEditing({ id: null, value: blank })}>Add skill group</Button>} />
      <ErrorNote error={error} />
      <Stack sx={{ gap: 2 }}>
        {(data ?? []).map((c) => (
          <Paper key={c.id} sx={{ p: 2.5, border: 1, borderColor: 'divider' }}>
            <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start', gap: 2 }}>
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontWeight: 700 }}>{c.title} <Typography component="span" variant="caption" color="text.secondary">· {c.icon} icon · order {c.sortOrder}</Typography></Typography>
                <Typography color="text.secondary" variant="body2" sx={{ mb: 1.5 }}>{c.description}</Typography>
                <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 0.75 }}>{c.skills.map((s) => <Chip key={s} size="small" label={s} variant="outlined" />)}</Stack>
              </Box>
              <Box sx={{ whiteSpace: 'nowrap' }}>
                <IconButton aria-label={`Edit ${c.title}`} onClick={() => setEditing({ id: c.id, value: { title: c.title, description: c.description, icon: c.icon, sortOrder: c.sortOrder, skills: c.skills } })}><EditRoundedIcon /></IconButton>
                <IconButton color="error" aria-label={`Delete ${c.title}`} onClick={() => setDeleting(c)}><DeleteOutlineRoundedIcon /></IconButton>
              </Box>
            </Stack>
          </Paper>
        ))}
      </Stack>

      <Dialog open={editing !== null} onClose={close} fullWidth maxWidth="md">
        <DialogTitle>{editing?.id === null ? 'Add skill group' : 'Edit skill group'}</DialogTitle>
        <DialogContent>
          <ErrorNote error={saveError} />
          {v && editing && (
            <Stack sx={{ gap: 2, pt: 1 }}>
              <TextField label="Title" required value={v.title} onChange={(e) => setEditing({ ...editing, value: { ...v, title: e.target.value } })} error={!!err('title')} helperText={err('title')} />
              <TextField label="Description" value={v.description} onChange={(e) => setEditing({ ...editing, value: { ...v, description: e.target.value } })} />
              <Stack direction="row" sx={{ gap: 2 }}>
                <TextField select fullWidth label="Icon" value={v.icon} onChange={(e) => setEditing({ ...editing, value: { ...v, icon: e.target.value as SkillCategoryInput['icon'] } })}>
                  {SKILL_ICONS.map((i) => <MenuItem key={i} value={i}>{i}</MenuItem>)}
                </TextField>
                <TextField fullWidth label="Sort order" type="number" value={v.sortOrder} onChange={(e) => setEditing({ ...editing, value: { ...v, sortOrder: Number(e.target.value) } })} />
              </Stack>
              <StringListEditor label="Skills" multiline={false} items={v.skills} onChange={(skills) => setEditing({ ...editing, value: { ...v, skills } })} />
            </Stack>
          )}
        </DialogContent>
        <DialogActions><Button onClick={close}>Cancel</Button><Button variant="contained" disabled={busy} onClick={() => void save()}>Save</Button></DialogActions>
      </Dialog>
      <ConfirmDialog open={deleting !== null} title="Delete skill group?" text={`"${deleting?.title ?? ''}" and its skills will be removed.`} onClose={() => setDeleting(null)}
        onConfirm={() => { const d = deleting; setDeleting(null); if (!d) return; http.del(`/api/admin/skill-categories/${d.id}`).then(() => { toast.ok('Skill group deleted.'); return reload(); }).catch(toast.fail); }} />
      {toast.node}
    </>
  );
}
