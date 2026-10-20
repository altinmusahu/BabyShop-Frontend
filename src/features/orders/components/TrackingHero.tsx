import { useLocale, useTranslations } from 'use-intl';
import { addressLine } from '@/shared/lib/address';
import { capitalize, formatWeekdayDate } from '@/shared/lib/dates';
import { formatOrderNumber } from '@/shared/lib/orders';
import { SegmentedProgress, StepTrack, Timeline } from '@/shared/ui';
import type { Tracking } from '../api/schemas';
import { useDeliveryWindowLabel, useTrackingSteps } from '../hooks/useTrackingSteps';
import { daysUntil, doneCount } from '../lib/orderStatus';

/** The screen's bright block: when the parcel arrives, where, and how far it has come. */
export function TrackingHero({ tracking }: { tracking: Tracking }) {
  const t = useTranslations('tracking');
  const locale = useLocale();
  const steps = useTrackingSteps(tracking.steps, tracking.estimatedDelivery, { withTime: false });
  const timeWindow = useDeliveryWindowLabel(tracking.estimatedDelivery);
  const expected = tracking.estimatedDelivery;
  const delivered = tracking.fulfillmentStatus === 'Delivered';
  const days = expected ? daysUntil(expected.date) : null;
  const when =
    days === null
      ? null
      : days <= 0
        ? t('today')
        : days === 1
          ? t('tomorrow')
          : capitalize(formatWeekdayDate(expected?.date ?? '', locale));

  return (
    <section
      aria-labelledby="tracking-title"
      className="rounded-card bg-soleil px-6 py-8 sm:px-12 sm:py-12"
    >
      <p className="eyebrow">
        {formatOrderNumber(tracking.orderNumber)} ·{' '}
        {delivered ? t('statusDelivered') : t('statusOnItsWay')}
      </p>
      <h1 id="tracking-title" className="mt-4 text-title sm:text-hero">
        {delivered
          ? t('deliveredTitle')
          : when
            ? [t('deliveryWhen', { when }), timeWindow].filter(Boolean).join(', ')
            : t('soon')}
      </h1>
      <p className="mt-3 text-body sm:font-display sm:text-heading">
        {[
          expected && capitalize(formatWeekdayDate(expected.date, locale)),
          addressLine(tracking.shippingAddress),
        ]
          .filter(Boolean)
          .join(' · ')}
      </p>
      <SegmentedProgress
        done={doneCount(tracking.steps)}
        total={tracking.steps.length}
        label={t('progressLabel')}
        className="mt-6 sm:hidden"
      />
      <img
        src="/illustrations/gift-box.svg"
        alt=""
        className="mt-8 hidden w-32 -rotate-3 sticker sm:block"
      />
      <div className="mt-8 rounded-card bg-white p-5 sm:p-7">
        <StepTrack steps={steps} className="hidden sm:grid" />
        <Timeline steps={steps.toReversed()} className="sm:hidden" />
      </div>
    </section>
  );
}
