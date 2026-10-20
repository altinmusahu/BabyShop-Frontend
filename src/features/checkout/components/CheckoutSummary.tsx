import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { QuoteRows, useCart, useCartQuote } from '@/features/cart';
import { paths } from '@/shared/i18n/paths';
import { Card, CardTitle, ItemThumb, Price, Skeleton } from '@/shared/ui';
import { useCheckoutDraft } from '../hooks/useCheckoutDraft';

/** "Votre commande": the lines, then totals for the delivery chosen so far. */
export function CheckoutSummary() {
  const t = useTranslations('checkout');
  const locale = useLocale();
  const { cart } = useCart();
  const draft = useCheckoutDraft();
  const quote = useCartQuote(draft.shipping?.methodId ?? draft.selectedMethodId);

  return (
    <Card className="flex flex-col gap-5">
      <div className="flex items-baseline justify-between gap-4">
        <CardTitle>{t('summaryTitle')}</CardTitle>
        <Link to={paths.cart(locale)} className="link text-ui">
          {t('edit')}
        </Link>
      </div>
      {cart ? (
        <ul className="flex flex-col gap-4">
          {cart.items.map((line) => (
            <li key={line.id} className="flex items-center gap-4">
              <ItemThumb src={line.imageUrl} seed={line.productId} count={line.quantity} />
              <div className="min-w-0 flex-1">
                <p className="leading-tight font-bold">{line.productName}</p>
                <p className="text-small font-bold text-encre/65">
                  {[line.size, line.color].filter(Boolean).join(' · ')}
                </p>
              </div>
              <Price amount={line.lineTotal} className="font-bold" />
            </li>
          ))}
        </ul>
      ) : (
        <Skeleton className="h-24" />
      )}
      <div className="border-t-2 border-dashed border-line pt-4">
        {quote.data ? (
          <QuoteRows quote={quote.data} withMethod={draft.shipping !== null} />
        ) : (
          <Skeleton className="h-32" />
        )}
      </div>
    </Card>
  );
}
