import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';
import { stickerTilt } from '@/shared/lib/tilt';

type StickerProps = Omit<ComponentProps<'img'>, 'alt' | 'src'> & {
  src: string;
  /** French alt text from the API. */
  alt: string;
  /** Product id: keeps the same tilt for the same product everywhere. */
  tiltSeed: string;
};

/** L'autocollant: a transparent product image with a white die-cut edge and a slight tilt. */
export function Sticker({
  tiltSeed,
  alt,
  className,
  style,
  loading = 'lazy',
  ...props
}: StickerProps) {
  return (
    <img
      alt={alt}
      loading={loading}
      decoding="async"
      className={cn('object-contain sticker', className)}
      style={{ rotate: `${String(stickerTilt(tiltSeed))}deg`, ...style }}
      {...props}
    />
  );
}
