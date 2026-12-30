import type { Locale } from './config';

export const legalDocuments = ['cgv', 'confidentialite', 'cookies', 'mentions-legales'] as const;
export type LegalDocument = (typeof legalDocuments)[number];

const withQuery = (path: string, query: Record<string, string | null | undefined>) => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) if (value) params.set(key, value);
  const search = params.toString();
  return search ? `${path}?${search}` : path;
};

/**
 * Every storefront URL is built here, so localized path segments can change in one place.
 * The router (app/router.tsx) declares the same segments.
 */
export const paths = {
  home: (locale: Locale) => `/${locale}`,
  /** Every product; a category's slug opens it on that one. */
  shop: (locale: Locale, categorySlug?: string | null) =>
    withQuery(`/${locale}/boutique`, { categorie: categorySlug }),
  category: (locale: Locale, name: string) => `/${locale}/categorie/${name}`,
  product: (locale: Locale, slug: string) => `/${locale}/p/${slug}`,
  search: (locale: Locale, q?: string) => withQuery(`/${locale}/recherche`, { q }),
  sizeGuide: (locale: Locale) => `/${locale}/guide-des-tailles`,

  cart: (locale: Locale) => `/${locale}/panier`,
  checkout: (locale: Locale) => `/${locale}/commande`,
  checkoutContact: (locale: Locale) => `/${locale}/commande/coordonnees`,
  checkoutShipping: (locale: Locale) => `/${locale}/commande/livraison`,
  checkoutPayment: (locale: Locale) => `/${locale}/commande/paiement`,
  /** `payment` says how a payment that did not go through ended (server/payments.mjs adds it too). */
  confirmation: (locale: Locale, orderId: string, payment?: 'echec' | 'annule') =>
    withQuery(`/${locale}/commande/merci/${orderId}`, { paiement: payment }),

  /** `returnTo` brings the customer back where they were once signed in. */
  login: (locale: Locale, returnTo?: string) =>
    withQuery(`/${locale}/connexion`, { retour: returnTo }),
  register: (locale: Locale, returnTo?: string) =>
    withQuery(`/${locale}/inscription`, { retour: returnTo }),
  forgotPassword: (locale: Locale) => `/${locale}/mot-de-passe-oublie`,

  account: (locale: Locale) => `/${locale}/compte`,
  orders: (locale: Locale) => `/${locale}/compte/commandes`,
  order: (locale: Locale, orderNumber: string) => `/${locale}/compte/commandes/${orderNumber}`,
  newReturn: (locale: Locale, orderNumber: string) =>
    `/${locale}/compte/commandes/${orderNumber}/retour`,
  returns: (locale: Locale) => `/${locale}/compte/retours`,
  favorites: (locale: Locale) => `/${locale}/compte/favoris`,
  addresses: (locale: Locale) => `/${locale}/compte/adresses`,
  profile: (locale: Locale) => `/${locale}/compte/profil`,

  track: (locale: Locale) => `/${locale}/suivi`,
  /** `code` is the access code from the lookup or the shipping e-mail; signed-in owners need none. */
  trackResult: (locale: Locale, orderNumber: string, code?: string | null) =>
    withQuery(`/${locale}/suivi/${orderNumber}`, { code }),

  birthList: (locale: Locale) => `/${locale}/liste`,
  createBirthList: (locale: Locale) => `/${locale}/liste/creer`,
  sharedBirthList: (locale: Locale, shareCode: string) => `/${locale}/liste/${shareCode}`,

  help: (locale: Locale) => `/${locale}/aide`,
  contact: (locale: Locale, orderNumber?: string) =>
    withQuery(`/${locale}/aide/contact`, { commande: orderNumber }),
  deliveryReturns: (locale: Locale) => `/${locale}/aide/livraison-retours`,
  journal: (locale: Locale, topic?: string | null) =>
    withQuery(`/${locale}/journal`, { theme: topic }),
  article: (locale: Locale, slug: string) => `/${locale}/journal/${slug}`,
  about: (locale: Locale) => `/${locale}/a-propos`,
  legal: (locale: Locale, document: LegalDocument) => `/${locale}/informations-legales/${document}`,
};

/** Home with the product filters of its "Les plus aimés" grid, e.g. `/fr?categorie=sommeil#produits`. */
export function homeWithFilters(
  locale: Locale,
  filters: { categorie?: string | null; age?: string | null },
): string {
  const params = new URLSearchParams();
  if (filters.categorie) params.set('categorie', filters.categorie);
  if (filters.age) params.set('age', filters.age);
  const query = params.toString();
  return `${paths.home(locale)}${query ? `?${query}` : ''}#produits`;
}

/** A path inside the shop (`/fr/…`), safe to redirect to after signing in. Anything else → null. */
export function safeReturnPath(value: string | null): string | null {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return null;
  return /^\/(fr|de|it|en)(\/|$|\?)/.test(value) ? value : null;
}
