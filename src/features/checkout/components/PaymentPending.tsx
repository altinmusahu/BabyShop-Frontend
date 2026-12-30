import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import type { Order } from '@/features/orders';
import { userMessage } from '@/shared/api/errors';
import { paths } from '@/shared/i18n/paths';
import { formatChf } from '@/shared/lib/money';
import { formatOrderNumber } from '@/shared/lib/orders';
import { Button, buttonVariants, Callout, EmptyState } from '@/shared/ui';
import { useRetryPayment } from '../api/placeOrder';

type PaymentPendingProps = { order: Order; outcome: 'checking' | 'unpaid' };

/** The order is placed but not paid: either the provider is still confirming, or it can be paid again. */
export function PaymentPending({ order, outcome }: PaymentPendingProps) {
  const t = useTranslations('confirmation');
  const tErrors = useTranslations('errors');
  const locale = useLocale();
  const retry = useRetryPayment(order.id);
  const help = (
    <Link
      to={paths.contact(locale, String(order.orderNumber))}
      className={buttonVariants({ size: 'lg', variant: 'ghost' })}
    >
      {t('paymentHelp')}
    </Link>
  );

  if (outcome === 'checking') {
    return (
      <div role="status">
        <EmptyState title={t('checkingTitle')} body={t('checkingBody')} action={help} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <EmptyState
        tint="peche"
        title={t('unpaidTitle')}
        body={t.rich('unpaidBody', {
          number: formatOrderNumber(order.orderNumber),
          strong: (chunks) => <strong>{chunks}</strong>,
        })}
        action={
          <>
            <Button
              size="lg"
              loading={retry.isPending}
              onClick={() => {
                retry.mutate();
              }}
            >
              {t('retryPayment', { amount: formatChf(order.grandTotal) })}
            </Button>
            {help}
          </>
        }
      />
      {retry.isError && (
        <Callout tint="peche" withHeart={false} role="alert">
          {userMessage(retry.error, tErrors)}
        </Callout>
      )}
    </div>
  );
}
