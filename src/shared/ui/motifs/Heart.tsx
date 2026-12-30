import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';

/**
 * Le cœur: the heart on the logo's bag, painted in `currentColor` (Cœur by default) through a
 * mask, so the same shape serves bullets, badges, the wishlist and the add-to-cart animation.
 * Decorative: it is hidden from assistive technology.
 */
export function Heart({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-block size-[1em] shrink-0 bg-current align-[-0.12em] text-coeur',
        '[mask:url(/brand/heart.svg)_center/contain_no-repeat]',
        className,
      )}
      {...props}
    />
  );
}
