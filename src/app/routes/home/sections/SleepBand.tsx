import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { homeWithFilters } from '@/shared/i18n/paths';
import { Band, buttonVariants } from '@/shared/ui';

const tags = ['sleepTagTog', 'sleepTagLight', 'sleepTagWash'] as const;

/** The sleep collection: calmer nights for both of you. */
export function SleepBand() {
  const t = useTranslations('home');
  const locale = useLocale();

  return (
    <section aria-labelledby="sleep-title" className="py-6">
      <Band tone="ciel" className="md:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="eyebrow text-deep">{t('sleepEyebrow')}</p>
          <h2 id="sleep-title" className="mt-3 mb-4 text-title">
            {t('sleepTitle')}
          </h2>
          <p>{t('sleepBody')}</p>
          <ul className="mt-5 mb-7 flex flex-wrap gap-2.5">
            {tags.map((tag) => (
              <li key={tag} className="rounded-full bg-white px-3.5 py-2 text-ui font-extrabold">
                {t(tag)}
              </li>
            ))}
          </ul>
          <Link
            to={homeWithFilters(locale, { categorie: 'sommeil' })}
            preventScrollReset
            className={buttonVariants()}
          >
            {t('sleepCta')}
          </Link>
        </div>
        <img
          src="/illustrations/sleep-night.svg"
          alt=""
          loading="lazy"
          className="w-full max-w-[400px] justify-self-center"
        />
      </Band>
    </section>
  );
}
