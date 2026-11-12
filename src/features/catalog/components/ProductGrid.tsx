import { Fragment, type ReactNode } from 'react';
import { useLocale } from 'use-intl';
import { paths } from '@/shared/i18n/paths';
import { cn } from '@/shared/lib/cn';
import { productTint } from '@/shared/lib/tint';
import { ProductCard, Skeleton } from '@/shared/ui';
import type { Badge, ProductSummary } from '../api/schemas';

const columns = {
  5: 'grid grid-flow-row-dense grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 md:gap-x-4 lg:grid-cols-5',
  4: 'grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4',
  3: 'grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-5 lg:grid-cols-3',
};

/**
 * A promotional tile mixed into the grid (collection, quote, birth list…). `at` is the index of
 * the product it comes before; `className` sets its span, e.g. `col-span-2 lg:row-span-2`.
 */
export type GridTile = { key: string; at: number; node: ReactNode; className?: string };

type ProductGridProps = {
  products: readonly ProductSummary[];
  /** The add-to-cart control for a product, supplied by the page. */
  renderAction: (product: ProductSummary) => ReactNode;
  /** The wishlist heart for a product, supplied by the page. */
  renderFavorite?: ((product: ProductSummary) => ReactNode) | undefined;
  /** A badge set by the page, e.g. "De retour" in the favourites. */
  badgeFor?: ((product: ProductSummary) => Badge | undefined) | undefined;
  /** Promotional tiles placed between the products. */
  tiles?: readonly GridTile[] | undefined;
  /** True while another filter loads and the previous products are still shown. */
  stale?: boolean;
  /** 3 next to a filter sidebar, 4 across the full width, 5 for the dense home mosaic. */
  columnCount?: 3 | 4 | 5;
  className?: string;
};

export function ProductGrid({
  products,
  renderAction,
  renderFavorite,
  badgeFor,
  tiles = [],
  stale = false,
  columnCount = 4,
  className,
}: ProductGridProps) {
  const locale = useLocale();
  const tilesAt = (index: number) =>
    tiles
      .filter((tile) => tile.at === index)
      .map((tile) => (
        <li key={tile.key} className={tile.className}>
          {tile.node}
        </li>
      ));

  return (
    <ul
      aria-busy={stale}
      className={cn(columns[columnCount], 'transition-opacity', stale && 'opacity-60', className)}
    >
      {products.map((product, index) => {
        const badge = badgeFor?.(product);
        return (
          <Fragment key={product.productId}>
            {tilesAt(index)}
            <li>
              <ProductCard
                productId={product.productId}
                href={paths.product(locale, product.productId)}
                name={product.name ?? ''}
                image={product.primaryImageUrl ? { src: product.primaryImageUrl, alt: '' } : null}
                amount={product.fromPrice ?? 0}
                badge={badge?.label ?? null}
                badgeTone={badge?.tone === 'offer' ? 'coeur' : 'neutral'}
                tint={productTint(product.productId)}
                favorite={renderFavorite?.(product)}
                action={renderAction(product)}
                size={columnCount === 5 ? 'sm' : 'md'}
              />
            </li>
          </Fragment>
        );
      })}
      {/* Tiles placed after the last product (e.g. when a filter returns fewer items). */}
      {tiles
        .filter((tile) => tile.at >= products.length)
        .map((tile) => (
          <li key={tile.key} className={tile.className}>
            {tile.node}
          </li>
        ))}
    </ul>
  );
}

export function ProductGridSkeleton({
  count = 4,
  columnCount = 4,
}: {
  count?: number;
  columnCount?: 3 | 4 | 5;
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
