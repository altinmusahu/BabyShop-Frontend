import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { useSession } from '@/features/auth';
import { birthListQueries, FindListForm } from '@/features/birthList';
import { paths } from '@/shared/i18n/paths';
import { buttonVariants, Container, Heart, Sun } from '@/shared/ui';
import { PageMeta } from '../PageMeta';

const steps = ['step1', 'step2', 'step3'] as const;
const perks = ['perk1', 'perk2', 'perk3', 'perk4'] as const;

/** `/fr/liste`: what the birth list does, how it works, and finding a friend's list. */
export function BirthListPage() {
  const t = useTranslations('birthList.landing');
  const locale = useLocale();
  const session = useSession();
  const mine = useQuery({
    ...birthListQueries.mine(session?.userId ?? ''),
    enabled: session !== null,
  });

  return (
    <Container className="flex flex-col gap-12 py-8 sm:py-12">
      <PageMeta title={t('metaTitle')} description={t('metaDescription')} />
      <section className="grid items-center gap-10 rounded-card bg-tint-menthe p-6 sm:p-12 md:grid-cols-[1.2fr_1fr]">
        <div className="flex flex-col gap-5">
          <p className="eyebrow text-sapin">{t('eyebrow')}</p>
          <h1 className="text-title sm:text-hero">{t('title')}</h1>
          <p className="text-body sm:text-heading sm:font-normal">{t('lead')}</p>
          <div className="flex flex-wrap gap-3">
            {mine.data ? (
              <Link
                to={paths.sharedBirthList(locale, mine.data.shareCode)}
                className={buttonVariants({ size: 'lg' })}
              >
                {t('myList')}
              </Link>
            ) : (
              <Link to={paths.createBirthList(locale)} className={buttonVariants({ size: 'lg' })}>
                {t('create')}
              </Link>
            )}
            <Link
              to={paths.sharedBirthList(locale, 'sara-luca')}
              className={buttonVariants({
                size: 'lg',
                variant: 'ghost',
                className: 'bg-white ring-0',
              })}
            >
              {t('example')}
            </Link>
          </div>
        </div>
        <div aria-hidden="true" className="relative mx-auto aspect-square w-full max-w-[380px]">
          <Sun className="absolute inset-[6%]" />
          <img
            src="/illustrations/gift-box.svg"
            alt=""
            className="absolute bottom-[12%] left-0 w-[46%] -rotate-6 sticker"
          />
          <img
            src="/illustrations/sleeping-bag.svg"
            alt=""
            className="absolute top-[8%] right-[4%] w-[36%] rotate-12 sticker"
          />
          <Heart className="absolute right-[10%] bottom-0 text-[4rem]" />
        </div>
      </section>

      <section aria-labelledby="how-title" className="flex flex-col gap-6">
        <h2 id="how-title" className="text-title">
          {t('howTitle')}
        </h2>
        <ol className="grid gap-4 rounded-card bg-tint-soleil p-4 sm:p-6 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step} className="flex flex-col gap-3 rounded-card bg-white p-6">
              <span
                aria-hidden="true"
                className="grid size-11 place-items-center rounded-full bg-menthe font-display text-heading font-semibold"
              >
                {index + 1}
              </span>
              <h3 className="text-heading font-medium">{t(`${step}Title`)}</h3>
              <p className="text-encre/80">{t(`${step}Body`)}</p>
            </li>
          ))}
        </ol>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {perks.map((perk) => (
            <li key={perk}>
              <h3 className="text-heading font-medium">{t(`${perk}Title`)}</h3>
              <p className="mt-1 text-encre/80">{t(`${perk}Body`)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="find-title"
        className="flex flex-col gap-5 rounded-card bg-tint-coeur p-6 sm:p-10"
      >
        <h2 id="find-title" className="text-title">
          {t('findTitle')}
        </h2>
        <FindListForm />
      </section>
    </Container>
  );
}
