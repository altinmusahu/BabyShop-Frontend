import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useLocale, useTranslations } from 'use-intl';
import { ErrorNotice } from '@/shared/ui';
import { catalogQueries } from '../api/queries';
import type { Badge, ProductSummary } from '../api/schemas';
import { useHomeProducts } from '../hooks/useHomeProducts';
import { useProductFilters } from '../hooks/useProductFilters';
import { findCategory } from '../lib/categorySlugs';
import { NoProducts } from './NoProducts';
import { ProductGrid, ProductGridSkeleton, type GridTile } from './ProductGrid';

type FeaturedProductsProps = {
  renderAction: (product: ProductSummary) => ReactNode;
  renderFavorite?: (product: ProductSummary) => ReactNode;
  /** Title when no filter is on; a filter shows "Category · Age" instead. */
  title?: string;
  /** Shown on the right of the title, e.g. a "Tout voir →" link. */
  aside?: ReactNode;
  /** Promotional tiles mixed into the grid (collection, quote…). */
  tiles?: readonly GridTile[];
  /** At most this many products, so the tiles and products fill whole rows. */
  limit?: number;
};

/**
 * The home mosaic (anchor `#produits`): products for the age and category in the URL, with
 * promotional tiles in between.
 */
export function FeaturedProducts({
  renderAction,
  renderFavorite,
  title,
  aside,
  tiles,
  limit,
}: FeaturedProductsProps) {
  const t = useTranslations('catalog');
  const locale = useLocale();
  const { selection, select } = useProductFilters();
  const { data: categories = [] } = useQuery(catalogQueries.categories(locale));
  const { data: ageRanges = [] } = useQuery(catalogQueries.ageRanges());
  const products = useHomeProducts();

  const category = findCategory(categories, selection.categorie);
  const age = ageRanges.find((candidate) => candidate.code === selection.age);
  const filtered = [category?.name, age?.label].filter(Boolean).join(' · ');
  const heading = filtered === '' ? (title ?? t('featuredTitle')) : filtered;
  const organic: Badge = { label: t('organic'), tone: 'info' };

  return (
    <section id="produits" aria-labelledby="featured-title" className="scroll-mt-28 py-8 sm:py-10">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h2 id="featured-title" className="font-display text-[1.75rem] leading-tight font-semibold">
          {heading}
        </h2>
        {aside}
      </div>
      {products.isError ? (
        <ErrorNotice
          error={products.error}
          onRetry={() => {
            void products.refetch();
          }}
        />
      ) : products.isPending ? (
        <ProductGridSkeleton count={10} columnCount={5} />
      ) : products.data.items.length === 0 ? (
        <NoProducts
          onReset={() => {
            select({ categorie: null, age: null });
          }}
        />
      ) : (
        <ProductGrid
          products={products.data.items.slice(0, limit)}
          renderAction={renderAction}
          renderFavorite={renderFavorite}
          badgeFor={(product) => (product.isOrganic ? organic : undefined)}
          tiles={tiles}
          columnCount={5}
          stale={products.isPlaceholderData}
        />
      )}
    </section>
  );
}
