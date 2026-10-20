import { useTranslations } from 'use-intl';
import { Price } from '@/shared/ui';
import type { ProductDetails, Variant } from '@/features/catalog/api/schemas';

type ProductIntroProps = {
  product: ProductDetails;
  variant: Variant | undefined;
};

/** Eyebrow, name, reviews line, price and what makes the product special. */
export function ProductIntro({ product, variant }: ProductIntroProps) {
  const t = useTranslations('product');
  const price = variant?.price ?? product.variants[0]?.price ?? 0;
  const compareAt = variant?.compareAtPrice ?? product.variants[0]?.compareAtPrice;

  return (
    <div className="flex flex-col gap-3">
      <p className="eyebrow text-deep">
        {[product.categoryName, product.subcategoryName].filter(Boolean).join(' · ')}
      </p>
      <h1 className="text-title">{product.name}</h1>
      <p className="text-small font-bold">
        {product.reviewCount === 0
          ? t.rich('noReviews', {
              link: (chunks) => (
                <a href="#avis" className="link">
                  {chunks}
                </a>
              ),
            })
          : t('reviewCount', { count: product.reviewCount })}
      </p>
      <Price
        amount={price}
        compareAtAmount={compareAt}
        className="mt-2 font-display text-title font-semibold"
      />
      {product.description && <p className="text-encre/85">{product.description}</p>}
    </div>
  );
}
