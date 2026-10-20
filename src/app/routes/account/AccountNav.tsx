import { NavLink, useNavigate } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { useSignOut } from '@/features/auth';
import { paths } from '@/shared/i18n/paths';
import { formatDate } from '@/shared/lib/dates';
import { cn } from '@/shared/lib/cn';
import { Avatar, Card, ChevronIcon, useToast } from '@/shared/ui';
import { useAccountSummary } from './useAccountSummary';

/** The account menu with counts. `card`: the sidebar on desktop; `list`: the phone dashboard. */
export function AccountNav({ variant }: { variant: 'card' | 'list' }) {
  const t = useTranslations('accountPages');
  const locale = useLocale();
  const navigate = useNavigate();
  const toast = useToast();
  const signOut = useSignOut();
  const summary = useAccountSummary();
  const listHref = summary.list
    ? paths.sharedBirthList(locale, summary.list.shareCode)
    : paths.createBirthList(locale);

  const items = [
    { href: paths.account(locale), label: t('dashboard'), count: null, end: true },
    {
      href: paths.orders(locale),
      label: t('orders'),
      count: summary.orders?.length ?? null,
      end: false,
    },
    { href: paths.returns(locale), label: t('returns'), count: null, end: false },
    {
      href: listHref,
      label: t('birthList'),
      count: summary.listPercent === null ? null : `${String(summary.listPercent)} %`,
      end: false,
    },
    {
      href: paths.favorites(locale),
      label: t('favorites'),
      count: summary.favoriteCount || null,
      end: false,
    },
    {
      href: paths.addresses(locale),
      label: t('addresses'),
      count: summary.addresses?.length ?? null,
      end: false,
    },
    { href: paths.profile(locale), label: t('profile'), count: null, end: false },
  ].filter((item) => variant === 'card' || item.href !== paths.account(locale));

  const onSignOut = () => {
    signOut();
    toast(t('signedOut'));
    void navigate(paths.home(locale));
  };

  return (
    <Card padding="md" className={cn(variant === 'list' && 'bg-transparent p-0 ring-0 sm:p-0')}>
      {variant === 'card' && summary.user && (
        <div className="flex items-center gap-3 border-b-2 border-dashed border-line pb-4">
          <Avatar firstName={summary.user.firstName} />
          <div>
            <p className="font-display text-body font-medium">
              {summary.user.firstName} {summary.user.lastName}
            </p>
            {summary.dueDate && (
              <p className="text-small font-bold text-encre/65">
                {t('dueOn', { date: formatDate(summary.dueDate, locale) })}
              </p>
            )}
          </div>
        </div>
      )}
      <nav aria-label={t('menuLabel')}>
        <ul
          className={cn(
            'flex flex-col',
            variant === 'card' ? 'gap-1 py-3' : 'divide-y-2 divide-dashed divide-line',
          )}
        >
          {items.map((item) => (
            <li key={item.label}>
              <NavLink
                to={item.href}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-12 items-center justify-between gap-3 font-extrabold',
                    variant === 'card' ? 'rounded-card px-4 text-ui' : 'py-3.5 text-body',
                    variant === 'card' &&
                      (isActive ? 'bg-encre text-white' : 'hover:bg-tint-soleil'),
                  )
                }
              >
                {item.label}
                <span className="flex items-center gap-1 text-small opacity-80">
                  {item.count}
                  {variant === 'list' && <ChevronIcon className="size-4" />}
                </span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <button
        type="button"
        onClick={onSignOut}
        className={cn(
          'mt-1 min-h-12 w-full cursor-pointer border-t-2 border-dashed border-line text-left font-extrabold text-encre/65 hover:text-encre',
          variant === 'card' ? 'px-4 pt-3 text-ui' : 'pt-4',
        )}
      >
        {t('signOut')}
      </button>
    </Card>
  );
}
