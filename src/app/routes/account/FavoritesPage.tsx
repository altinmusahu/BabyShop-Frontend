import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { useAddManyToCart } from '@/features/cart';
import { catalogQueries, ProductGrid, type ProductSummary } from '@/features/catalog';
import { useWishlist } from '@/features/wishlist';
import { userMessage } from '@/shared/api/errors';
import { paths } from '@/shared/i18n/paths';
import { Button, buttonVariants, Callout, EmptyState, Skeleton, useToast } from '@/shared/ui';
import { PageMeta } from '../PageMeta';
import { PageHeading } from '../shared/PageHeading';
import { productSlots } from '../shared/productSlots';

/** "Mes favoris": saved products, back-in-stock news, share the list, add everything at once. */
export function FavoritesPage() {
  const t = useTranslations('wishlist');
  const tErrors = useTranslations('errors');
  const locale = useLocale();
  const toast = useToast();
  const { items } = useWishlist();
  const saved = items.data ?? [];
  const products = useQuery(
    catalogQueries.byIds(
      saved.map((item) => item.productId),
      locale,
    ),
  );
  const addMany = useAddManyToCart();
  const back = saved.filter((item) => item.backInStock).map((item) => item.productId);
  const list = products.data ?? [];
  const backNames = list
    .filter((product) => back.includes(product.productId))
    .map((product) => product.name);

  const badgeFor = (product: ProductSummary) => {
    if (back.includes(product.productId)) return { label: t('badgeBack'), tone: 'offer' as const };
    if (product.available <= 0) return { label: t('badgeSoldOut'), tone: 'info' as const };
    return undefined;
  };

  const share = () => {
    const text = list
      .map(
        (product) =>
          `${product.name ?? ''} ${window.location.origin}${paths.product(locale, product.slug)}`,
      )
      .join('\n');
    if (typeof navigator.share === 'function')
      void navigator.share({ title: t('shareTitle'), text }).catch(() => undefined);
    else
      void navigator.clipboard.writeText(text).then(() => {
        toast(t('shareCopied'));
      });
  };

  const addAll = () => {
    const ready = list.filter((product) => product.variantCount === 1 && product.available > 0);
    addMany.mutate(
      ready.map((product) => ({ variantId: product.defaultVariantId })),
      {
        onSuccess: (count) => {
          toast(
            ready.length < list.length
              ? `${t('addedAll', { count })} ${t('needSize')}`
              : t('addedAll', { count }),
          );
        },
        onError: (error) => {
          toast(userMessage(error, tErrors));
        },
      },
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <PageMeta title={t('metaTitle')} />
      <PageHeading title={t('title')} lead={t('lead', { count: saved.length })} />
      {list.length > 0 && (
        <div className="flex flex-wrap gap-3">
          <Button variant="ghost" onClick={share}>
            {t('share')}
          </Button>
          <Button onClick={addAll} loading={addMany.isPending}>
            {t('addAll')}
          </Button>
        </div>
      )}
      {backNames.length > 0 && (
        <Callout tint="menthe" role="status" className="text-sapin">
          {t('backInStock', { name: backNames.join(', ') })}
        </Callout>
      )}
      {items.isPending || products.isPending ? (
        <Skeleton className="h-96" />
      ) : list.length === 0 ? (
        <EmptyState
          title={t('emptyTitle')}
          body={t('emptyBody')}
          tint="coeur"
          action={
            <Link to={paths.home(locale)} className={buttonVariants()}>
              {t('emptyCta')}
            </Link>
          }
        />
      ) : (
        <ProductGrid products={list} columnCount={3} badgeFor={badgeFor} {...productSlots} />
      )}
    </div>
  );
}
