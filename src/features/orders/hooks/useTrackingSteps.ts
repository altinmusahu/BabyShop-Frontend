import { useLocale, useTranslations } from 'use-intl';
import { formatDayMonth, formatTime } from '@/shared/lib/dates';
import type { TimelineStep } from '@/shared/ui';
import type { DeliveryWindow, TrackingStep } from '../api/schemas';
import { stepStates } from '../lib/orderStatus';

/**
 * Tracking steps as the timelines show them: "Remise à La Poste · 20.10 · 16:05 · Lausanne";
 * the delivery still to come says when it is expected.
 */
export function useTrackingSteps(
  steps: readonly TrackingStep[],
  expected: DeliveryWindow | null | undefined,
  { withTime = true }: { withTime?: boolean } = {},
): TimelineStep[] {
  const t = useTranslations('tracking');
  const locale = useLocale();
  const states = stepStates(steps);

  return steps.map((step, index) => {
    const state = states[index] ?? 'todo';
    const detail = step.at
      ? [formatDayMonth(step.at, locale), withTime ? formatTime(step.at, locale) : null, step.place]
          .filter(Boolean)
          .join(' · ')
      : step.key === 'delivered' && expected
        ? t('expectedOn', { date: formatDayMonth(expected.date, locale) })
        : state === 'current'
          ? t('inProgress')
          : null;
    return { id: step.key, title: t(`steps.${step.key}`), detail, state };
  });
}

/** `09:00`–`13:00` → "entre 9 h et 13 h" (null when the carrier gives no window). */
export function useDeliveryWindowLabel(window: DeliveryWindow | null | undefined): string | null {
  const t = useTranslations('tracking');
  if (!window?.from || !window.to) return null;
  return t('window', { from: Number(window.from.slice(0, 2)), to: Number(window.to.slice(0, 2)) });
}
