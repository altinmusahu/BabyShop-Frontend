import { lazy, Suspense } from 'react';
import { useTranslations } from 'use-intl';
import { Band, Heart } from '@/shared/ui';

// The form brings React Hook Form and Zod: load them only when the band renders.
const NewsletterForm = lazy(async () => ({
  default: (await import('@/features/newsletter')).NewsletterForm,
}));

/** The welcome offer, on Cœur with white text (approved pair). */
export function NewsletterBand() {
  const t = useTranslations('newsletter');

  return (
    <section aria-labelledby="newsletter-title" className="py-6">
      <Band tone="coeur" className="md:grid-cols-[1.1fr_1fr]">
        <Heart className="pointer-events-none absolute -top-12 -right-10 size-60 rotate-[18deg] text-white opacity-10" />
        <div className="relative">
          <p className="eyebrow">{t('eyebrow')}</p>
          <h2 id="newsletter-title" className="mt-3 text-title">
            {t('title')}
          </h2>
          <p className="mt-3">{t('body')}</p>
        </div>
        <div className="relative">
          <Suspense fallback={<div className="h-24" />}>
            <NewsletterForm />
          </Suspense>
        </div>
      </Band>
    </section>
  );
}
