import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { createPayments } from './server/payments.mjs';

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/** The proxy keeps the request path (`/api/…`), so the target is the API's origin without `/api`. */
const apiOrigin = (url: string | undefined) =>
  (url ?? 'http://localhost:5115').replace(/\/+$/, '').replace(/\/api$/, '');

/** Payrexx routes in development, as server.mjs answers them in production. */
const payments = (env: Record<string, string>): Plugin => ({
  name: 'babyin-payments',
  apply: 'serve',
  configureServer(server) {
    const handlePayment = createPayments({ apiOrigin: apiOrigin(env.API_URL), env });
    server.middlewares.use((request, response, next) => {
      handlePayment(request, response).then((handled) => {
        if (!handled) next();
      }, next);
    });
  },
});

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react(), tailwindcss(), payments(env)],
    // Only `VITE_*` reach the bundle. API_URL and PAYREXX_* stay server-side.
    envPrefix: ['VITE_'],
    resolve: {
      alias: { '@': fromRoot('./src') },
    },
    server: {
      // 5173 is the storefront: both can run side by side.
      port: 5174,
      // Same-origin /api in development: no CORS needed. `secure: false` accepts the .NET dev certificate.
      proxy: { '/api': { target: apiOrigin(env.API_URL), changeOrigin: true, secure: false } },
    },
  };
});