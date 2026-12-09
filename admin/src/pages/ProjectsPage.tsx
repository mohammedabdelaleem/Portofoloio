import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box, Button, Chip, IconButton, Paper, Stack, Switch, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip, Typography,
} from '@mui/material';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import { assetUrl, http } from '../api/client';
import type { Project } from '../api/types';
import { ConfirmDialog, ErrorNote, Loading, PageHeader, useLoad, useToast } from '../components/common';

export default function ProjectsPage() {
  const { data, setData, error, loading, reload } = useLoad(() => http.get<Project[]>('/api/admin/projects'));
  const toast = useToast();
  const [deleting, setDeleting] = useState<Project | null>(null);

  if (loading && !data) return <Loading />;
  const projects = data ?? [];

  const togglePublish = async (p: Project) => {
    try {
      await http.put(`/api/admin/projects/${p.id}/publish`, { isPublished: !p.isPublished });
      setData(projects.map((x) => (x.id === p.id ? { ...x, isPublished: !p.isPublished } : x)));
    } catch (e) { toast.fail(e); }
  };

  const move = async (index: number, delta: number) => {
    const next = [...projects];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setData(next);
    try { await http.put('/api/admin/projects/reorder', { orderedIds: next.map((p) => p.id) }); }
    catch (e) { toast.fail(e); void reload(); }
  };

  const remove = async () => {
    if (!deleting) return;
    try { await http.del(`/api/admin/projects/${deleting.id}`); toast.ok('Project deleted.'); setDeleting(null); await reload(); }
    catch (e) { toast.fail(e); setDeleting(null); }
  };

  return (
    <>
      <PageHeader title="Projects" subtitle="The order here is the order on your site. Unpublished projects stay hidden from visitors."
        actions={<Button variant="contained" component={RouterLink} to="/projects/new">New project</Button>} />
      <ErrorNote error={error} />
      <TableContainer component={Paper} sx={{ border: 1, borderColor: 'divider' }}>
        <Table size="small">
          <TableHead>
            <TableRow><TableCell>Project</TableCell><TableCell align="center">Published</TableCell><TableCell align="right">Order</TableCell><TableCell align="right">Actions</TableCell></TableRow>
          </TableHead>
          <TableBody>
            {projects.map((p, i) => (
              <TableRow key={p.id} hover>
                <TableCell>
                  <Stack direction="row" sx={{ gap: 2, alignItems: 'center' }}>
                    <Box sx={{ width: 64, height: 40, borderRadius: 1, bgcolor: 'action.hover', overflow: 'hidden', flexShrink: 0 }}>
                      {p.image && <Box component="img" src={assetUrl(p.image)} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                    </Box>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography noWrap sx={{ fontWeight: 700 }}>{p.title}</Typography>
                      <Stack direction="row" sx={{ gap: 0.5 }}>
                        {p.featured && <Chip size="small" label="Featured" color="primary" variant="outlined" />}
                        {p.isPlaceholder && <Chip size="small" label="Placeholder" variant="outlined" />}
                      </Stack>
                    </Box>
                  </Stack>
                </TableCell>
                <TableCell align="center">
                  <Switch checked={p.isPublished} onChange={() => void togglePublish(p)} slotProps={{ input: { 'aria-label': `Publish ${p.title}` } }} />
                </TableCell>
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                  <IconButton size="small" disabled={i === 0} aria-label={`Move ${p.title} up`} onClick={() => void move(i, -1)}><ArrowUpwardRoundedIcon fontSize="small" /></IconButton>
                  <IconButton size="small" disabled={i === projects.length - 1} aria-label={`Move ${p.title} down`} onClick={() => void move(i, 1)}><ArrowDownwardRoundedIcon fontSize="small" /></IconButton>
                </TableCell>
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                  <Tooltip title="Edit"><IconButton component={RouterLink} to={`/projects/${p.id}`} aria-label={`Edit ${p.title}`}><EditRoundedIcon /></IconButton></Tooltip>
                  <Tooltip title="Delete"><IconButton color="error" aria-label={`Delete ${p.title}`} onClick={() => setDeleting(p)}><DeleteOutlineRoundedIcon /></IconButton></Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {projects.length === 0 && <TableRow><TableCell colSpan={4}><Typography color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>No projects yet.</Typography></TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>
      <ConfirmDialog open={deleting !== null} title="Delete project?" text={`"${deleting?.title ?? ''}" will be removed permanently.`} onClose={() => setDeleting(null)} onConfirm={() => void remove()} />
      {toast.node}
    </>
  );
}
