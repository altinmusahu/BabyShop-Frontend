import type { ReactNode } from 'react';
import { useLocale, useTranslations } from 'use-intl';
import { paths } from '@/shared/i18n/paths';
import { cn } from '@/shared/lib/cn';
import { ProductCard, Skeleton } from '@/shared/ui';
import type { ProductSummary } from '../api/schemas';
import { useAgesLabel } from '../hooks/useAgesLabel';

const gridClass = 'grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4';

type ProductGridProps = {
  products: readonly ProductSummary[];
  /** The add-to-cart control for a product, supplied by the page. */
  renderAction: (product: ProductSummary) => ReactNode;
  /** True while another filter loads and the previous products are still shown. */
  stale?: boolean;
};

export function ProductGrid({ products, renderAction, stale = false }: ProductGridProps) {
  const t = useTranslations('catalog');
  const locale = useLocale();
  const agesLabel = useAgesLabel();

  return (
    <ul aria-busy={stale} className={cn(gridClass, 'transition-opacity', stale && 'opacity-60')}>
      {products.map((product) => (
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
            badge={product.isOrganic ? t('organic') : null}
            available={product.available}
            action={renderAction(product)}
          />
        </li>
      ))}
    </ul>
  );
}

export function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className={gridClass}>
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
