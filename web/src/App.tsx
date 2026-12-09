import { Box } from '@mui/material';
import AmbientBackground from './components/common/AmbientBackground';
import BackToTop from './components/common/BackToTop';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Hero from './components/hero/Hero';
import ProjectsSection from './components/projects/ProjectsSection';
import SkillsSection from './components/skills/SkillsSection';
import CertificatesSection from './components/certificates/CertificatesSection';
import AboutSection from './components/about/AboutSection';
import ContactSection from './components/contact/ContactSection';

export default function App() {
  return (
    <Box sx={{ position: 'relative', minHeight: '100vh' }}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <AmbientBackground />
      <Navbar />
      <Box component="main" id="main" sx={{ position: 'relative', zIndex: 1 }}>
        <Hero />
        <ProjectsSection />
        <SkillsSection />
        <CertificatesSection />
        <AboutSection />
        <ContactSection />
      </Box>
      <Footer />
      <BackToTop />
    </Box>
  );
}
