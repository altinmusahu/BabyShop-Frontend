import { redirect, type RouteObject } from 'react-router';
import { isLocale } from '@/shared/i18n/config';
import { paths } from '@/shared/i18n/paths';
import {
  guestsOnly,
  requireCart,
  requireCustomer,
  requireStep,
  startCheckout,
} from './layouts/guards';

/**
 * Pages beyond the home page are split into their own chunks and load on first visit, with their
 * loader. Path segments match `shared/i18n/paths.ts`.
 */
export const shopRoutes: RouteObject[] = [
  {
    path: 'boutique',
    lazy: {
      loader: async () => (await import('./routes/catalog/shopLoader')).shopLoader,
      Component: async () => (await import('./routes/catalog/ShopPage')).ShopPage,
    },
  },
  {
    path: 'c/:slug',
    lazy: {
      loader: async () => (await import('./routes/catalog/categoryLoader')).categoryLoader,
      Component: async () => (await import('./routes/catalog/CategoryPage')).CategoryPage,
    },
  },
  {
    path: 'p/:Id',
    lazy: {
      loader: async () => (await import('./routes/product/productLoader')).productLoader,
      Component: async () => (await import('./routes/product/ProductPage')).ProductPage,
    },
  },
  {
    path: 'recherche',
    lazy: { Component: async () => (await import('./routes/catalog/SearchPage')).SearchPage },
  },
  {
    path: 'guide-des-tailles',
    lazy: { Component: async () => (await import('./routes/catalog/SizeGuidePage')).SizeGuidePage },
  },
  {
    path: 'panier',
    lazy: { Component: async () => (await import('./routes/cart/CartPage')).CartPage },
  },
  {
    path: 'commande/merci/:orderId',
    lazy: {
      Component: async () => (await import('./routes/checkout/ConfirmationPage')).ConfirmationPage,
    },
  },
  {
    path: 'connexion',
    loader: guestsOnly,
    lazy: { Component: async () => (await import('./routes/auth/LoginPage')).LoginPage },
  },
  {
    path: 'inscription',
    loader: guestsOnly,
    lazy: { Component: async () => (await import('./routes/auth/RegisterPage')).RegisterPage },
  },
  {
    path: 'mot-de-passe-oublie',
    lazy: {
      Component: async () => (await import('./routes/auth/ForgotPasswordPage')).ForgotPasswordPage,
    },
  },
  {
    path: 'suivi',
    lazy: { Component: async () => (await import('./routes/tracking/TrackPage')).TrackPage },
  },
  {
    path: 'suivi/:orderNumber',
    lazy: {
      Component: async () => (await import('./routes/tracking/TrackResultPage')).TrackResultPage,
    },
  },
  {
    path: 'liste',
    lazy: {
      Component: async () => (await import('./routes/birthList/BirthListPage')).BirthListPage,
    },
  },
  {
    path: 'liste/creer',
    loader: requireCustomer,
    lazy: {
      Component: async () => (await import('./routes/birthList/CreateListPage')).CreateListPage,
    },
  },
  {
    path: 'liste/:shareCode',
    lazy: {
      Component: async () => (await import('./routes/birthList/SharedListPage')).SharedListPage,
    },
  },
  {
    path: 'aide',
    lazy: { Component: async () => (await import('./routes/help/HelpPage')).HelpPage },
  },
  {
    path: 'aide/contact',
    lazy: { Component: async () => (await import('./routes/help/ContactPage')).ContactPage },
  },
  {
    path: 'aide/livraison-retours',
    lazy: { Component: async () => (await import('./routes/help/DeliveryPage')).DeliveryPage },
  },
  {
    path: 'journal',
    lazy: { Component: async () => (await import('./routes/journal/JournalPage')).JournalPage },
  },
  {
    path: 'journal/:slug',
    lazy: { Component: async () => (await import('./routes/journal/ArticlePage')).ArticlePage },
  },
  {
    path: 'a-propos',
    lazy: { Component: async () => (await import('./routes/about/AboutPage')).AboutPage },
  },
  {
    path: 'informations-legales/:document',
    lazy: { Component: async () => (await import('./routes/legal/LegalPage')).LegalPage },
  },
];

/** "Mon compte", behind the sign-in guard. */
export const accountRoute: RouteObject = {
  path: 'compte',
  loader: requireCustomer,
  lazy: { Component: async () => (await import('./layouts/AccountLayout')).AccountLayout },
  children: [
    {
      index: true,
      lazy: {
        Component: async () => (await import('./routes/account/DashboardPage')).DashboardPage,
      },
    },
    {
      path: 'commandes',
      lazy: { Component: async () => (await import('./routes/account/OrdersPage')).OrdersPage },
    },
    {
      path: 'commandes/:orderNumber',
      lazy: {
        Component: async () => (await import('./routes/account/OrderDetailPage')).OrderDetailPage,
      },
    },
    {
      path: 'commandes/:orderNumber/retour',
      lazy: {
        Component: async () => (await import('./routes/account/NewReturnPage')).NewReturnPage,
      },
    },
    {
      path: 'retours',
      lazy: { Component: async () => (await import('./routes/account/ReturnsPage')).ReturnsPage },
    },
    {
      path: 'favoris',
      lazy: {
        Component: async () => (await import('./routes/account/FavoritesPage')).FavoritesPage,
      },
    },
    {
      path: 'adresses',
      lazy: {
        Component: async () => (await import('./routes/account/AddressesPage')).AddressesPage,
      },
    },
    {
      path: 'profil',
      lazy: { Component: async () => (await import('./routes/account/ProfilePage')).ProfilePage },
    },
  ],
};

/** Checkout has its own frame (no shop navigation) and needs a filled cart. */
export const checkoutRoute: RouteObject = {
  path: 'commande',
  loader: requireCart,
  lazy: { Component: async () => (await import('./layouts/CheckoutLayout')).CheckoutLayout },
  children: [
    {
      index: true,
      loader: ({ params }) =>
        redirect(paths.checkoutContact(isLocale(params.locale) ? params.locale : 'fr')),
    },
    {
      path: 'coordonnees',
      loader: startCheckout,
      handle: { step: 'contact' },
      lazy: {
        Component: async () => (await import('./routes/checkout/ContactStepPage')).ContactStepPage,
      },
    },
    {
      path: 'livraison',
      loader: requireStep('contact'),
      handle: { step: 'shipping' },
      lazy: {
        Component: async () =>
          (await import('./routes/checkout/ShippingStepPage')).ShippingStepPage,
      },
    },
    {
      path: 'paiement',
      loader: requireStep('shipping'),
      handle: { step: 'payment' },
      lazy: {
        Component: async () => (await import('./routes/checkout/PaymentStepPage')).PaymentStepPage,
      },
    },
  ],
};
