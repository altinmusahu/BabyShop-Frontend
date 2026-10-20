import type { ReactNode } from 'react';
import { useTranslations } from 'use-intl';
import { Card, CardTitle, Skeleton } from '@/shared/ui';
import type { Quote } from '../api/schemas';
import { CouponForm } from './CouponForm';
import { QuoteRows } from './QuoteRows';

const paymentMethods = ['VISA', 'Mastercard', 'PostFinance', 'Facture'];

type CartSummaryProps = {
  cartId: string;
  couponCode: string | null | undefined;
  quote: Quote | undefined;
  /** "Passer commande" and "Payer avec TWINT" (links into checkout), supplied by the page. */
  actions: ReactNode;
};

/** "Récapitulatif": totals from the API, the promotion code, and the ways to pay. */
export function CartSummary({ cartId, couponCode, quote, actions }: CartSummaryProps) {
  const t = useTranslations('cart');

  return (
    <Card className="flex flex-col gap-5 lg:sticky lg:top-28">
      <CardTitle>{t('summaryTitle')}</CardTitle>
      {quote ? (
        <QuoteRows quote={quote} shippingLabel={t('shippingSwiss')} />
      ) : (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-5" />
          <Skeleton className="h-5" />
          <Skeleton className="h-8" />
        </div>
      )}
      <CouponForm cartId={cartId} appliedCode={couponCode} />
      <div className="flex flex-col gap-3">{actions}</div>
      <ul aria-label={t('paymentMethods')} className="flex flex-wrap justify-center gap-2">
        {paymentMethods.map((method) => (
          <li
            key={method}
            className="rounded-full border-2 border-line px-2.5 py-0.5 text-small font-extrabold"
          >
            {method}
          </li>
        ))}
      </ul>
      <p className="text-center text-small text-encre/70">{t('reassurance')}</p>
    </Card>
  );
}
