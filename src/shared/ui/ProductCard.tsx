import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { cn } from '@/shared/lib/cn';
import { Badge } from './Badge';
import { Heart } from './motifs/Heart';
import { Price } from './Price';
import { StockNote } from './StockNote';
import { Sticker } from './Sticker';

type ProductCardProps = {
  productId: string;
  href: string;
  name: string;
  image: { src: string; alt: string } | null;
  /** Ages in the eyebrow, e.g. `0–3 · 3–6 mois`. */
  ages: string;
  amount: number;
  compareAtAmount?: number | null | undefined;
  /** Highlight such as "Coton bio", shown top-left on Cœur. */
  badge?: string | null;
  available?: number;
  /** The round `+` (cart feature): adds the default variant or opens the size picker. */
  action?: ReactNode;
  className?: string;
};

/**
 * Product tile: tint-pêche panel with the sticker image, ages eyebrow in Deep, name in Fredoka,
 * price, and the add action bottom-right. The whole card is one link; the action sits above it.
 */
export function ProductCard({
  productId,
  href,
  name,
  image,
  ages,
  amount,
  compareAtAmount,
  badge,
  available,
  action,
  className,
}: ProductCardProps) {
  return (
    <article className={cn('group relative flex min-w-0 flex-col gap-3', className)}>
      <div className="relative aspect-[1/1.04] overflow-hidden rounded-card bg-tint-peche">
        {badge && (
          <Badge className="absolute top-3 left-3 z-10" tone="coeur">
            {badge}
          </Badge>
        )}
        {image ? (
          <Sticker
            src={image.src}
            alt={image.alt}
            tiltSeed={productId}
            className="absolute inset-0 m-auto size-[68%] transition-transform duration-500 ease-bounce group-hover:scale-105"
          />
        ) : (
          <Heart className="absolute inset-0 m-auto text-[3rem] text-peche" />
        )}
      </div>

      <div className="grid grid-cols-[1fr_auto] items-end gap-x-3 gap-y-1 px-1">
        <div className="flex min-w-0 flex-col gap-1">
          <p className="eyebrow text-deep">{ages}</p>
          <h3 className="text-heading font-medium [overflow-wrap:anywhere] hyphens-auto">
            <Link
              to={href}
              className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-2 focus-visible:after:outline-deep"
            >
              {name}
            </Link>
          </h3>
          <Price amount={amount} compareAtAmount={compareAtAmount} className="text-body" />
          {available !== undefined && <StockNote available={available} />}
        </div>
        {action && <div className="relative z-10">{action}</div>}
      </div>
    </article>
  );
}
