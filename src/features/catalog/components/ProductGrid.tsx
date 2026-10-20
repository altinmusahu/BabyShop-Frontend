import type { ReactNode } from 'react';
import { useLocale } from 'use-intl';
import { paths } from '@/shared/i18n/paths';
import { cn } from '@/shared/lib/cn';
import { productTint } from '@/shared/lib/tint';
import { ProductCard, Skeleton } from '@/shared/ui';
import type { ProductSummary } from '../api/schemas';
import { useAgesLabel } from '../hooks/useAgesLabel';

const columns = {
  4: 'grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4',
  3: 'grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-5 lg:grid-cols-3',
};

type ProductGridProps = {
  products: readonly ProductSummary[];
  /** The add-to-cart control for a product, supplied by the page. */
  renderAction: (product: ProductSummary) => ReactNode;
  /** The wishlist heart for a product, supplied by the page. */
  renderFavorite?: ((product: ProductSummary) => ReactNode) | undefined;
  /** Replaces the API's badge, e.g. "De retour" in the favourites. */
  badgeFor?: ((product: ProductSummary) => ProductSummary['badge'] | undefined) | undefined;
  /** True while another filter loads and the previous products are still shown. */
  stale?: boolean;
  /** 3 next to a filter sidebar, 4 across the full width. */
  columnCount?: 3 | 4;
  className?: string;
};

export function ProductGrid({
  products,
  renderAction,
  renderFavorite,
  badgeFor,
  stale = false,
  columnCount = 4,
  className,
}: ProductGridProps) {
  const locale = useLocale();
  const agesLabel = useAgesLabel();

  return (
    <ul
      aria-busy={stale}
      className={cn(columns[columnCount], 'transition-opacity', stale && 'opacity-60', className)}
    >
      {products.map((product) => {
        const badge = badgeFor?.(product) ?? product.badge;
        return (
          <li key={product.productId}>
            <ProductCard
              productId={product.productId}
              href={paths.product(locale, product.slug)}
              name={product.name ?? ''}
              image={
                product.primaryImageUrl
                  ? { src: product.primaryImageUrl, alt: product.primaryImageAlt ?? '' }
                  : null
              }
              ages={agesLabel(product.ageRangeIds)}
              amount={product.fromPrice ?? 0}
              compareAtAmount={product.compareAtPrice}
              badge={badge?.label ?? null}
              badgeTone={badge?.tone === 'offer' ? 'coeur' : 'neutral'}
              tint={productTint(product.productId)}
              available={product.available}
              favorite={renderFavorite?.(product)}
              action={renderAction(product)}
            />
          </li>
        );
      })}
    </ul>
  );
}

export function ProductGridSkeleton({
  count = 4,
  columnCount = 4,
}: {
  count?: number;
  columnCount?: 3 | 4;
}) {
  return (
    <div className={columns[columnCount]}>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="flex flex-col gap-3">
          <Skeleton className="aspect-[1/1.04]" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-6 w-4/5" />
        </div>
      ))}
    </div>
  );
}
