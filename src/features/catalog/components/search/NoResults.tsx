import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { paths } from '@/shared/i18n/paths';
import { ChipLink } from '@/shared/ui';

/** Nothing found: say so kindly, offer the likely spelling, and three ways on. */
export function NoResults({ q, suggestion }: { q: string; suggestion: string | null }) {
  const t = useTranslations('search');
  const locale = useLocale();

  return (
    <section
      aria-labelledby="no-results"
      className="rounded-card border-2 border-dashed border-line px-6 py-10 sm:px-10"
    >
      <div role="status">
        <h2 id="no-results" className="text-title">
          {t('nothingFor', { q })}
        </h2>
      </div>
      <p className="mt-3">
        {t('checkSpelling')}{' '}
        {suggestion &&
          t.rich('didYouMean', {
            word: suggestion,
            link: (chunks) => (
              <Link to={paths.search(locale, suggestion)} className="link">
                {chunks}
              </Link>
            ),
          })}
      </p>
      <ul className="mt-6 flex flex-wrap gap-2">
        <li>
          <ChipLink to={paths.category(locale, 'balade')} current={false}>
            {t('tryOutings')}
          </ChipLink>
        </li>
        <li>
          <ChipLink to={`${paths.category(locale, 'vetements')}?dispo=nouveau`} current={false}>
            {t('tryNew')}
          </ChipLink>
        </li>
        <li>
          <ChipLink to={paths.contact(locale)} current={false}>
            {t('askAdvice')}
          </ChipLink>
        </li>
      </ul>
    </section>
  );
}
