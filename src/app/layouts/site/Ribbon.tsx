import { useTranslations } from 'use-intl';
import { useFreeShippingThreshold } from '@/features/cart';
import { formatChf } from '@/shared/lib/money';
import { Heart } from '@/shared/ui';

/** Soleil strip of reassurances above the header, scrolling slowly (still under reduced motion). */
export function Ribbon() {
  const t = useTranslations('site');
  const threshold = useFreeShippingThreshold();
  const messages = [
    threshold !== null ? t('ribbonFreeShipping', { amount: formatChf(threshold) }) : null,
    t('ribbonSwiss'),
    t('ribbonReturns'),
    t('ribbonTwint'),
    t('ribbonGifts'),
  ].filter((message) => message !== null);

  const items = messages.map((message) => (
    <span key={message} className="inline-flex items-center gap-7">
      {message}
      <Heart />
    </span>
  ));

  return (
    <aside
      aria-label={t('ribbonLabel')}
      className="overflow-hidden bg-soleil text-ui font-extrabold"
    >
      <ul className="sr-only">
        {messages.map((message) => (
          <li key={message}>{message}</li>
        ))}
      </ul>
      {/* Two copies side by side, moved by half their width, loop without a jump. */}
      <div
        aria-hidden="true"
        className="flex w-max animate-marquee gap-7 py-2.5 whitespace-nowrap hover:[animation-play-state:paused]"
      >
        <div className="flex gap-7 pl-7">{items}</div>
        <div className="flex gap-7 pl-7">{items}</div>
      </div>
    </aside>
  );
}
