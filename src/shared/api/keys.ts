import type { Locale } from '@/shared/i18n/config';

export type ProductFilters = {
  locale: Locale;
  categoryId?: string | undefined;
  ageRange?: string | undefined;
};

/** Every TanStack Query key in one place, so invalidations match what queries use. */
export const queryKeys = {
  ageRanges: () => ['age-ranges'] as const,
  categories: (locale: Locale) => ['categories', locale] as const,
  products: (filters: ProductFilters) => ['products', filters] as const,
  product: (productId: string, locale: Locale) => ['product', productId, locale] as const,
  shippingMethods: (locale: Locale) => ['shipping-methods', locale] as const,
  /** Prefix for everything about the cart, whatever the language. */
  carts: () => ['cart'] as const,
  cart: (cartId: string, locale: Locale) => ['cart', cartId, locale] as const,
};
