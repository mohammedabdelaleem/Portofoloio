import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Paper, Typography } from '@mui/material';
import { http } from '../api/client';
import type { Dashboard } from '../api/types';
import { ErrorNote, Loading, PageHeader, useLoad } from '../components/common';

export default function DashboardPage() {
  const { data, error, loading } = useLoad(() => http.get<Dashboard>('/api/admin/dashboard'));
  if (loading) return <Loading />;
  const stats = data ? [
    { label: 'Projects', value: data.totalProjects, to: '/projects' },
    { label: 'Published', value: data.publishedProjects, to: '/projects' },
    { label: 'Technologies', value: data.technologies, to: '/technologies' },
    { label: 'Categories', value: data.categories, to: '/categories' },
    { label: 'Unread messages', value: data.unreadMessages, to: '/messages' },
  ] : [];
  return (
    <>
      <PageHeader title="Dashboard" subtitle="An overview of your portfolio content."
        actions={<Button variant="contained" component={RouterLink} to="/projects/new">New project</Button>} />
      <ErrorNote error={error} />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(5, 1fr)' }, gap: 2 }}>
        {stats.map((s) => (
          <Paper key={s.label} component={RouterLink} to={s.to} sx={{ p: 2.5, textDecoration: 'none', color: 'inherit', border: 1, borderColor: 'divider', '&:hover': { borderColor: 'primary.main' } }}>
            <Typography variant="h3" sx={{ fontWeight: 800 }}>{s.value}</Typography>
            <Typography color="text.secondary">{s.label}</Typography>
          </Paper>
        ))}
      </Box>
    </>
  );
}
