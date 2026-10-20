import { useQuery } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { useSession } from '@/features/auth';
import { userMessage } from '@/shared/api/errors';
import { paths } from '@/shared/i18n/paths';
import { useToast } from '@/shared/ui';
import { useToggleFavorite, wishlistQueries } from '../api/wishlist';

/**
 * The customer's favourites. Guests who tap a heart are sent to sign in, then come back here.
 */
export function useWishlist() {
  const t = useTranslations('wishlist');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const locale = useLocale();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const session = useSession();
  const userId = session?.userId ?? '';
  const items = useQuery({ ...wishlistQueries.items(userId), enabled: session !== null });
  const toggleFavorite = useToggleFavorite(userId);
  const ids = new Set(items.data?.map((item) => item.productId));

  const toggle = (productId: string, productName: string) => {
    if (!session) {
      toast(t('signInFirst'));
      void navigate(paths.login(locale, `${pathname}${search}`));
      return;
    }
    const favorite = !ids.has(productId);
    toggleFavorite.mutate(
      { productId, favorite },
      {
        onSuccess: () => {
          toast(favorite ? t('added', { name: productName }) : t('removed', { name: productName }));
        },
        onError: (error) => {
          toast(userMessage(error, tErrors));
        },
      },
    );
  };

  return { items, isFavorite: (productId: string) => ids.has(productId), toggle, count: ids.size };
}
