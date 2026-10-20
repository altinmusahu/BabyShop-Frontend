import { useQuery } from '@tanstack/react-query';
import { useId, useState } from 'react';
import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { paths } from '@/shared/i18n/paths';
import { formatLongDate } from '@/shared/lib/dates';
import { Button, Input } from '@/shared/ui';
import { birthListQueries } from '../api/birthList';

/** "Vous cherchez la liste d'un proche ?": parents' names or the list's code. */
export function FindListForm() {
  const t = useTranslations('birthList');
  const locale = useLocale();
  const id = useId();
  const [value, setValue] = useState('');
  const [q, setQ] = useState('');
  const found = useQuery({ ...birthListQueries.search(q), enabled: q.length > 1 });

  return (
    <div className="flex flex-col gap-4">
      <form
        role="search"
        className="flex flex-wrap gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setQ(value.trim());
        }}
      >
        <label htmlFor={id} className="sr-only">
          {t('findLabel')}
        </label>
        <Input
          id={id}
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
          }}
          placeholder={t('findPlaceholder')}
          className="flex-[1_1_16rem]"
        />
        <Button type="submit" variant="secondary" loading={found.isFetching}>
          {t('findSubmit')}
        </Button>
      </form>
      {found.data && (
        <div role="status">
          {found.data.length === 0 ? (
            <p className="font-bold">{t('findNone')}</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {found.data.map((list) => (
                <li key={list.shareCode}>
                  <Link to={paths.sharedBirthList(locale, list.shareCode)} className="link">
                    {list.title}
                  </Link>
                  {list.eventDate &&
                    ` · ${t('dueOn', { date: formatLongDate(list.eventDate, locale) })}`}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
