import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  AppBar, Badge, Box, Drawer, IconButton, List, ListItemButton, ListItemIcon, ListItemText, Toolbar, Tooltip, Typography, Button,
} from '@mui/material';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import WorkRoundedIcon from '@mui/icons-material/WorkRounded';
import CodeRoundedIcon from '@mui/icons-material/CodeRounded';
import WorkspacePremiumRoundedIcon from '@mui/icons-material/WorkspacePremiumRounded';
import LabelRoundedIcon from '@mui/icons-material/LabelRounded';
import BuildRoundedIcon from '@mui/icons-material/BuildRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import MailRoundedIcon from '@mui/icons-material/MailRounded';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import { useAuth } from '../auth';
import { useMode } from '../theme';
import { useUnread } from '../unread';

const WIDTH = 240;
const ITEMS = [
  { to: '/', label: 'Dashboard', icon: <DashboardRoundedIcon />, end: true },
  { to: '/projects', label: 'Projects', icon: <WorkRoundedIcon /> },
  { to: '/technologies', label: 'Technologies', icon: <CodeRoundedIcon /> },
  { to: '/categories', label: 'Categories', icon: <LabelRoundedIcon /> },
  { to: '/skills', label: 'Skills', icon: <BuildRoundedIcon /> },
  { to: '/certificates', label: 'Certificates', icon: <WorkspacePremiumRoundedIcon /> },
  { to: '/profile', label: 'Profile & About', icon: <PersonRoundedIcon /> },
  { to: '/messages', label: 'Messages', icon: <MailRoundedIcon />, badge: true },
  { to: '/account', label: 'Account', icon: <LockRoundedIcon /> },
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const { email, logout } = useAuth();
  const { mode, toggle } = useMode();
  const unread = useUnread();

  const nav = (
    <Box sx={{ width: WIDTH }} role="navigation" aria-label="Admin">
      <Toolbar><Typography sx={{ fontWeight: 800 }}>Portfolio Admin</Typography></Toolbar>
      <List sx={{ px: 1 }}>
        {ITEMS.map((item) => (
          <ListItemButton key={item.to} component={NavLink} to={item.to} end={item.end} onClick={() => setOpen(false)}
            sx={{ borderRadius: 2, mb: 0.5, '&.active': { bgcolor: 'action.selected', fontWeight: 700 } }}>
            <ListItemIcon sx={{ minWidth: 40 }}>
              {item.badge ? <Badge color="error" badgeContent={unread} max={99}>{item.icon}</Badge> : item.icon}
            </ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar position="fixed" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider', ml: { md: `${WIDTH}px` }, width: { md: `calc(100% - ${WIDTH}px)` } }}>
        <Toolbar>
          <IconButton edge="start" aria-label="Open menu" onClick={() => setOpen(true)} sx={{ mr: 1, display: { md: 'none' } }}><MenuRoundedIcon /></IconButton>
          <Box sx={{ flexGrow: 1 }}/>
          <Typography variant="body2" color="text.secondary" sx={{ mr: 1, display: { xs: 'none', sm: 'block' } }}>{email}</Typography>
          <Tooltip title={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
            <IconButton aria-label="Toggle theme" onClick={toggle}>{mode === 'dark' ? <LightModeRoundedIcon /> : <DarkModeRoundedIcon />}</IconButton>
          </Tooltip>
          <Button onClick={logout}>Sign out</Button>
        </Toolbar>
      </AppBar>
      <Drawer variant="temporary" open={open} onClose={() => setOpen(false)} sx={{ display: { md: 'none' } }}>{nav}</Drawer>
      <Drawer variant="permanent" open sx={{ display: { xs: 'none', md: 'block' }, '& .MuiDrawer-paper': { width: WIDTH, borderRight: 1, borderColor: 'divider' } }}>{nav}</Drawer>
      <Box component="main" sx={{ flexGrow: 1, minWidth: 0, ml: { md: `${WIDTH}px` }, p: { xs: 2, md: 4 }, pt: { xs: 10, md: 12 } }}>
        <Outlet />
      </Box>
    </Box>
  );
}
