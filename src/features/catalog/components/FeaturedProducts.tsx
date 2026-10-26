import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useLocale, useTranslations } from 'use-intl';
import { ErrorNotice, SectionHeading } from '@/shared/ui';
import { catalogQueries } from '../api/queries';
import type { ProductSummary } from '../api/schemas';
import { useHomeProducts } from '../hooks/useHomeProducts';
import { useProductFilters } from '../hooks/useProductFilters';
import { CategoryChips } from './CategoryChips';
import { NoProducts } from './NoProducts';
import { ProductGrid, ProductGridSkeleton } from './ProductGrid';

type FeaturedProductsProps = {
  renderAction: (product: ProductSummary) => ReactNode;
  renderFavorite?: (product: ProductSummary) => ReactNode;
};

/** "Les plus aimés": the filterable product grid of the home page (anchor `#produits`). */
export function FeaturedProducts({ renderAction, renderFavorite }: FeaturedProductsProps) {
  const t = useTranslations('catalog');
  const locale = useLocale();
  const { selection, select } = useProductFilters();
  const { data: categories = [] } = useQuery(catalogQueries.categories(locale));
  const { data: ageRanges = [] } = useQuery(catalogQueries.ageRanges());
  const products = useHomeProducts();

  const category = categories.find((candidate) => candidate.categoryId === selection.categorie);
  const age = ageRanges.find((candidate) => candidate.code === selection.age);
  const title = [category?.name, age?.label].filter(Boolean).join(' · ') || t('featuredTitle');

  return (
    <section id="produits" aria-labelledby="featured-title" className="scroll-mt-28 py-12 sm:py-16">
      <SectionHeading
        id="featured-title"
        eyebrow={t('featuredEyebrow')}
        title={title}
        aside={<CategoryChips />}
      />
      {products.isError ? (
        <ErrorNotice
          error={products.error}
          onRetry={() => {
            void products.refetch();
          }}
        />
      ) : products.isPending ? (
        <ProductGridSkeleton count={8} />
      ) : products.data.items.length === 0 ? (
        <NoProducts
          onReset={() => {
            select({ categorie: null, age: null });
          }}
        />
      ) : (
        <ProductGrid
          products={products.data.items}
          renderAction={renderAction}
          renderFavorite={renderFavorite}
          stale={products.isPlaceholderData}
        />
      )}
    </section>
  );
}
