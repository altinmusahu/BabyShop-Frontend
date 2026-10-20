import { createElement } from 'react';
import type { ProductSummary } from '@/features/catalog';
import { FavoriteButton } from '@/features/wishlist';
import { ProductAddButton } from './ProductAddButton';

/**
 * The two controls every product tile carries, composed here so catalog, cart and wishlist stay
 * independent: the round `+` (cart + size picker) and the heart (wishlist).
 */
export const productSlots = {
  renderAction: (product: ProductSummary) => createElement(ProductAddButton, { product }),
  renderFavorite: (product: ProductSummary) =>
    createElement(FavoriteButton, {
      productId: product.productId,
      productName: product.name ?? '',
    }),
};
