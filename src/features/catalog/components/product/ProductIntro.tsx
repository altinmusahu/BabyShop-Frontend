import { Price } from '@/shared/ui';
import type { ProductDetails, Variant } from '@/features/catalog/api/schemas';

type ProductIntroProps = {
  product: ProductDetails;
  variant: Variant | undefined;
};

/** Brand, name, price and what makes the product special. */
export function ProductIntro({ product, variant }: ProductIntroProps) {
  const price = variant?.price ?? product.variants[0]?.price ?? 0;
  const compareAt = variant?.compareAtPrice ?? product.variants[0]?.compareAtPrice;

  return (
    <div className="flex flex-col gap-3">
      {product.brandName && <p className="eyebrow text-deep">{product.brandName}</p>}
      <h1 className="text-title">{product.name}</h1>
      <Price
        amount={price}
        compareAtAmount={compareAt}
        className="mt-2 font-display text-title font-semibold"
      />
      {product.description && <p className="text-encre/85">{product.description}</p>}
    </div>
  );
}
