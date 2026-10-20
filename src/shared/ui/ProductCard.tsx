import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { cn } from '@/shared/lib/cn';
import { tintClass, type Tint } from '@/shared/lib/tint';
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
  /** Highlight such as "Coton bio" or "Nouveau", shown top-left. */
  badge?: string | null;
  /** Cœur for news and offers, white for quieter facts ("Lot", "Lavable 40°"). */
  badgeTone?: 'coeur' | 'neutral';
  /** Pastel panel behind the sticker (stable per product, see `productTint`). */
  tint?: Tint;
  /** The wishlist heart, top-right (wishlist feature). */
  favorite?: ReactNode;
  available?: number;
  /** The round `+` (cart feature): adds the default variant or opens the size picker. */
  action?: ReactNode;
  className?: string;
};

/**
 * Product tile: pastel panel with the sticker image, ages eyebrow in Deep, name in Fredoka,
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
  badgeTone = 'coeur',
  tint = 'peche',
  favorite,
  available,
  action,
  className,
}: ProductCardProps) {
  return (
    <article className={cn('group relative flex min-w-0 flex-col gap-3', className)}>
      <div className={cn('relative aspect-[1/1.04] overflow-hidden rounded-card', tintClass[tint])}>
        {badge && (
          <Badge className="absolute top-3 left-3 z-10" tone={badgeTone}>
            {badge}
          </Badge>
        )}
        {favorite && <div className="absolute top-2 right-2 z-20">{favorite}</div>}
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
