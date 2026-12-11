import { defineConfig, loadEnv } from 'vite';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** The one public URL of the portfolio. Override with VITE_SITE_URL when the domain changes. */
const DEFAULT_SITE_URL = 'https://portofoloio-web.netlify.app';

/** Replaces %SITE_URL% in index.html so canonical, og:url and og:image always use the same address. */
function siteUrlPlugin(siteUrl: string): Plugin {
  return {
    name: 'site-url-html',
    transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', siteUrl),
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_');
  const siteUrl = (env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '');
  return {
    plugins: [react(), siteUrlPlugin(siteUrl)],
    build: {
      rollupOptions: {
        output: {
          // Split heavy vendor code so the first paint stays fast. framer-motion is left to the bundler
          // so its animation features can stay in the lazily loaded chunk.
          manualChunks(id: string) {
            if (id.includes('node_modules')) {
              if (id.includes('@mui') || id.includes('@emotion')) return 'mui';
              if (id.includes('react')) return 'react';
            }
            return undefined;
          },
        },
      },
    },
  };
});
