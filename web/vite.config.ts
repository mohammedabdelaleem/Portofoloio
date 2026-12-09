import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Split heavy vendor code so the first paint stays fast.
        manualChunks(id: string) {
          if (id.includes('node_modules')) {
            if (id.includes('framer-motion') || id.includes('/motion')) return 'motion';
            if (id.includes('@mui') || id.includes('@emotion')) return 'mui';
            if (id.includes('react')) return 'react';
          }
          return undefined;
        },
      },
    },
  },
});
