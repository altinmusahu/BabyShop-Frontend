import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { useShippingMethods } from '@/features/cart';
import { paths } from '@/shared/i18n/paths';
import { Card } from '@/shared/ui';
import type { CheckoutDraft } from '../lib/checkoutDraft';

/** "Livraison : Sara Meier, Rue du Marché 12…" and "Mode : La Poste Priority", each with Modifier. */
export function DeliveryRecap({ draft }: { draft: CheckoutDraft }) {
  const t = useTranslations('checkout');
  const locale = useLocale();
  const { data: methods = [] } = useShippingMethods();
  const { contact, shipping } = draft;
  if (!contact || !shipping) return null;
  const method = methods.find((candidate) => candidate.id === shipping.methodId);
  const address = shipping.address;

  const rows = [
    {
      label: t('recapContact'),
      value: contact.email,
      href: paths.checkoutContact(locale),
    },
    {
      label: t('recapDelivery'),
      value: [
        `${address.firstName} ${address.lastName}`,
        address.company,
        address.streetLine,
        `${address.postalCode} ${address.city}`,
      ]
        .filter(Boolean)
        .join(', '),
      href: paths.checkoutShipping(locale),
    },
    { label: t('recapMethod'), value: method?.name ?? '', href: paths.checkoutShipping(locale) },
  ];

  return (
    <Card padding="md" className="flex flex-col divide-y-2 divide-dashed divide-line">
      {rows.map((row) => (
        <p
          key={row.label}
          className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3 first:pt-0 last:pb-0"
        >
          <span>
            <strong>{row.label}</strong> {row.value}
          </span>
          <Link to={row.href} className="link text-ui">
            {t('edit')}
            <span className="sr-only"> {row.label}</span>
          </Link>
        </p>
      ))}
    </Card>
  );
}
