import { useTranslations } from 'use-intl';
import { ErrorNotice, Heart, Skeleton } from '@/shared/ui';
import { useCart, useFreeShippingThreshold } from '../hooks/useCart';
import { CartLineItem } from './CartLineItem';
import { FreeShippingProgress } from './FreeShippingProgress';

/** Body of the cart sheet: free-delivery progress and the lines, or the empty state. */
export function CartPanel() {
  const { cart, cartId, query } = useCart();
  const threshold = useFreeShippingThreshold();

  if (cartId && query.isError) {
    return (
      <ErrorNotice
        error={query.error}
        onRetry={() => {
          void query.refetch();
        }}
      />
    );
  }
  if (cartId && query.isPending) {
    return (
      <div className="flex flex-col gap-3">
        <Skeleton className="h-16" />
        <Skeleton className="h-24" />
      </div>
    );
  }
  if (!cart || !cartId || cart.items.length === 0) return <EmptyCart />;

  return (
    <div className="flex flex-col gap-4">
      {threshold !== null && (
        <FreeShippingProgress subtotal={cart.subtotal} threshold={threshold} />
      )}
      <ul className="flex flex-col gap-3">
        {cart.items.map((line) => (
          <CartLineItem key={line.id} cartId={cartId} line={line} />
        ))}
      </ul>
    </div>
  );
}

function EmptyCart() {
  const t = useTranslations('cart');

  return (
    <div className="flex flex-col items-center gap-3 px-2 py-10 text-center">
      <Heart className="mb-2 text-[5rem] text-peche" />
      <p className="font-display text-heading font-semibold">{t('emptyTitle')}</p>
      <p>{t('emptyBody')}</p>
    </div>
  );
}
