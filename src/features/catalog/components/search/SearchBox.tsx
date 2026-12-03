import { useId, useState } from 'react';
import { useNavigate } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { paths } from '@/shared/i18n/paths';
import { cn } from '@/shared/lib/cn';
import { Button, SearchIcon } from '@/shared/ui';

type SearchBoxProps = {
  initialQuery: string;
  /** Focus the field on mount (the search page); off on the home page. */
  focusOnMount?: boolean;
  /** Overrides the default hint, e.g. examples tailored to the home page. */
  placeholder?: string;
  className?: string;
};

/** The big search field: Enter or "Rechercher" opens `/recherche?q=…`. */
export function SearchBox({
  initialQuery,
  focusOnMount = initialQuery === '',
  placeholder,
  className,
}: SearchBoxProps) {
  const t = useTranslations('search');
  const locale = useLocale();
  const navigate = useNavigate();
  const id = useId();
  const [value, setValue] = useState(initialQuery);

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        const q = value.trim();
        if (q) void navigate(paths.search(locale, q));
      }}
      className={cn(
        'flex items-center gap-2 rounded-full bg-white p-1.5 pl-5 ring-3 ring-deep',
        className,
      )}
    >
      <label htmlFor={id} className="sr-only">
        {t('label')}
      </label>
      <SearchIcon className="text-encre/70" />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
        }}
        // The search page exists to type in this field.
        // eslint-disable-next-line jsx-a11y/no-autofocus
        autoFocus={focusOnMount}
        placeholder={placeholder ?? t('placeholder')}
        enterKeyHint="search"
        className="min-h-12 min-w-0 flex-1 bg-transparent text-heading outline-none placeholder:text-encre/45"
      />
      <Button type="submit" className="shrink-0">
        {t('submit')}
      </Button>
    </form>
  );
}
