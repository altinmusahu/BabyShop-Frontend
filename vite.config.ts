import { rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/** public/ also holds the MSW worker and mock images for development; keep them out of dist. */
function dropDevAssets(): Plugin {
  return {
    name: 'drop-dev-assets',
    apply: 'build',
    async closeBundle() {
      await rm(fromRoot('./dist/mockServiceWorker.js'), { force: true });
      await rm(fromRoot('./dist/mocks'), { recursive: true, force: true });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react(), tailwindcss(), dropDevAssets()],
    resolve: {
      alias: {
        '@mocks': fromRoot('./mocks'),
        '@tests': fromRoot('./tests'),
        '@': fromRoot('./src'),
      },
    },
    server: {
      port: 5173,
      // Same-origin /api in development, like production behind one domain: no CORS needed.
      proxy: { '/api': { target: env.API_URL ?? 'http://localhost:5115', changeOrigin: true } },
    },
  };
});
