import { useTranslations } from 'use-intl';
import { Band, buttonVariants, Heart } from '@/shared/ui';

/** Bridge to babyin.ch, the insurance comparison from the same family. */
export function InsuranceBand() {
  const t = useTranslations('home');

  return (
    <section aria-labelledby="insurance-title" className="py-6">
      <Band tone="tendre" className="gap-7 md:grid-cols-[auto_1fr_auto]">
        <Heart className="text-[5rem] md:text-[6rem]" />
        <div>
          <p className="eyebrow text-coeur">{t('insuranceEyebrow')}</p>
          <h2 id="insurance-title" className="mt-2 text-heading font-medium">
            {t('insuranceTitle')}
          </h2>
          <p className="mt-2">{t('insuranceBody')}</p>
        </div>
        <a
          href="https://babyin.ch/"
          target="_blank"
          rel="noopener"
          className={buttonVariants({ variant: 'ghost' })}
        >
          {t('insuranceCta')}
        </a>
      </Band>
    </section>
  );
}
