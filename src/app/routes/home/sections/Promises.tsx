import type { ReactNode } from 'react';
import { useTranslations } from 'use-intl';
import { useFreeShippingThreshold } from '@/features/cart';
import { formatChf } from '@/shared/lib/money';
import { cn } from '@/shared/lib/cn';

/** Four reassurances: chosen with care, Swiss delivery, 30-day returns, a real person. */
export function Promises() {
  const t = useTranslations('home');
  const threshold = useFreeShippingThreshold();

  const promises: { tile: string; icon: ReactNode; title: string; body: string }[] = [
    {
      tile: 'bg-menthe -rotate-6',
      icon: <path d="M8 17l5 5 11-12" />,
      title: t('promiseCareTitle'),
      body: t('promiseCareBody'),
    },
    {
      tile: 'bg-soleil rotate-6',
      icon: (
        <path d="M4 20h15V9H4zM19 13h5l4 4v3h-9M9 25.6a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2zM23 25.6a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2z" />
      ),
      title: t('promiseDeliveryTitle'),
      body:
        threshold !== null
          ? t('promiseDeliveryBody', { amount: formatChf(threshold) })
          : t('promiseDeliveryBodyPaid'),
    },
    {
      tile: 'bg-peche -rotate-3',
      icon: <path d="M8 16a8 8 0 1 1 3 6.2M8 16v-6M8 16h6" />,
      title: t('promiseReturnsTitle'),
      body: t('promiseReturnsBody'),
    },
    {
      tile: 'bg-ciel rotate-3',
      icon: <path d="M6 16a10 10 0 0 1 20 0v4a3 3 0 0 1-3 3h-2v-8h5M6 16v4a3 3 0 0 0 3 3h2v-8H6" />,
      title: t('promisePersonTitle'),
      body: t('promisePersonBody'),
    },
  ];

  return (
    <section aria-label={t('promisesLabel')} className="py-12">
      <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {promises.map((promise) => (
          <li key={promise.title}>
            <span className={cn('grid size-16 place-items-center rounded-card', promise.tile)}>
              <svg
                viewBox="0 0 32 32"
                className="size-8"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {promise.icon}
              </svg>
            </span>
            <h3 className="mt-4 mb-1.5 text-heading font-medium">{promise.title}</h3>
            <p>{promise.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
