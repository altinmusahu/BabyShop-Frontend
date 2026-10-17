import { Link, useLocation } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { locales } from '@/shared/i18n/config';
import { cn } from '@/shared/lib/cn';

const names = { fr: 'Français', de: 'Deutsch', it: 'Italiano', en: 'English' } as const;

/** FR · DE · IT · EN — the same page in another language. */
export function LanguageSwitcher() {
  const t = useTranslations('site');
  const current = useLocale();
  const { pathname, search } = useLocation();

  return (
    <nav aria-label={t('languages')}>
      <ul className="flex gap-1">
        {locales.map((locale) => (
          <li key={locale}>
            <Link
              to={`${pathname.replace(/^\/[a-z]{2}(?=\/|$)/, `/${locale}`)}${search}`}
              lang={locale}
              hrefLang={locale}
              aria-current={locale === current ? 'true' : undefined}
              className={cn(
                'grid min-h-11 min-w-11 place-items-center rounded-full px-2 text-small font-extrabold uppercase',
                locale === current ? 'bg-encre text-white' : 'hover:bg-tint-soleil',
              )}
            >
              <abbr title={names[locale]} className="no-underline">
                {locale}
              </abbr>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
