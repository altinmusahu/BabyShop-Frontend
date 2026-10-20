import { useLocale, useTranslations } from 'use-intl';
import { paths } from '@/shared/i18n/paths';
import { ChipLink } from '@/shared/ui';

const popular = ['gigoteuse 1 TOG', 'body 50/56', 'coffret naissance', 'bavoir', 'doudou'];

/** "Recherches fréquentes": one tap to a common search. Terms are search input, not translated. */
export function PopularSearches({ current }: { current: string }) {
  const t = useTranslations('search');
  const locale = useLocale();

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <p className="text-ui font-bold">{t('popular')}</p>
      <ul className="flex flex-wrap gap-2">
        {popular.map((term) => (
          <li key={term}>
            <ChipLink to={paths.search(locale, term)} current={term === current} size="sm">
              {term}
            </ChipLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
