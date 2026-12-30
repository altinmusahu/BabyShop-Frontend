import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import '@fontsource/nunito/400.css';
import '@fontsource/nunito/700.css';
import '@fontsource/nunito/800.css';
import './styles/globals.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { tolerateTranslatedPages } from './shared/lib/translatedPage';

const root = document.getElementById('root');
if (!root) throw new Error('index.html is missing <div id="root">.');

tolerateTranslatedPages();

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
