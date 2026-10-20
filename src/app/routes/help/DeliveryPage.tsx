import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { ShippingRatesTable, useFreeShippingThreshold } from '@/features/cart';
import { paths } from '@/shared/i18n/paths';
import { formatChf } from '@/shared/lib/money';
import { Card, CardTitle, Container } from '@/shared/ui';
import { PageMeta } from '../PageMeta';
import { PageHeading } from '../shared/PageHeading';

const steps = [
  { id: 'step1', tone: 'soleil' },
  { id: 'step2', tone: 'menthe' },
  { id: 'step3', tone: 'peche' },
] as const;

/** `/fr/aide/livraison-retours`: rates from the API, how returns work, and the conditions. */
export function DeliveryPage() {
  const t = useTranslations('delivery');
  const locale = useLocale();
  const threshold = useFreeShippingThreshold();
  const link = (to: string) => (chunks: ReactNode) => (
    <Link to={to} className="link">
      {chunks}
    </Link>
  );

  return (
    <Container className="flex flex-col gap-8 py-8 sm:py-12">
      <PageMeta title={t('metaTitle')} />
      <PageHeading
        eyebrow={t('eyebrow')}
        title={t('title')}
        lead={t('lead', {
          amount: threshold === null ? '' : formatChf(threshold).replace('.00', ''),
        })}
      />
      <ShippingRatesTable />
      <p className="text-small text-encre/75">{t('note')}</p>
      <section
        id="retours"
        aria-labelledby="returns-title"
        className="flex scroll-mt-28 flex-col gap-6 pt-4"
      >
        <h2 id="returns-title" className="text-title">
          {t('returnsTitle')}
        </h2>
        <ol className="grid gap-5 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.id}>
              <Card tone={step.tone} className="flex h-full flex-col gap-3">
                <span
                  aria-hidden="true"
                  className="grid size-11 place-items-center rounded-full bg-white font-display text-heading font-semibold"
                >
                  {index + 1}
                </span>
                <CardTitle>{t(`${step.id}Title`)}</CardTitle>
                <p className="text-encre/80">
                  {t.rich(`${step.id}Body`, {
                    orders: link(paths.orders(locale)),
                    online: link(paths.returns(locale)),
                  })}
                </p>
              </Card>
            </li>
          ))}
        </ol>
        <Card tone="ciel">
          <CardTitle>{t('conditionsTitle')}</CardTitle>
          <p className="mt-2 text-encre/80">
            {t.rich('conditionsBody', { link: link(paths.legal(locale, 'cgv')) })}
          </p>
        </Card>
      </section>
    </Container>
  );
}
