import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { paths } from '@/shared/i18n/paths';
import { Band, buttonVariants } from '@/shared/ui';

const steps = [
  ['birthStep1Title', 'birthStep1Body'],
  ['birthStep2Title', 'birthStep2Body'],
  ['birthStep3Title', 'birthStep3Body'],
] as const;

/** How the birth list works, in three steps. */
export function BirthListBand() {
  const t = useTranslations('home');
  const locale = useLocale();

  return (
    <section aria-labelledby="birth-title" className="py-6">
      <Band tone="menthe" className="md:grid-cols-[1fr_1.1fr]">
        <div>
          <p className="eyebrow text-deep">{t('birthEyebrow')}</p>
          <h2 id="birth-title" className="mt-3 mb-4 text-title">
            {t('birthTitle')}
          </h2>
          <p>{t('birthBody')}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to={paths.birthList(locale)} className={buttonVariants()}>
              {t('birthCreate')}
            </Link>
            <Link to={paths.birthList(locale)} className={buttonVariants({ variant: 'ghost' })}>
              {t('birthFind')}
            </Link>
          </div>
        </div>
        <ol className="grid gap-3.5">
          {steps.map(([title, body], index) => (
            <li key={title} className="flex items-center gap-4 rounded-card bg-white p-5">
              <span
                aria-hidden="true"
                className="grid size-11 shrink-0 place-items-center rounded-full bg-menthe font-display text-heading font-semibold"
              >
                {index + 1}
              </span>
              <span>
                <span className="block font-display text-heading font-medium">{t(title)}</span>
                {t(body)}
              </span>
            </li>
          ))}
        </ol>
      </Band>
    </section>
  );
}
