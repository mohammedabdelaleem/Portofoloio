import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { LazyMotion, MotionConfig } from 'framer-motion';
import App from './App';
import { PortfolioProvider } from './data/PortfolioProvider';
import { ColorModeProvider } from './theme/ColorModeProvider';

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <ColorModeProvider>
      {/* Honors the visitor's "reduce motion" system setting for every animation. */}
      <MotionConfig reducedMotion="user">
        <LazyMotion features={() => import('./motionFeatures').then((mod) => mod.default)} strict>
          <PortfolioProvider>
            <App />
          </PortfolioProvider>
        </LazyMotion>
      </MotionConfig>
    </ColorModeProvider>
  </StrictMode>,
);
