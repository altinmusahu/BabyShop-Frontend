import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';
import { productTint, tintClass, tints } from '@/shared/lib/tint';
import { Sticker } from '@/shared/ui';
import type { ProductDetails } from '@/features/catalog/api/schemas';

type ProductGalleryProps = {
  product: ProductDetails;
  /** The chosen variant: the gallery opens on its photo. */
  variantId: string | null;
};

/** Large sticker on its tint, thumbnails beside it (under it on phones). */
export function ProductGallery({ product, variantId }: ProductGalleryProps) {
  const t = useTranslations('product');
  const images = product.images.toSorted((a, b) => Number(b.isPrimary) - Number(a.isPrimary));
  const forVariant = Math.max(
    0,
    images.findIndex((image) => image.productVariantId === variantId),
  );
  // Remembers a thumbnail the customer picked; a new variant starts again from its photo.
  const [picked, setPicked] = useState<{ variantId: string | null; index: number } | null>(null);
  const index = picked?.variantId === variantId ? picked.index : forVariant;
  const current = images[index] ?? images[0];
  const baseTint = productTint(product.productId);
  const tintAt = (position: number) =>
    tints[(tints.indexOf(baseTint) + position) % tints.length] ?? baseTint;

  return (
    <div className="flex flex-col-reverse gap-3 lg:flex-row lg:gap-4">
      {images.length > 1 && (
        <ul aria-label={t('photos')} className="flex gap-3 overflow-x-auto lg:flex-col">
          {images.map((image, position) => (
            <li key={image.id}>
              <button
                type="button"
                aria-pressed={position === index}
                aria-label={t('showPhoto', { number: position + 1 })}
                onClick={() => {
                  setPicked({ variantId, index: position });
                }}
                className={cn(
                  'grid size-18 cursor-pointer place-items-center rounded-age sm:size-20',
                  tintClass[tintAt(position)],
                  position === index && 'ring-3 ring-encre',
                )}
              >
                <img src={image.fileUrl} alt="" className="size-3/4 object-contain sticker" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div
        className={cn(
          'relative grid aspect-square flex-1 place-items-center overflow-hidden rounded-card',
          tintClass[tintAt(index)],
        )}
      >
        {current && (
          <Sticker
            src={current.fileUrl}
            alt={product.name ?? ''}
            tiltSeed={product.productId}
            loading="eager"
            fetchPriority="high"
            className="size-[62%]"
          />
        )}
      </div>
    </div>
  );
}
