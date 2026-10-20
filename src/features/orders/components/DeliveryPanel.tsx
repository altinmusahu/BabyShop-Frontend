import { useLocale, useTranslations } from 'use-intl';
import { capitalize, formatDate, formatWeekdayDate } from '@/shared/lib/dates';
import { ArrowIcon, Timeline } from '@/shared/ui';
import type { Order } from '../api/schemas';
import { useDeliveryWindowLabel, useTrackingSteps } from '../hooks/useTrackingSteps';

/** "Livraison prévue · Mercredi 21 octobre", parcel number and the steps, on Soleil tint. */
export function DeliveryPanel({ order }: { order: Order }) {
  const t = useTranslations('tracking');
  const locale = useLocale();
  const tracking = order.tracking;
  const steps = useTrackingSteps(tracking?.steps ?? [], order.estimatedDelivery);
  const timeWindow = useDeliveryWindowLabel(order.estimatedDelivery);
  const delivered = order.fulfillmentStatus === 'Delivered' && order.deliveredAt;

  return (
    <section
      aria-labelledby="delivery-title"
      className="grid gap-8 rounded-card bg-tint-soleil p-6 sm:p-8 md:grid-cols-[1.1fr_1fr]"
    >
      <div className="flex flex-col gap-3">
        <p className="eyebrow">{delivered ? t('delivered') : t('expected')}</p>
        <h2 id="delivery-title" className="text-title">
          {delivered
            ? formatDate(order.deliveredAt ?? '', locale)
            : order.estimatedDelivery
              ? capitalize(formatWeekdayDate(order.estimatedDelivery.date, locale))
              : t('soon')}
        </h2>
        <p>
          {[timeWindow && capitalize(timeWindow), order.shippingMethodName]
            .filter(Boolean)
            .join(' · ')}
        </p>
        {tracking && (
          <p className="mt-2 flex flex-col gap-1 rounded-card bg-white px-5 py-4">
            <span>
              <strong>{t('parcelNumber')}</strong>{' '}
              <span className="tabular-nums">{tracking.trackingNumber}</span>
            </span>
            <a
              href={tracking.trackingUrl}
              target="_blank"
              rel="noopener"
              className="inline-flex link items-center gap-1.5"
            >
              {t('trackOnPost')}
              <ArrowIcon className="size-4" />
            </a>
          </p>
        )}
      </div>
      {steps.length > 0 && <Timeline steps={steps} />}
    </section>
  );
}
