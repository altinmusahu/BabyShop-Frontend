import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { useCurrentUser } from '@/features/auth';
import { CartButton } from '@/features/cart';
import { paths } from '@/shared/i18n/paths';
import { Avatar, HeartIcon, SearchIcon, UserIcon } from '@/shared/ui';
import { LanguageMenu } from './LanguageMenu';

export const iconButton =
  'grid size-12 shrink-0 cursor-pointer place-items-center rounded-full transition-colors hover:bg-tint-ciel';

/** Language (phones: in the menu), search, favourites, account (first name once signed in), cart. */
export function HeaderActions() {
  const t = useTranslations('site');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const { user } = useCurrentUser();

  return (
    <div className="ml-auto flex items-center gap-0.5 sm:gap-1.5 lg:gap-0">
      <LanguageMenu className="max-sm:hidden" />
      <Link to={paths.search(locale)} aria-label={tCommon('search')} className={iconButton}>
        <SearchIcon />
      </Link>
      <Link
        to={paths.favorites(locale)}
        aria-label={t('favorites')}
        className={`${iconButton} max-sm:hidden`}
      >
        <HeartIcon />
      </Link>
      {user ? (
        <Link
          to={paths.account(locale)}
          aria-label={t('accountOf', { name: user.firstName })}
          className="flex min-h-12 items-center gap-2 rounded-full bg-tint-menthe py-1 pr-4 pl-1 font-extrabold transition-colors hover:bg-menthe max-sm:hidden"
        >
          <Avatar firstName={user.firstName} size="sm" />
          <span aria-hidden="true">{user.firstName}</span>
        </Link>
      ) : (
        <Link
          to={paths.account(locale)}
          aria-label={t('account')}
          className={`${iconButton} max-sm:hidden`}
        >
          <UserIcon />
        </Link>
      )}
      <CartButton />
    </div>
  );
}
