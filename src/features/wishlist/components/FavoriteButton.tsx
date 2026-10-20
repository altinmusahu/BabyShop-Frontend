import { useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';
import { HeartIcon } from '@/shared/ui';
import { useWishlist } from '../hooks/useWishlist';

type FavoriteButtonProps = {
  productId: string;
  productName: string;
  /** Round white button on a product tile, or the larger outlined one on the product page. */
  variant?: 'tile' | 'outline';
  className?: string;
};

/** The wishlist heart: outline when not saved, filled Cœur once it is. */
export function FavoriteButton({
  productId,
  productName,
  variant = 'tile',
  className,
}: FavoriteButtonProps) {
  const t = useTranslations('wishlist');
  const { isFavorite, toggle } = useWishlist();
  const saved = isFavorite(productId);

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={t('toggle', { name: productName })}
      onClick={() => {
        toggle(productId, productName);
      }}
      className={cn(
        'grid shrink-0 cursor-pointer place-items-center rounded-full bg-white transition-transform duration-200 ease-bounce hover:scale-110',
        variant === 'tile' ? 'size-11' : 'size-14 ring-2 ring-encre ring-inset',
        saved ? 'text-coeur' : 'text-encre',
        className,
      )}
    >
      <HeartIcon filled={saved} className={variant === 'tile' ? 'size-5' : 'size-6'} />
    </button>
  );
}

/** "Mettre en favori" as a text link (cart lines). */
export function FavoriteLink({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const t = useTranslations('wishlist');
  const { isFavorite, toggle } = useWishlist();
  const saved = isFavorite(productId);

  return (
    <button
      type="button"
      aria-pressed={saved}
      onClick={() => {
        toggle(productId, productName);
      }}
      className="link"
    >
      {saved ? t('inFavorites') : t('addToFavorites')}
      <span className="sr-only"> {productName}</span>
    </button>
  );
}
