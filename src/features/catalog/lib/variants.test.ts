import type { Variant } from '../api/schemas';
import { colorsOf, pickVariant, sizesIn } from './variants';

const variant = (
  id: string,
  swatch: string,
  size: string,
  available: number,
  sortOrder: number,
): Variant => ({
  id,
  ageRangeId: null,
  size,
  price: 24.9,
  available,
  isActive: true,
  sortOrder,
  color: swatch === 'blanc' ? 'Lait & cœur' : 'Soleil',
  swatch,
});

const variants = [
  variant('w-50', 'blanc', '50/56', 0, 1),
  variant('w-62', 'blanc', '62', 4, 2),
  variant('y-50', 'soleil', '50/56', 7, 3),
];

describe('product variants', () => {
  it('lists colours once, in order', () => {
    expect(colorsOf(variants)).toEqual([
      { swatch: 'blanc', label: 'Lait & cœur' },
      { swatch: 'soleil', label: 'Soleil' },
    ]);
  });

  it('lists the sizes of a colour', () => {
    expect(sizesIn(variants, 'soleil').map((item) => item.id)).toEqual(['y-50']);
  });

  it('finds the chosen size, or the first one in stock', () => {
    expect(pickVariant(variants, 'blanc', '50/56')?.id).toBe('w-50');
    expect(pickVariant(variants, 'blanc', '98')?.id).toBe('w-62');
    expect(pickVariant(variants, null, null)?.id).toBe('w-62');
  });
});
