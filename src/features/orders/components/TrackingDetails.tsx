import type { ReactNode } from 'react';
import { useLocale, useTranslations } from 'use-intl';
import { formatDayMonth, formatTime } from '@/shared/lib/dates';
import { buttonVariants, Card, CardTitle } from '@/shared/ui';
import type { Tracking } from '../api/schemas';

/** "Historique du colis": the carrier's events, newest first, and a link to post.ch. */
export function TrackingHistory({ tracking }: { tracking: Tracking }) {
  const t = useTranslations('tracking');
  const locale = useLocale();

  return (
    <Card>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <CardTitle>{t('historyTitle')}</CardTitle>
        {tracking.trackingNumber && (
          <p className="text-ui font-extrabold tabular-nums">N° {tracking.trackingNumber}</p>
        )}
      </div>
      <ol className="mt-4 flex flex-col">
        {tracking.events.map((event) => (
          <li
            key={event.at}
            className="grid gap-1 border-b-2 border-dashed border-line py-4 last:border-b-0 sm:grid-cols-[9rem_1fr] sm:gap-6"
          >
            <time dateTime={event.at} className="font-bold text-encre/65 tabular-nums">
              {formatDayMonth(event.at, locale)} · {formatTime(event.at, locale)}
            </time>
            <span className="font-bold">{event.description}</span>
          </li>
        ))}
      </ol>
      {tracking.trackingUrl && (
        <a
          href={tracking.trackingUrl}
          target="_blank"
          rel="noopener"
          className={buttonVariants({ variant: 'ghost', className: 'mt-5 ring-line' })}
        >
          {t('viewOnPost')}
        </a>
      )}
    </Card>
  );
}

/** "Vous ne serez pas là ?": change the day or place directly with La Poste. */
export function RedirectParcel({ trackingUrl }: { trackingUrl: string | null }) {
  const t = useTranslations('tracking');

  return (
    <Card tone="ciel">
      <CardTitle>{t('awayTitle')}</CardTitle>
      <p className="mt-3 text-encre/80">{t('awayBody')}</p>
      {trackingUrl && (
        <a
          href={trackingUrl}
          target="_blank"
          rel="noopener"
          className={buttonVariants({ className: 'mt-5' })}
        >
          {t('changeDelivery')}
        </a>
      )}
    </Card>
  );
}

/** "Dans le colis": what is inside, and (for guests) the way to an account. */
export function ParcelContents({ tracking, footer }: { tracking: Tracking; footer?: ReactNode }) {
  const t = useTranslations('tracking');

  return (
    <Card>
      <CardTitle>{t('contentsTitle')}</CardTitle>
      <ul className="mt-4 flex flex-col gap-1.5 text-body font-bold">
        {tracking.items.map((item) => (
          <li key={`${item.productName}-${item.variantName ?? ''}`}>
            {item.quantity} × {item.productName}
            {item.variantName && `, ${item.variantName}`}
          </li>
        ))}
      </ul>
      {footer && <div className="mt-5">{footer}</div>}
    </Card>
  );
}
