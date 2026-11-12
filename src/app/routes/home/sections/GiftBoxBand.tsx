import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { homeWithFilters, paths } from '@/shared/i18n/paths';
import { Band, buttonVariants, Heart } from '@/shared/ui';

const points = ['giftPoint1', 'giftPoint2', 'giftPoint3'] as const;

/** The birth gift box, on Soleil: this screen's one bright block. */
export function GiftBoxBand() {
  const t = useTranslations('home');
  const locale = useLocale();

  return (
    <section id="cadeaux" aria-labelledby="gift-title" className="scroll-mt-28 py-6">
      <Band tone="soleil" className="md:grid-cols-2">
        <div>
          <p className="inline-flex items-center gap-2 eyebrow">
            <Heart />
            {t('giftEyebrow')}
          </p>
          <h2 id="gift-title" className="mt-3 text-title">
            {t('giftTitle')}
          </h2>
          <p className="mt-4 max-w-[30em]">{t('giftBody')}</p>
          <ul className="mt-5 grid gap-2 font-bold">
            {points.map((point) => (
              <li key={point} className="flex items-center gap-2.5">
                <Heart />
                {t(point)}
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to={homeWithFilters(locale, { categorie: 'cadeaux' })}
              preventScrollReset
              className={buttonVariants()}
            >
              {t('giftDiscover')}
            </Link>
            <Link to={paths.birthList(locale)} className={buttonVariants({ variant: 'ghost' })}>
              {t('giftAddToList')}
            </Link>
          </div>
        </div>
        <img
          src="/illustrations/gift-box.svg"
          alt=""
          loading="lazy"
          className="w-full max-w-[420px] justify-self-center sticker"
        />
      </Band>
    </section>
  );
}
