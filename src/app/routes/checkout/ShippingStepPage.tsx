import { useTranslations } from 'use-intl';
import { ShippingForm } from '@/features/checkout';
import { PageMeta } from '../PageMeta';

/** Checkout step: the heading, then the step's form (the summary sits in the layout). */
export function ShippingStepPage() {
  const t = useTranslations('checkout');

  return (
    <div className="flex flex-col gap-6">
      <PageMeta title={t('metaTitle')} />
      <meta name="robots" content="noindex" />
      <h1 className="text-title">{t('shippingTitle')}</h1>
      <ShippingForm />
    </div>
  );
}
