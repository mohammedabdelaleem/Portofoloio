import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Autocomplete, Box, Button, Checkbox, Chip, FormControlLabel, Paper, Stack, TextField, Typography,
} from '@mui/material';
import { ApiError, http } from '../api/client';
import type { Category, Project, ProjectInput, Technology } from '../api/types';
import { ErrorNote, ImageField, Loading, PageHeader, StringListEditor, useToast } from '../components/common';

const EMPTY: ProjectInput = {
  title: '', description: '', overview: '', categoryIds: [], technologyIds: [], image: null, githubUrl: '', liveUrl: '',
  featured: false, isPublished: true, isPlaceholder: false, features: [], architecture: [], screenshots: [],
};

export default function ProjectEditorPage() {
  const { id } = useParams();
  const isNew = id === undefined;
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState<ProjectInput>(EMPTY);
  const [technologies, setTechnologies] = useState<Technology[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [t, c] = await Promise.all([http.get<Technology[]>('/api/admin/technologies'), http.get<Category[]>('/api/admin/categories')]);
        if (cancelled) return;
        setTechnologies(t); setCategories(c);
        if (!isNew) {
          const p = await http.get<Project>(`/api/admin/projects/${id}`);
          if (cancelled) return;
          const { id: _id, displayOrder: _o, updatedAtUtc: _u, ...rest } = p;
          setForm({ ...rest, overview: rest.overview ?? '', githubUrl: rest.githubUrl ?? '', liveUrl: rest.liveUrl ?? '' });
        }
      } catch (e) { if (!cancelled) setError(e); }
      finally { if (!cancelled) setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, [id, isNew]);

  if (loading) return <Loading />;

  const set = <K extends keyof ProjectInput>(key: K, value: ProjectInput[K]) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true); setError(null);
    const payload = {
      ...form,
      overview: form.overview?.trim() || null,
      githubUrl: form.githubUrl?.trim() || null,
      liveUrl: form.liveUrl?.trim() || null,
      features: form.features.filter((x) => x.trim()),
      architecture: form.architecture.filter((x) => x.trim()),
      screenshots: form.screenshots.filter((x) => x.trim()),
    };
    try {
      if (isNew) await http.post<Project>('/api/admin/projects', payload);
      else await http.put<Project>(`/api/admin/projects/${id}`, payload);
      toast.ok('Project saved.');
      setTimeout(() => navigate('/projects'), 600);
    } catch (err) {
      setError(err);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally { setSaving(false); }
  };

  const fieldError = (name: string) => (error instanceof ApiError ? error.fields[name]?.[0] : undefined);
  const techById = new Map(technologies.map((t) => [t.id, t]));
  const catById = new Map(categories.map((c) => [c.id, c]));

  return (
    <Box component="form" onSubmit={submit} noValidate>
      <PageHeader title={isNew ? 'New project' : 'Edit project'}
        actions={<Stack direction="row" sx={{ gap: 1 }}><Button onClick={() => navigate('/projects')}>Cancel</Button><Button type="submit" variant="contained" disabled={saving}>{saving ? 'Saving…' : 'Save project'}</Button></Stack>} />
      <ErrorNote error={error} />
      <Stack sx={{ gap: 3, maxWidth: 900 }}>
        <Paper sx={{ p: 3, border: 1, borderColor: 'divider' }}>
          <Stack sx={{ gap: 2 }}>
            <TextField label="Title" required value={form.title} onChange={(e) => set('title', e.target.value)} error={!!fieldError('title')} helperText={fieldError('title')} />
            <TextField label="Short description (shown on the card)" required multiline minRows={2} value={form.description} onChange={(e) => set('description', e.target.value)} error={!!fieldError('description')} helperText={fieldError('description')} />
            <TextField label="Overview (shown in the project window)" multiline minRows={3} value={form.overview ?? ''} onChange={(e) => set('overview', e.target.value)} />
            <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 2 }}>
              <TextField fullWidth label="GitHub URL" value={form.githubUrl ?? ''} onChange={(e) => set('githubUrl', e.target.value)} error={!!fieldError('githubUrl')} helperText={fieldError('githubUrl') ?? 'Leave empty if not available'} />
              <TextField fullWidth label="Live URL" value={form.liveUrl ?? ''} onChange={(e) => set('liveUrl', e.target.value)} error={!!fieldError('liveUrl')} helperText={fieldError('liveUrl') ?? 'Leave empty if not available'} />
            </Stack>
            <Stack direction="row" sx={{ flexWrap: 'wrap', columnGap: 3 }}>
              <FormControlLabel control={<Checkbox checked={form.isPublished} onChange={(e) => set('isPublished', e.target.checked)} />} label="Published" />
              <FormControlLabel control={<Checkbox checked={form.featured} onChange={(e) => set('featured', e.target.checked)} />} label="Featured" />
              <FormControlLabel control={<Checkbox checked={form.isPlaceholder} onChange={(e) => set('isPlaceholder', e.target.checked)} />} label="Placeholder (details coming soon)" />
            </Stack>
          </Stack>
        </Paper>

        <Paper sx={{ p: 3, border: 1, borderColor: 'divider' }}>
          <Typography sx={{ fontWeight: 700, mb: 2 }}>Categories and technologies</Typography>
          <Stack sx={{ gap: 2 }}>
            <Autocomplete multiple options={categories.map((c) => c.id)} value={form.categoryIds} onChange={(_, v) => set('categoryIds', v)}
              getOptionLabel={(id) => catById.get(id)?.name ?? String(id)}
              renderValue={(value, getItemProps) => value.map((v, index) => { const { key, ...p } = getItemProps({ index }); return <Chip key={key} label={catById.get(v)?.name ?? v} size="small" {...p} />; })}
              renderInput={(params) => <TextField {...params} label="Project types" />} />
            <Autocomplete multiple options={technologies.map((t) => t.id)} value={form.technologyIds} onChange={(_, v) => set('technologyIds', v)}
              getOptionLabel={(id) => techById.get(id)?.name ?? String(id)}
              groupBy={(id) => techById.get(id)?.group ?? 'Other'}
              renderValue={(value, getItemProps) => value.map((v, index) => { const { key, ...p } = getItemProps({ index }); return <Chip key={key} label={techById.get(v)?.name ?? v} size="small" {...p} />; })}
              renderInput={(params) => <TextField {...params} label="Technologies (the order you pick is the order shown)" helperText="Missing one? Add it under Technologies first." />} />
          </Stack>
        </Paper>

        <Paper sx={{ p: 3, border: 1, borderColor: 'divider' }}>
          <Stack sx={{ gap: 3 }}>
            <ImageField label="Cover image" value={form.image} onChange={(v) => set('image', v)} />
            <StringListEditor label="Features" items={form.features} onChange={(v) => set('features', v)} />
            <StringListEditor label="Architecture and implementation notes" items={form.architecture} onChange={(v) => set('architecture', v)} />
            <Box>
              <Typography sx={{ fontWeight: 700, mb: 1 }}>Screenshots</Typography>
              <Stack sx={{ gap: 2 }}>
                {form.screenshots.map((src, i) => (
                  <Stack key={`${i}-${src}`} direction="row" sx={{ gap: 1, alignItems: 'flex-start' }}>
                    <ImageField label={`Screenshot ${i + 1}`} value={src || null} onChange={(v) => set('screenshots', v ? form.screenshots.map((s, idx) => (idx === i ? v : s)) : form.screenshots.filter((_, idx) => idx !== i))} />
                  </Stack>
                ))}
                <Box><Button size="small" onClick={() => set('screenshots', [...form.screenshots, ''])}>Add screenshot</Button></Box>
              </Stack>
            </Box>
          </Stack>
        </Paper>
      </Stack>
      {toast.node}
    </Box>
  );
}
