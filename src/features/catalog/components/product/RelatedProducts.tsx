import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useLocale, useTranslations } from 'use-intl';
import { catalogQueries } from '@/features/catalog/api/queries';
import type { ProductSummary } from '@/features/catalog/api/schemas';
import { ProductGrid } from '../ProductGrid';

type RelatedProductsProps = {
  productId: string;
  renderAction: (product: ProductSummary) => ReactNode;
  renderFavorite?: (product: ProductSummary) => ReactNode;
};

/** "Complétez la tenue": four products that go with this one. Nothing shows if none do. */
export function RelatedProducts({ productId, renderAction, renderFavorite }: RelatedProductsProps) {
  const t = useTranslations('product');
  const locale = useLocale();
  const { data: products = [] } = useQuery(catalogQueries.related(productId, locale));
  if (products.length === 0) return null;

  return (
    <section aria-labelledby="related-title" className="flex flex-col gap-6">
      <h2 id="related-title" className="text-title">
        {t('relatedTitle')}
      </h2>
      <ProductGrid
        products={products}
        renderAction={renderAction}
        renderFavorite={renderFavorite}
      />
    </section>
  );
}
