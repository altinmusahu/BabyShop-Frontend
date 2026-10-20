import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';
import { productTint, tintClass, tints } from '@/shared/lib/tint';
import { Badge, Sticker } from '@/shared/ui';
import type { ProductDetails } from '@/features/catalog/api/schemas';

type ProductGalleryProps = {
  product: ProductDetails;
  /** The chosen colour: the gallery opens on its photo. */
  swatch: string | null;
};

/** Large sticker on its tint, thumbnails beside it (under it on phones). */
export function ProductGallery({ product, swatch }: ProductGalleryProps) {
  const t = useTranslations('product');
  const images = product.images;
  const forColor = Math.max(
    0,
    images.findIndex((image) => image.swatch === swatch),
  );
  // Remembers a thumbnail the customer picked; a new colour starts again from its photo.
  const [picked, setPicked] = useState<{ swatch: string | null; index: number } | null>(null);
  const index = picked?.swatch === swatch ? picked.index : forColor;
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
                  setPicked({ swatch, index: position });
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
        {product.certification && (
          <Badge tone="neutral" className="absolute top-4 left-4">
            {product.certification}
          </Badge>
        )}
        {current && (
          <Sticker
            src={current.fileUrl}
            alt={current.alt}
            tiltSeed={product.productId}
            loading="eager"
            fetchPriority="high"
            className="size-[62%]"
          />
        )}
        {product.placeholderPhoto && (
          <p className="absolute right-4 bottom-4 text-small font-extrabold">{t('photoSoon')}</p>
        )}
      </div>
    </div>
  );
}
