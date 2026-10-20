import { useLocale, useTranslations } from 'use-intl';
import { paths } from '@/shared/i18n/paths';
import { StepPills, type StepState } from '@/shared/ui';

export type CheckoutStep = 'contact' | 'shipping' | 'payment';
const order: CheckoutStep[] = ['contact', 'shipping', 'payment'];

/** `✓ Panier · 2 Coordonnées · 3 Livraison · 4 Paiement`: done steps link back. */
export function CheckoutSteps({ current }: { current: CheckoutStep }) {
  const t = useTranslations('checkout');
  const locale = useLocale();
  const index = order.indexOf(current);
  const state = (step: CheckoutStep): StepState => {
    const position = order.indexOf(step);
    return position < index ? 'done' : position === index ? 'current' : 'todo';
  };

  return (
    <StepPills
      label={t('stepsLabel')}
      steps={[
        { label: t('stepCart'), state: 'done', href: paths.cart(locale) },
        { label: t('stepContact'), state: state('contact'), href: paths.checkoutContact(locale) },
        {
          label: t('stepShipping'),
          state: state('shipping'),
          href: paths.checkoutShipping(locale),
        },
        { label: t('stepPayment'), state: state('payment') },
      ]}
    />
  );
}
