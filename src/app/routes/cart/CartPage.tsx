import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import {
  CartRow,
  CartSummary,
  FreeShippingProgress,
  GiftWrapOption,
  useCart,
  useCartCount,
  useCartQuote,
  useFreeShippingThreshold,
} from '@/features/cart';
import { catalogQueries, ProductGrid } from '@/features/catalog';
import { FavoriteLink } from '@/features/wishlist';
import { paths } from '@/shared/i18n/paths';
import { formatChf } from '@/shared/lib/money';
import {
  ArrowIcon,
  buttonVariants,
  Container,
  EmptyState,
  ErrorNotice,
  Skeleton,
} from '@/shared/ui';
import { PageMeta } from '../PageMeta';
import { productSlots } from '../shared/productSlots';

/** `/fr/panier`: lines, gift wrap, summary from the API, and what goes well with it. */
export function CartPage() {
  const t = useTranslations('cart');
  const locale = useLocale();
  const { cart, cartId, query } = useCart();
  const count = useCartCount();
  const quote = useCartQuote();
  const threshold = useFreeShippingThreshold();
  const recommended = useQuery({
    ...catalogQueries.recommendedForCart(cartId ?? '', locale),
    enabled: count > 0,
  });
  const empty = !cart || cart.items.length === 0;

  const actions = (
    <>
      <Link to={paths.checkoutContact(locale)} className={buttonVariants({ size: 'lg' })}>
        {t('placeOrder')}
      </Link>
      <Link
        to={`${paths.checkoutContact(locale)}?paiement=Twint`}
        className={buttonVariants({
          size: 'lg',
          className: 'bg-encre [--edge:var(--color-encre)]',
        })}
      >
        {t('payWithTwint')}
      </Link>
    </>
  );

  return (
    <Container className="flex flex-col gap-10 py-8 pb-40 sm:py-12 lg:pb-12">
      <PageMeta title={t('metaTitle')} />
      <h1 className="flex flex-wrap items-baseline gap-x-4 text-title">
        {t('pageTitle')}
        {count > 0 && (
          <span className="font-display text-heading text-encre/65">
            {t('itemCount', { count })}
          </span>
        )}
      </h1>

      {cartId && query.isError ? (
        <ErrorNotice error={query.error} onRetry={() => void query.refetch()} />
      ) : cartId && query.isPending ? (
        <Skeleton className="h-80" />
      ) : empty || !cartId ? (
        <EmptyState
          title={t('emptyTitle')}
          body={t('emptyBody')}
          action={
            <Link to={paths.home(locale)} className={buttonVariants()}>
              {t('emptyCta')}
            </Link>
          }
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_24rem] lg:gap-10">
          <div className="flex flex-col gap-5">
            {threshold !== null && (
              <FreeShippingProgress subtotal={cart.subtotal} threshold={threshold} />
            )}
            <ul aria-label={t('linesLabel')}>
              {cart.items.map((line) => (
                <CartRow
                  key={line.id}
                  cartId={cartId}
                  line={line}
                  favorite={
                    <FavoriteLink productId={line.productId} productName={line.productName ?? ''} />
                  }
                />
              ))}
            </ul>
            {quote.data && <GiftWrapOption cartId={cartId} quote={quote.data} />}
            <Link
              to={paths.home(locale)}
              className="inline-flex link items-center gap-1.5 self-start"
            >
              <ArrowIcon direction="left" />
              {t('continueShopping')}
            </Link>
          </div>
          <CartSummary
            cartId={cartId}
            couponCode={cart.couponCode}
            quote={quote.data}
            actions={<div className="hidden flex-col gap-3 lg:flex">{actions}</div>}
          />
          <div className="fixed inset-x-0 bottom-0 z-30 flex flex-col gap-2 border-t-2 border-line bg-papier p-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden">
            <Link to={paths.checkoutContact(locale)} className={buttonVariants({ size: 'lg' })}>
              {quote.data
                ? t('orderWithTotal', { amount: formatChf(quote.data.total) })
                : t('placeOrder')}
            </Link>
          </div>
        </div>
      )}

      {recommended.data && recommended.data.length > 0 && (
        <section aria-labelledby="recommended-title" className="flex flex-col gap-6">
          <h2 id="recommended-title" className="text-title">
            {t('recommendedTitle')}
          </h2>
          <ProductGrid products={recommended.data} {...productSlots} />
        </section>
      )}
    </Container>
  );
}
