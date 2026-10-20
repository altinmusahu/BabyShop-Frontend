import { cn } from '@/shared/lib/cn';
import { productTint, tintClass } from '@/shared/lib/tint';
import { Heart } from './motifs/Heart';

type ItemThumbProps = {
  src: string | null;
  /** Keeps the same pastel for the same product everywhere. */
  seed: string;
  /** Quantity bubble (2, 1…), left out for a single item. */
  count?: number | undefined;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
};

const sizeClass = { sm: 'size-14', md: 'size-18', lg: 'size-24' };

/** A small product picture on its tint, with the quantity in an Encre bubble. Decorative. */
export function ItemThumb({ src, seed, count, size = 'md', className }: ItemThumbProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative grid shrink-0 place-items-center rounded-age',
        sizeClass[size],
        tintClass[productTint(seed)],
        className,
      )}
    >
      {src ? (
        <img src={src} alt="" className="size-3/4 object-contain sticker" />
      ) : (
        <Heart className="text-[1.5rem]" />
      )}
      {count !== undefined && (
        <span className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full border-2 border-white bg-encre text-small font-extrabold text-white">
          {count}
        </span>
      )}
    </span>
  );
}
