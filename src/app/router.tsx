import { createBrowserRouter, redirect, type RouteObject } from 'react-router';
import { preferredLocale } from '@/shared/i18n/config';
import { AppCrash } from './layouts/AppCrash';
import { LocaleLayout } from './layouts/LocaleLayout';
import { localeLoader } from './layouts/localeLoader';
import { HomePage } from './routes/HomePage';
import { NotFoundPage } from './routes/NotFoundPage';
import { RouteError } from './routes/RouteError';

/** Dev-only pages: never part of a production build. */
const devRoutes: RouteObject[] = import.meta.env.DEV
  ? [
      {
        path: 'styleguide',
        lazy: {
          Component: async () =>
            (await import('./routes/styleguide/StyleguidePage')).StyleguidePage,
        },
      },
    ]
  : [];

export const router = createBrowserRouter([
  {
    path: '/',
    loader: () => redirect(`/${preferredLocale(navigator.languages)}`),
  },
  {
    // Every page lives under /fr, /de, /it or /en. Anything else is redirected (see localeLoader).
    path: '/:locale',
    loader: localeLoader,
    Component: LocaleLayout,
    ErrorBoundary: AppCrash,
    children: [
      {
        // Pathless route so page errors render inside the layout, with translations.
        ErrorBoundary: RouteError,
        children: [
          { index: true, Component: HomePage },
          ...devRoutes,
          { path: '*', Component: NotFoundPage },
        ],
      },
    ],
  },
]);
