import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import '@fontsource/nunito/400.css';
import '@fontsource/nunito/700.css';
import '@fontsource/nunito/800.css';
import './styles/globals.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { env } from './shared/config/env';

/** In development, MSW answers /api/* until the .NET endpoints exist (VITE_API_MOCKS=true). */
async function startMocks() {
  if (!import.meta.env.DEV || !env.VITE_API_MOCKS) return;
  const { worker } = await import('@mocks/browser');
  await worker.start({ onUnhandledFrame: 'bypass', quiet: true });
}

const root = document.getElementById('root');
if (!root) throw new Error('index.html is missing <div id="root">.');

// The router starts loading data as soon as it is created, so import the app only once the
// mocks (if any) are listening.
void startMocks().then(async () => {
  const { App } = await import('./app/App');
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
