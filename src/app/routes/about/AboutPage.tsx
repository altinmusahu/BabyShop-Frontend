import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { paths } from '@/shared/i18n/paths';
import { Arch, buttonVariants, Card, CardTitle, Container, Logo, Sun } from '@/shared/ui';
import { PageMeta } from '../PageMeta';

const values = [
  { id: 'value1', tone: 'soleil' },
  { id: 'value2', tone: 'menthe' },
  { id: 'value3', tone: 'coeur' },
] as const;

/** `/fr/a-propos`: who is behind the shop, what it believes in, and a way to talk. */
export function AboutPage() {
  const t = useTranslations('about');
  const locale = useLocale();

  return (
    <Container className="flex flex-col gap-10 py-8 sm:py-12">
      <PageMeta title={t('metaTitle')} />
      <section className="grid items-center gap-10 md:grid-cols-[1.3fr_1fr]">
        <div className="flex flex-col gap-5">
          <Logo width={220} className="-m-4" />
          <h1 className="text-title sm:text-hero">{t('title')}</h1>
          <p className="max-w-[36em] text-body text-encre/80 sm:text-heading sm:font-normal">
            {t('lead')}
          </p>
        </div>
        <div
          role="img"
          aria-label={t('stageLabel')}
          className="relative mx-auto aspect-square w-full max-w-[420px]"
        >
          <Sun className="absolute top-[4%] right-0 w-[80%]" />
          <Arch className="absolute bottom-0 left-0 h-[70%] w-[60%] bg-peche" />
          <img
            src="/illustrations/hero-onesie.svg"
            alt=""
            className="absolute top-[30%] left-[10%] w-[44%] -rotate-6 sticker"
          />
          <img
            src="/illustrations/hero-bunny.svg"
            alt=""
            className="absolute top-[28%] right-[6%] w-[30%] rotate-6 animate-bob sticker"
          />
        </div>
      </section>
      <ul className="grid gap-5 md:grid-cols-3">
        {values.map((value) => (
          <li key={value.id}>
            <Card tone={value.tone} className="h-full">
              <CardTitle>{t(`${value.id}Title`)}</CardTitle>
              <p className="mt-3 text-encre/80">{t(`${value.id}Body`)}</p>
            </Card>
          </li>
        ))}
      </ul>
      <Card tone="ciel" className="flex flex-wrap items-center justify-between gap-6 sm:p-12">
        <div>
          <h2 className="text-title">{t('questionTitle')}</h2>
          <p className="mt-2 text-encre/80">{t('questionBody')}</p>
        </div>
        <Link to={paths.contact(locale)} className={buttonVariants({ size: 'lg' })}>
          {t('write')}
        </Link>
      </Card>
    </Container>
  );
}
