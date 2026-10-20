import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { paths } from '@/shared/i18n/paths';
import { cn } from '@/shared/lib/cn';
import { tintClass } from '@/shared/lib/tint';
import { helpTopics, type HelpTopicId } from '@/features/content/lib/faq';

/** The six help themes, each a tinted tile leading to the right page. */
export function HelpTopics() {
  const t = useTranslations('help');
  const locale = useLocale();
  const target: Record<HelpTopicId, string> = {
    orders: paths.track(locale),
    delivery: paths.deliveryReturns(locale),
    returns: `${paths.deliveryReturns(locale)}#retours`,
    sizes: paths.sizeGuide(locale),
    birthList: paths.birthList(locale),
    account: paths.account(locale),
  };

  return (
    <nav aria-label={t('topicsLabel')}>
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {helpTopics.map((topic, index) => (
          <li
            key={topic.id}
            className={cn(
              index === helpTopics.length - 1 && 'col-span-2 md:col-span-3 lg:col-span-5',
            )}
          >
            <Link
              to={target[topic.id]}
              className={cn(
                'flex h-full min-h-36 flex-col gap-2 rounded-card p-5 transition-transform duration-200 ease-bounce hover:-translate-y-1',
                tintClass[topic.tint],
              )}
            >
              <span className="font-display text-heading font-medium">
                {t(`topics.${topic.id}.title`)}
              </span>
              <span className="text-ui font-bold text-encre/75">
                {t(`topics.${topic.id}.body`)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
