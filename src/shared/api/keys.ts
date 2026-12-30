import type { Locale } from '@/shared/i18n/config';

export type ProductFilters = {
  locale: Locale;
  categoryId?: string | undefined;
  ageRange?: string | undefined;
};

/** Filters of a category or search listing, as the API takes them. */
export type CatalogQuery = {
  locale: Locale;
  category?: string | undefined;
  categoryId?: string | undefined;
  subcategory?: string | undefined;
  q?: string | undefined;
  ages?: readonly string[] | undefined;
  sizes?: readonly string[] | undefined;
  colors?: readonly string[] | undefined;
  materials?: readonly string[] | undefined;
  maxPrice?: number | undefined;
  inStock?: boolean | undefined;
  isNew?: boolean | undefined;
  onSale?: boolean | undefined;
  sort?: string | undefined;
  page?: number | undefined;
  pageSize?: number | undefined;
};

/**
 * Every TanStack Query key in one place, so invalidations match what queries use. Everything that
 * belongs to the signed-in customer starts with `account`, so signing out clears it in one call.
 */
export const queryKeys = {
  ageRanges: () => ['age-ranges'] as const,
  categories: (locale: Locale) => ['categories', locale] as const,
  category: (slug: string, locale: Locale) => ['category', slug, locale] as const,
  products: (filters: ProductFilters) => ['products', filters] as const,
  catalog: (query: CatalogQuery) => ['catalog', query] as const,
  productsByIds: (ids: readonly string[], locale: Locale) =>
    ['products-by-ids', ids, locale] as const,
  product: (productId: string, locale: Locale) => ['product', productId, locale] as const,
  productById: (productId: string, locale: Locale) => ['product-by-id', productId, locale] as const,
  related: (productId: string, locale: Locale) => ['related', productId, locale] as const,
  reviews: (productId: string) => ['reviews', productId] as const,
  search: (q: string, locale: Locale) => ['search', q, locale] as const,
  shippingMethods: (locale: Locale) => ['shipping-methods', locale] as const,
  /** Prefix for everything about the cart, whatever the language. */
  carts: () => ['cart'] as const,
  cart: (cartId: string, locale: Locale) => ['cart', cartId, locale] as const,
  cartQuote: (cartId: string, locale: Locale, shippingMethodId: string | null) =>
    ['cart', cartId, 'quote', locale, shippingMethodId] as const,
  recommendations: (cartId: string, locale: Locale) =>
    ['cart', cartId, 'recommended', locale] as const,
  voucher: (code: string) => ['voucher', code] as const,
  order: (orderId: string, locale: Locale) => ['order', orderId, locale] as const,
  paymentStatus: (orderId: string) => ['payment-status', orderId] as const,
  tracking: (orderNumber: string, code: string | null, locale: Locale) =>
    ['tracking', orderNumber, code, locale] as const,
  giftList: (shareCode: string, locale: Locale) => ['gift-list', shareCode, locale] as const,
  /** Prefix: the list in every language. */
  giftLists: (shareCode: string) => ['gift-list', shareCode] as const,
  giftListSearch: (q: string) => ['gift-list-search', q] as const,
  journal: (locale: Locale, topic: string | null) => ['journal', locale, topic] as const,
  article: (slug: string, locale: Locale) => ['article', slug, locale] as const,

  account: () => ['account'] as const,
  me: () => ['account', 'me'] as const,
  addresses: (userId: string) => ['account', 'addresses', userId] as const,
  children: (userId: string) => ['account', 'children', userId] as const,
  preferences: (userId: string) => ['account', 'preferences', userId] as const,
  wishlist: (userId: string) => ['account', 'wishlist', userId] as const,
  orders: (userId: string) => ['account', 'orders', userId] as const,
  orderByNumber: (orderNumber: string, locale: Locale) =>
    ['account', 'order', orderNumber, locale] as const,
  myGiftLists: (userId: string) => ['account', 'gift-lists', userId] as const,
  returns: (userId: string) => ['account', 'returns', userId] as const,
  returnQuote: (orderId: string, selection: string, method: string) =>
    ['account', 'return-quote', orderId, selection, method] as const,
};
