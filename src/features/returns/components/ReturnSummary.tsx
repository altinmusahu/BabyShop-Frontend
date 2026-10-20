import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'use-intl';
import { formatChf } from '@/shared/lib/money';
import { Button, Card, CardTitle, Skeleton } from '@/shared/ui';
import { returnQueries, type ReturnMethod } from '../api/returns';

type ReturnSummaryProps = {
  orderId: string;
  selection: { orderItemId: string; quantity: number }[];
  returnMethod: ReturnMethod;
  submitting: boolean;
};

/** "Récapitulatif": what comes back, from the API, and the button to confirm. */
export function ReturnSummary({
  orderId,
  selection,
  returnMethod,
  submitting,
}: ReturnSummaryProps) {
  const t = useTranslations('returns');
  const quote = useQuery({
    ...returnQueries.quote(orderId, selection, returnMethod),
    enabled: selection.length > 0,
  });

  return (
    <Card className="flex flex-col gap-4">
      <CardTitle>{t('summaryTitle')}</CardTitle>
      {selection.length === 0 ? (
        <p className="text-encre/75">{t('summaryEmpty')}</p>
      ) : quote.data ? (
        <dl className="flex flex-col gap-3">
          <div className="flex justify-between gap-4 font-bold">
            <dt>{t('itemsReturned', { count: quote.data.itemCount })}</dt>
            <dd className="tabular-nums">{formatChf(quote.data.itemsTotal)}</dd>
          </div>
          <div className="flex justify-between gap-4 font-bold">
            <dt>{t('fee')}</dt>
            <dd className={quote.data.fee === 0 ? 'text-sapin' : 'tabular-nums'}>
              {quote.data.fee === 0 ? t('free') : formatChf(quote.data.fee)}
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-t-2 border-dashed border-line pt-4 font-display text-heading font-semibold">
            <dt>{t('refund')}</dt>
            <dd className="tabular-nums">{formatChf(quote.data.refund)}</dd>
          </div>
        </dl>
      ) : (
        <Skeleton className="h-28" />
      )}
      <Button type="submit" size="lg" loading={submitting}>
        {t('submit')}
      </Button>
    </Card>
  );
}
