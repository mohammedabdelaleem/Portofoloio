import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { apiEnabled, fetchPortfolio } from '../api/portfolioApi';
import type { PortfolioData } from '../types/portfolio';
import { FALLBACK_PORTFOLIO } from './fallback';

type Source = 'builtin' | 'api';
interface PortfolioContextValue extends PortfolioData {
  /** Where the content on screen came from. */
  source: Source;
}

const PortfolioContext = createContext<PortfolioContextValue>({ ...FALLBACK_PORTFOLIO, source: 'builtin' });

/** Renders the built-in content immediately, then swaps in the API's content when it arrives. */
export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PortfolioContextValue>({ ...FALLBACK_PORTFOLIO, source: 'builtin' });

  useEffect(() => {
    if (!apiEnabled) return;
    const controller = new AbortController();
    fetchPortfolio(controller.signal)
      .then((data) => setState({ ...data, source: 'api' }))
      .catch((error: unknown) => {
        if ((error as Error).name !== 'AbortError') {
          console.warn('Portfolio API unavailable, showing built-in content.', error);
        }
      });
    return () => controller.abort();
  }, []);

  return <PortfolioContext.Provider value={state}>{children}</PortfolioContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const usePortfolio = () => useContext(PortfolioContext);
