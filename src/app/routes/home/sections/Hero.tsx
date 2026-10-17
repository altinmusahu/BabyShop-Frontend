import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { paths } from '@/shared/i18n/paths';
import { buttonVariants, Container, Heart } from '@/shared/ui';
import { HeroStage } from './HeroStage';

const perks = [
  { key: 'perkOrganic', dot: 'bg-menthe' },
  { key: 'perkDelivery', dot: 'bg-soleil' },
  { key: 'perkReturns', dot: 'bg-peche' },
  { key: 'perkTwint', dot: 'bg-ciel' },
] as const;

/** "Tout le doux pour bébé" with the sticker collage. */
export function Hero() {
  const t = useTranslations('home');
  const locale = useLocale();

  return (
    <section aria-labelledby="hero-title" className="overflow-hidden pt-8 pb-4 sm:pt-12">
      <Container className="grid items-center gap-10 md:grid-cols-[1.02fr_1fr]">
        <div>
          <p className="inline-flex items-center gap-2 eyebrow text-coeur">
            <Heart />
            {t('heroEyebrow')}
          </p>
          <h1 id="hero-title" className="mt-4 mb-5 text-hero">
            {t.rich('heroTitle', {
              mark: (chunks) => <Squiggle>{chunks}</Squiggle>,
              accent: (chunks) => <span className="text-pervenche">{chunks}</span>,
            })}
          </h1>
          <p className="max-w-[31em]">{t('heroLead')}</p>
          <div className="mt-8 flex flex-wrap gap-3.5">
            <Link to="#produits" className={buttonVariants({ size: 'lg' })}>
              {t('heroDiscover')}
            </Link>
            <Link
              to={paths.birthList(locale)}
              className={buttonVariants({ variant: 'secondary', size: 'lg' })}
            >
              {t('heroCreateList')}
            </Link>
          </div>
          <ul className="mt-8 flex flex-wrap gap-2.5">
            {perks.map(({ key, dot }) => (
              <li
                key={key}
                className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-ui font-extrabold ring-2 ring-line ring-inset"
              >
                <span aria-hidden="true" className={`size-2.5 rounded-full ${dot}`} />
                {t(key)}
              </li>
            ))}
          </ul>
        </div>
        <HeroStage />
      </Container>
    </section>
  );
}

/** A word underlined with a hand-drawn Soleil stroke. */
function Squiggle({ children }: { children: ReactNode }) {
  return (
    <span className="relative whitespace-nowrap">
      {children}
      <svg
        viewBox="0 0 200 20"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute -bottom-[0.16em] -left-[2%] h-[0.3em] w-[104%]"
      >
        <path
          d="M3 12 Q 30 2 55 11 T 105 11 T 155 10 T 197 9"
          fill="none"
          stroke="var(--color-soleil)"
          strokeWidth="7"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
