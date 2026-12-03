import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { cn } from '@/shared/lib/cn';
import { stickerTilt } from '@/shared/lib/tilt';
import { tintClass, type Tint } from '@/shared/lib/tint';
import { Badge } from './Badge';
import { Heart } from './motifs/Heart';
import { Price } from './Price';
import { StockNote } from './StockNote';

type ProductCardProps = {
  productId: string;
  href: string;
  name: string;
  image: { src: string; alt: string } | null;
  /** Ages in the eyebrow, e.g. `0–3 · 3–6 mois`. */
  ages?: string;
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
  /** `sm` for dense grids and carousels (5 columns, strips). */
  size?: 'md' | 'sm';
  className?: string;
};

/**
 * Product tile: pastel panel with the image on a tilted white tile, ages eyebrow in Deep, name in
 * Fredoka, price, and the add action bottom-right. The whole card is one link; the action sits
 * above it. The white tile suits any upload: packshots on white, cut-outs and full photos alike.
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
  size = 'md',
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
          <div
            className="absolute inset-0 m-auto size-[72%] rounded-age bg-white p-[8%] shadow-[0_6px_16px_-8px_rgb(0_0_0/0.25)] transition-transform duration-500 ease-bounce group-hover:scale-105"
            style={{ rotate: `${String(stickerTilt(productId))}deg` }}
          >
            <img
              src={image.src}
              alt={image.alt}
              loading="lazy"
              decoding="async"
              className="size-full object-contain"
            />
          </div>
        ) : (
          <Heart className="absolute inset-0 m-auto text-[3rem] text-peche" />
        )}
      </div>

      <div className="grid grid-cols-[1fr_auto] items-end gap-x-3 gap-y-1 px-1">
        <div className="flex min-w-0 flex-col gap-1">
          {ages && <p className="eyebrow text-deep">{ages}</p>}
          <h3
            className={cn(
              'font-medium [overflow-wrap:anywhere] hyphens-auto',
              size === 'md' ? 'text-heading' : 'font-display text-body leading-tight',
            )}
          >
            <Link
              to={href}
              className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-2 focus-visible:after:outline-deep"
            >
              {name}
            </Link>
          </h3>
          <Price
            amount={amount}
            compareAtAmount={compareAtAmount}
            className={size === 'md' ? 'text-body' : 'text-ui'}
          />
          {available !== undefined && <StockNote available={available} />}
        </div>
        {action && <div className="relative z-10">{action}</div>}
      </div>
    </article>
  );
}
