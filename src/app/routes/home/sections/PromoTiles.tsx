import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { paths } from '@/shared/i18n/paths';
import { cn } from '@/shared/lib/cn';
import { Arch, ArrowIcon, buttonVariants, Heart } from '@/shared/ui';

const whitePill =
  'inline-flex min-h-11 w-fit items-center rounded-full bg-white px-5 text-ui font-extrabold text-encre transition-transform hover:-translate-y-px';

/**
 * "La collection Petit Nuage": a banner on phones, a tall tile (two rows) beside the products on
 * wide screens.
 */
export function CollectionTile() {
  const t = useTranslations('home');
  const locale = useLocale();

  return (
    <div className="relative flex h-full min-h-48 overflow-hidden rounded-card bg-peche p-5 sm:p-6 lg:flex-col">
      <div className="relative z-10 flex max-w-[60%] flex-col gap-2 lg:max-w-none">
        <p className="eyebrow">{t('collectionEyebrow')}</p>
        <h2 className="font-display text-[1.75rem] leading-[1.05] font-semibold lg:text-[2rem]">
          {t('collectionTitle')}
        </h2>
        <p className="text-ui font-bold max-lg:hidden">{t('collectionBody')}</p>
        <Link
          to={paths.shop(locale)}
          className={cn(
            buttonVariants(),
            'mt-2 w-fit bg-encre [--edge:#000] max-lg:min-h-11 max-lg:px-5',
          )}
        >
          {t('collectionCta')}
        </Link>
      </div>

      {/* Phones: one sticker on the right. Wide screens: the arch with a onesie and the bunny. */}
      <img
        src="/illustrations/hero-onesie.svg"
        alt=""
        className="absolute top-1/2 right-4 w-[34%] max-w-40 -translate-y-1/2 rotate-6 sticker lg:hidden"
      />
      <div className="relative mt-4 hidden min-h-48 flex-1 lg:block">
        <Arch className="absolute inset-x-[8%] bottom-0 h-[80%] bg-tint-peche" />
        <img
          src="/illustrations/hero-onesie.svg"
          alt=""
          className="absolute top-0 left-[12%] w-[46%] -rotate-[8deg] sticker"
        />
        <img
          src="/illustrations/hero-bunny.svg"
          alt=""
          className="absolute right-[6%] bottom-[8%] w-[32%] rotate-[7deg] animate-bob sticker"
        />
      </div>
    </div>
  );
}

/** "Un mot doux": a sleep tip on Encre, with a link to the TOG advice. */
export function QuoteTile() {
  const t = useTranslations('home');
  const locale = useLocale();

  return (
    <figure className="flex h-full items-center gap-4 rounded-card bg-encre p-6 text-white sm:p-8">
      <div className="flex flex-1 flex-col gap-3">
        <p className="eyebrow text-soleil">{t('quoteEyebrow')}</p>
        <blockquote className="font-display text-[1.25rem] leading-snug font-medium sm:text-[1.5rem]">
          {t('quoteText')}
        </blockquote>
        <Link
          to={paths.journal(locale)}
          className="inline-flex w-fit items-center gap-1.5 text-ui font-extrabold text-soleil hover:underline"
        >
          {t('quoteLink')}
          <ArrowIcon className="size-4" />
        </Link>
      </div>
      <img src="/illustrations/moon.svg" alt="" className="w-20 shrink-0 sm:w-28" />
    </figure>
  );
}

/** "Vos proches veulent aider": the birth list, as a wide Menthe tile. */
export function BirthListTile() {
  const t = useTranslations('home');
  const locale = useLocale();

  return (
    <div className="relative flex h-full min-h-56 flex-col justify-between gap-6 overflow-hidden rounded-card bg-menthe p-6 sm:p-7">
      <img
        src="/illustrations/gift-sky.svg"
        alt=""
        className="absolute top-5 right-5 w-20 rotate-6 sticker sm:w-24"
      />
      <div className="relative flex max-w-[75%] flex-col gap-2">
        <p className="eyebrow text-sapin">{t('birthEyebrow')}</p>
        <h2 className="font-display text-[1.5rem] leading-tight font-semibold sm:text-[1.75rem]">
          {t('birthTileTitle')}
        </h2>
      </div>
      <Link to={paths.createBirthList(locale)} className={whitePill}>
        {t('birthTileCta')}
      </Link>
    </div>
  );
}

/** "Bébé arrive ?": the bridge to babyin.ch (insurance), sized like a product. */
export function InsuranceTile() {
  const t = useTranslations('home');

  return (
    <div className="flex h-full min-h-56 flex-col gap-3 rounded-card bg-tint-coeur p-5">
      <Heart className="text-[2.75rem]" />
      <p className="mt-auto eyebrow text-coeur">{t('insuranceEyebrow')}</p>
      <h2 className="font-display text-heading leading-tight font-semibold">
        {t('insuranceTileTitle')}
      </h2>
      <a
        href="https://babyin.ch/"
        target="_blank"
        rel="noopener"
        className="mt-2 inline-flex items-center gap-1.5 text-ui font-extrabold text-deep hover:underline"
      >
        babyin.ch
        <ArrowIcon className="size-4" />
      </a>
    </div>
  );
}
