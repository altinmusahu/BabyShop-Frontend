import { useTranslations } from 'use-intl';
import type { Variant } from '@/features/catalog/api/schemas';

const LOW_STOCK = 5;

/** "● En stock · plus que 4 en 50/56", or that the chosen size is sold out. */
export function StockLine({ variant }: { variant: Variant | undefined }) {
  const t = useTranslations('product');
  if (!variant) return null;

  if (variant.available <= 0) {
    return <p className="text-ui font-bold">{t('sizeOut')}</p>;
  }
  return (
    <p className="flex items-center gap-2 text-ui font-bold text-sapin">
      <span aria-hidden="true" className="size-2 rounded-full bg-sapin" />
      {variant.available <= LOW_STOCK && variant.size
        ? t('inStockFew', { count: variant.available, size: variant.size })
        : t('inStock')}
    </p>
  );
}
