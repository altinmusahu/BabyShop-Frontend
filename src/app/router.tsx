import { createBrowserRouter, redirect, type RouteObject } from 'react-router';
import { preferredLocale } from '@/shared/i18n/config';
import { AppCrash } from './layouts/AppCrash';
import { AppLoading } from './layouts/AppLoading';
import { LocaleLayout } from './layouts/LocaleLayout';
import { localeLoader } from './layouts/localeLoader';
import { ShopLayout } from './layouts/ShopLayout';
import { shopLoader } from './layouts/shopLoader';
import { HomePage } from './routes/home/HomePage';
import { homeLoader } from './routes/home/homeLoader';
import { NotFoundPage } from './routes/NotFoundPage';
import { RouteError } from './routes/RouteError';
import { accountRoute, checkoutRoute, shopRoutes } from './routes';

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
    // Shown while the language's messages load on the very first visit.
    HydrateFallback: AppLoading,
    children: [
      {
        // Pathless route so page errors render inside the layout, with translations.
        ErrorBoundary: RouteError,
        children: [
          {
            // Ribbon, header, footer and cart around every shop page.
            loader: shopLoader,
            Component: ShopLayout,
            children: [
              { index: true, loader: homeLoader, Component: HomePage },
              ...shopRoutes,
              accountRoute,
              { path: '*', Component: NotFoundPage },
            ],
          },
          checkoutRoute,
          ...devRoutes,
        ],
      },
    ],
  },
]);
