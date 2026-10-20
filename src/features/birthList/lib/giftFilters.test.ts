import type { GiftItem } from '../api/birthList';
import { filterGifts, readBudget, readTab, tabCounts } from './giftFilters';

const item = (id: string, price: number, wanted: number, purchased: number): GiftItem => ({
  id,
  productVariantId: id,
  productId: id,
  productSlug: id,
  productName: id,
  variantName: null,
  imageUrl: null,
  price,
  available: 10,
  quantityWanted: wanted,
  quantityPurchased: purchased,
  note: null,
});

const items = [item('body', 24.9, 6, 2), item('doudou', 29, 1, 1), item('gigoteuse', 69, 1, 0)];

describe('gift filters', () => {
  it('shows what is still available by default', () => {
    expect(filterGifts(items, readTab(null), readBudget(null)).map((gift) => gift.id)).toEqual([
      'body',
      'gigoteuse',
    ]);
  });

  it('filters offered gifts and budgets', () => {
    expect(filterGifts(items, 'offerts', 'tous').map((gift) => gift.id)).toEqual(['doudou']);
    expect(filterGifts(items, 'tout', 'plus-60').map((gift) => gift.id)).toEqual(['gigoteuse']);
  });

  it('counts pieces per tab', () => {
    expect(tabCounts(items)).toEqual({ disponibles: 5, offerts: 3, tout: 8 });
  });
});
