import { Link } from 'react-router';
import { useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';
import { useLanguageLinks } from './useLanguageLinks';

/** FR · DE · IT · EN — the same page in another language (footer, phone menu). */
export function LanguageSwitcher({ onSelect }: { onSelect?: () => void }) {
  const t = useTranslations('site');
  const languages = useLanguageLinks();

  return (
    <nav aria-label={t('languages')}>
      <ul className="flex gap-1">
        {languages.map(({ locale, name, href, current }) => (
          <li key={locale}>
            <Link
              to={href}
              lang={locale}
              hrefLang={locale}
              onClick={onSelect}
              aria-current={current ? 'true' : undefined}
              className={cn(
                'grid min-h-11 min-w-11 place-items-center rounded-full px-2 text-small font-extrabold uppercase',
                current ? 'bg-encre text-white' : 'hover:bg-tint-soleil',
              )}
            >
              <abbr title={name} className="no-underline">
                {locale}
              </abbr>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
