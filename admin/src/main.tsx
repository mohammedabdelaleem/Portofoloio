import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppTheme } from './theme';
import { AuthProvider, useAuth } from './auth';
import { UnreadProvider } from './unread';
import Layout from './components/Layout';
import { Loading } from './components/common';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProjectsPage from './pages/ProjectsPage';
import ProjectEditorPage from './pages/ProjectEditorPage';
import { TechnologiesPage, CategoriesPage } from './pages/TaxonomyPages';
import CertificatesPage from './pages/CertificatesPage';
import SkillsPage from './pages/SkillsPage';
import ProfilePage from './pages/ProfilePage';
import MessagesPage from './pages/MessagesPage';
import AccountPage from './pages/AccountPage';

function Protected() {
  const { email, ready } = useAuth();
  if (!ready) return <Loading />;
  if (!email) return <Navigate to="/login" replace />;
  return <UnreadProvider><Layout /></UnreadProvider>;
}

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <AppTheme>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<Protected />}>
              <Route index element={<DashboardPage />} />
              <Route path="projects" element={<ProjectsPage />} />
              <Route path="projects/new" element={<ProjectEditorPage />} />
              <Route path="projects/:id" element={<ProjectEditorPage />} />
              <Route path="technologies" element={<TechnologiesPage />} />
              <Route path="categories" element={<CategoriesPage />} />
              <Route path="skills" element={<SkillsPage />} />
              <Route path="certificates" element={<CertificatesPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="messages" element={<MessagesPage />} />
              <Route path="account" element={<AccountPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </AppTheme>
  </StrictMode>,
);
