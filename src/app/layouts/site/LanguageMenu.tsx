import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';
import {
  ChevronIcon,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui';
import { useLanguageLinks } from './useLanguageLinks';

/** Header language picker: the current code, opening the list of languages. */
export function LanguageMenu({ className }: { className?: string }) {
  const t = useTranslations('site');
  const current = useLocale();
  const languages = useLanguageLinks();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`${t('languages')} (${current.toUpperCase()})`}
        className={cn(
          'flex min-h-12 shrink-0 cursor-pointer items-center gap-0.5 rounded-full px-2 text-ui font-extrabold uppercase transition-colors hover:bg-tint-ciel data-[state=open]:bg-tint-ciel',
          className,
        )}
      >
        {current}
        <ChevronIcon direction="down" className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {languages.map((language) => (
          <DropdownMenuItem
            key={language.locale}
            asChild
            className={cn(language.current && 'bg-tint-ciel')}
          >
            <Link
              to={language.href}
              lang={language.locale}
              hrefLang={language.locale}
              aria-current={language.current ? 'true' : undefined}
            >
              {language.name}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
