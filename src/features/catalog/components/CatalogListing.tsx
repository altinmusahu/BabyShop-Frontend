import type { ReactNode } from 'react';
import { useTranslations } from 'use-intl';
import { ErrorNotice, Pagination } from '@/shared/ui';
import type { ProductSummary } from '../api/schemas';
import { useCatalogFilters } from '../hooks/useCatalogFilters';
import { useListing } from '../hooks/useListing';
import { ActiveFilters } from './filters/ActiveFilters';
import { FilterPanel } from './filters/FilterPanel';
import { MobileFilterSheet } from './filters/MobileFilterSheet';
import { SortSelect } from './filters/SortSelect';
import { NoProducts } from './NoProducts';
import { ProductGrid, ProductGridSkeleton } from './ProductGrid';

type CatalogListingProps = {
  /** A category page lists one category; the search lists what matches `q`. */
  scope: { category?: string; q?: string };
  renderAction: (product: ProductSummary) => ReactNode;
  renderFavorite?: (product: ProductSummary) => ReactNode;
  /** Shown under the grid (buying advice). */
  footer?: ReactNode;
};

/** Filter sidebar (sheet on phones), count, active filters, sorting, grid and pages. */
export function CatalogListing({
  scope,
  renderAction,
  renderFavorite,
  footer,
}: CatalogListingProps) {
  const t = useTranslations('catalog');
  const { filters, apply, reset, hrefForPage } = useCatalogFilters();
  const { listing, error, retry } = useListing(scope, filters);
  const facets = listing.data?.facets;

  return (
    <div className="grid gap-8 lg:grid-cols-[15rem_1fr] lg:gap-10">
      <aside aria-label={t('filtersLabel')} className="hidden lg:block">
        <FilterPanel idPrefix="side" filters={filters} facets={facets} onChange={apply} />
      </aside>

      <div className="flex min-w-0 flex-col gap-6">
        <div className="flex gap-3 lg:hidden">
          <MobileFilterSheet filters={filters} facets={facets} scope={scope} onApply={apply} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <p role="status" className="font-display text-body font-semibold">
              {listing.data ? t('articleCount', { count: listing.data.totalCount }) : ' '}
            </p>
            <ActiveFilters filters={filters} facets={facets} onChange={apply} onReset={reset} />
          </div>
          <SortSelect
            value={filters.sort}
            onChange={(sort) => {
              apply({ sort });
            }}
          />
        </div>

        {error ? (
          <ErrorNotice error={error} onRetry={retry} />
        ) : !listing.data ? (
          <ProductGridSkeleton count={6} columnCount={3} />
        ) : listing.data.items.length === 0 ? (
          <NoProducts onReset={reset} />
        ) : (
          <ProductGrid
            products={listing.data.items}
            renderAction={renderAction}
            renderFavorite={renderFavorite}
            stale={listing.isPlaceholderData}
            columnCount={3}
          />
        )}

        {listing.data && (
          <Pagination
            page={listing.data.page}
            totalPages={listing.data.totalPages}
            hrefFor={hrefForPage}
            className="pt-4"
          />
        )}
        {footer}
      </div>
    </div>
  );
}
