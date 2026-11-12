import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { AgeChips, CategoryBubbles, SearchBox } from '@/features/catalog';
import { paths } from '@/shared/i18n/paths';

const shortcut =
  'inline-flex min-h-9 shrink-0 items-center rounded-full px-4 text-small font-extrabold transition-transform hover:-translate-y-px';

/**
 * The top of the home page: the big search, "Mon bébé a :" age chips with two shortcuts, and the
 * category bubbles. Ages and categories filter the grid just below (in the URL).
 */
export function ShopTop() {
  const t = useTranslations('home');
  const locale = useLocale();

  return (
    <div className="flex flex-col gap-4 pt-5 sm:gap-5 sm:pt-7">
      <SearchBox initialQuery="" focusOnMount={false} placeholder={t('searchPlaceholder')} />
      <AgeChips
        label={t('babyIs')}
        aside={
          <nav aria-label={t('quickLinks')} className="flex gap-2 max-sm:hidden">
            <Link to={`${paths.shop(locale)}?prix=20`} className={`${shortcut} bg-soleil`}>
              {t('under20')}
            </Link>
            <Link to="#cadeaux" className={`${shortcut} bg-coeur text-white`}>
              {t('giftIdeas')}
            </Link>
          </nav>
        }
      />
      <CategoryBubbles />
    </div>
  );
}

/** Soft pastel shapes behind the top of the page (decorative). */
export function Backdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[1100px] overflow-hidden"
    >
      <span className="absolute top-40 -left-40 size-[26rem] rounded-full bg-tint-soleil" />
      <span className="absolute top-28 -right-48 size-[34rem] rounded-full bg-tint-coeur max-md:hidden" />
      <span className="absolute top-[42rem] -left-24 size-80 rounded-full bg-tint-ciel max-md:hidden" />
      <svg
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
        className="absolute top-[38rem] left-0 h-24 w-full max-md:hidden"
      >
        <path
          d="M0 80 Q 300 10 600 60 T 1200 40"
          fill="none"
          stroke="var(--color-pervenche)"
          strokeOpacity="0.45"
          strokeWidth="3"
          strokeDasharray="10 12"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
