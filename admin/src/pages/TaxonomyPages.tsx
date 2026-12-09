import { useState } from 'react';
import type { ReactNode } from 'react';
import {
  Button, Checkbox, Chip, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, IconButton, MenuItem, Paper, Stack,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography,
} from '@mui/material';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import { ApiError, http } from '../api/client';
import { TECH_GROUPS } from '../api/types';
import type { Category, CategoryInput, Technology, TechnologyInput } from '../api/types';
import { ConfirmDialog, ErrorNote, Loading, PageHeader, useLoad, useToast } from '../components/common';

interface EditorProps<T> { open: boolean; initial: T; title: string; onClose: () => void; onSave: (value: T) => Promise<void>; children: (value: T, set: (v: T) => void, err: (f: string) => string | undefined) => ReactNode }

function EditorDialog<T>({ open, initial, title, onClose, onSave, children }: EditorProps<T>) {
  const [value, setValue] = useState<T>(initial);
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true); setError(null);
    try { await onSave(value); } catch (e) { setError(e); } finally { setBusy(false); }
  };
  const err = (f: string) => (error instanceof ApiError ? error.fields[f]?.[0] : undefined);
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <ErrorNote error={error} />
        <Stack sx={{ gap: 2, pt: 1 }}>{children(value, setValue, err)}</Stack>
      </DialogContent>
      <DialogActions><Button onClick={onClose}>Cancel</Button><Button variant="contained" disabled={busy} onClick={() => void save()}>Save</Button></DialogActions>
    </Dialog>
  );
}

const splitAliases = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);

export function TechnologiesPage() {
  const { data, error, loading, reload } = useLoad(() => http.get<Technology[]>('/api/admin/technologies'));
  const toast = useToast();
  const [editing, setEditing] = useState<{ id: number | null; value: TechnologyInput } | null>(null);
  const [deleting, setDeleting] = useState<Technology | null>(null);
  if (loading && !data) return <Loading />;

  const blank: TechnologyInput = { name: '', group: 'Backend', showInFilter: false, aliases: [], sortOrder: (data?.length ?? 0) + 1 };

  return (
    <>
      <PageHeader title="Technologies" subtitle="Used as project tags. Tick “show in filter” to give a technology a chip in the Projects section."
        actions={<Button variant="contained" onClick={() => setEditing({ id: null, value: blank })}>Add technology</Button>} />
      <ErrorNote error={error} />
      <TableContainer component={Paper} sx={{ border: 1, borderColor: 'divider' }}>
        <Table size="small">
          <TableHead><TableRow><TableCell>Name</TableCell><TableCell>Group</TableCell><TableCell>Filter</TableCell><TableCell align="right">Projects</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead>
          <TableBody>
            {(data ?? []).map((t) => (
              <TableRow key={t.id} hover>
                <TableCell><Typography sx={{ fontWeight: 600 }}>{t.name}</Typography>{t.aliases.length > 0 && <Typography variant="caption" color="text.secondary">aka {t.aliases.join(', ')}</Typography>}</TableCell>
                <TableCell>{t.group}</TableCell>
                <TableCell>{t.showInFilter ? <Chip size="small" color="primary" label="Shown" /> : <Typography variant="caption" color="text.secondary">Hidden</Typography>}</TableCell>
                <TableCell align="right">{t.projectCount}</TableCell>
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                  <IconButton aria-label={`Edit ${t.name}`} onClick={() => setEditing({ id: t.id, value: { name: t.name, group: t.group, showInFilter: t.showInFilter, aliases: t.aliases, sortOrder: t.sortOrder } })}><EditRoundedIcon /></IconButton>
                  <IconButton color="error" aria-label={`Delete ${t.name}`} onClick={() => setDeleting(t)}><DeleteOutlineRoundedIcon /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {editing && (
        <EditorDialog<TechnologyInput> open title={editing.id === null ? 'Add technology' : 'Edit technology'} initial={editing.value} onClose={() => setEditing(null)}
          onSave={async (v) => {
            if (editing.id === null) await http.post('/api/admin/technologies', v); else await http.put(`/api/admin/technologies/${editing.id}`, v);
            toast.ok('Technology saved.'); setEditing(null); await reload();
          }}>
          {(v, set, err) => (
            <>
              <TextField label="Name" required value={v.name} onChange={(e) => set({ ...v, name: e.target.value })} error={!!err('name')} helperText={err('name')} />
              <TextField select label="Group" value={v.group} onChange={(e) => set({ ...v, group: e.target.value as TechnologyInput['group'] })}>
                {TECH_GROUPS.map((g) => <MenuItem key={g} value={g}>{g}</MenuItem>)}
              </TextField>
              <TextField label="Aliases (comma separated)" value={v.aliases.join(', ')} onChange={(e) => set({ ...v, aliases: splitAliases(e.target.value) })} helperText="Other spellings that should match this tag, e.g. EF Core" />
              <TextField label="Sort order" type="number" value={v.sortOrder} onChange={(e) => set({ ...v, sortOrder: Number(e.target.value) })} />
              <FormControlLabel control={<Checkbox checked={v.showInFilter} onChange={(e) => set({ ...v, showInFilter: e.target.checked })} />} label="Show as a filter chip" />
            </>
          )}
        </EditorDialog>
      )}
      <ConfirmDialog open={deleting !== null} title="Delete technology?" text={`"${deleting?.name ?? ''}" will be removed. Technologies used by a project cannot be deleted.`} onClose={() => setDeleting(null)}
        onConfirm={() => { const d = deleting; setDeleting(null); if (!d) return; http.del(`/api/admin/technologies/${d.id}`).then(() => { toast.ok('Technology deleted.'); return reload(); }).catch(toast.fail); }} />
      {toast.node}
    </>
  );
}

export function CategoriesPage() {
  const { data, error, loading, reload } = useLoad(() => http.get<Category[]>('/api/admin/categories'));
  const toast = useToast();
  const [editing, setEditing] = useState<{ id: number | null; value: CategoryInput } | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  if (loading && !data) return <Loading />;
  const blank: CategoryInput = { name: '', showInFilter: true, sortOrder: (data?.length ?? 0) + 1 };

  return (
    <>
      <PageHeader title="Categories" subtitle="Project types such as Full-Stack or API. They appear under “Project Type” in the filter."
        actions={<Button variant="contained" onClick={() => setEditing({ id: null, value: blank })}>Add category</Button>} />
      <ErrorNote error={error} />
      <TableContainer component={Paper} sx={{ border: 1, borderColor: 'divider' }}>
        <Table size="small">
          <TableHead><TableRow><TableCell>Name</TableCell><TableCell>Filter</TableCell><TableCell align="right">Order</TableCell><TableCell align="right">Projects</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead>
          <TableBody>
            {(data ?? []).map((c) => (
              <TableRow key={c.id} hover>
                <TableCell><Typography sx={{ fontWeight: 600 }}>{c.name}</Typography></TableCell>
                <TableCell>{c.showInFilter ? <Chip size="small" color="primary" label="Shown" /> : <Typography variant="caption" color="text.secondary">Hidden</Typography>}</TableCell>
                <TableCell align="right">{c.sortOrder}</TableCell>
                <TableCell align="right">{c.projectCount}</TableCell>
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                  <IconButton aria-label={`Edit ${c.name}`} onClick={() => setEditing({ id: c.id, value: { name: c.name, showInFilter: c.showInFilter, sortOrder: c.sortOrder } })}><EditRoundedIcon /></IconButton>
                  <IconButton color="error" aria-label={`Delete ${c.name}`} onClick={() => setDeleting(c)}><DeleteOutlineRoundedIcon /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      {editing && (
        <EditorDialog<CategoryInput> open title={editing.id === null ? 'Add category' : 'Edit category'} initial={editing.value} onClose={() => setEditing(null)}
          onSave={async (v) => {
            if (editing.id === null) await http.post('/api/admin/categories', v); else await http.put(`/api/admin/categories/${editing.id}`, v);
            toast.ok('Category saved.'); setEditing(null); await reload();
          }}>
          {(v, set, err) => (
            <>
              <TextField label="Name" required value={v.name} onChange={(e) => set({ ...v, name: e.target.value })} error={!!err('name')} helperText={err('name')} />
              <TextField label="Sort order" type="number" value={v.sortOrder} onChange={(e) => set({ ...v, sortOrder: Number(e.target.value) })} />
              <FormControlLabel control={<Checkbox checked={v.showInFilter} onChange={(e) => set({ ...v, showInFilter: e.target.checked })} />} label="Show as a filter chip" />
            </>
          )}
        </EditorDialog>
      )}
      <ConfirmDialog open={deleting !== null} title="Delete category?" text={`"${deleting?.name ?? ''}" will be removed. Categories used by a project cannot be deleted.`} onClose={() => setDeleting(null)}
        onConfirm={() => { const d = deleting; setDeleting(null); if (!d) return; http.del(`/api/admin/categories/${d.id}`).then(() => { toast.ok('Category deleted.'); return reload(); }).catch(toast.fail); }} />
      {toast.node}
    </>
  );
}
