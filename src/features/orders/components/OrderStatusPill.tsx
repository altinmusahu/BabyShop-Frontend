import { useLocale, useTranslations } from 'use-intl';
import { formatDate } from '@/shared/lib/dates';
import { StatusPill } from '@/shared/ui';
import { daysUntil, stateTone, type OrderState } from '../lib/orderStatus';

/** "● En route · livrée demain", "✓ Livrée le 04.10.2026", "↺ Retour remboursé le 22.09.2026". */
export function OrderStatusPill({ state, className }: { state: OrderState; className?: string }) {
  const t = useTranslations('orders');
  const locale = useLocale();
  const date = (iso: string | null) => (iso ? formatDate(iso, locale) : '');

  const label = (() => {
    switch (state.kind) {
      case 'preparing':
        return t('statusPreparing');
      case 'onItsWay': {
        if (!state.expected) return t('statusOnItsWay');
        const days = daysUntil(state.expected);
        if (days <= 0) return t('statusArrivesToday');
        if (days === 1) return t('statusArrivesTomorrow');
        return t('statusArrivesOn', { date: date(state.expected) });
      }
      case 'delivered':
        return t('statusDelivered', { date: date(state.at) });
      case 'refunded':
        return t('statusRefunded', { date: date(state.at) });
      case 'cancelled':
        return t('statusCancelled');
    }
  })();

  const mark = { preparing: '●', onItsWay: '●', delivered: '✓', refunded: '↺', cancelled: '' }[
    state.kind
  ];

  return (
    <StatusPill tone={stateTone[state.kind]} className={className}>
      {mark && <span aria-hidden="true">{mark}</span>}
      {label}
    </StatusPill>
  );
}
