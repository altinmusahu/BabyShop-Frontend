import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { shippingPrice, shortMethodName, type ShippingMethod } from '@/features/cart';
import { paths } from '@/shared/i18n/paths';
import { formatChf } from '@/shared/lib/money';
import { Callout, ChoiceCard } from '@/shared/ui';

type ShippingMethodOptionsProps = {
  methods: readonly ShippingMethod[];
  /** The cart's subtotal: a method can be free from a certain amount. */
  subtotal: number;
  value: string;
  onChange: (methodId: string) => void;
};

/** One card per La Poste method, priced for this cart ("Offerte" or the price). */
export function ShippingMethodOptions({
  methods,
  subtotal,
  value,
  onChange,
}: ShippingMethodOptionsProps) {
  const t = useTranslations('checkout');
  const paid = methods.filter((method) => method.freeShippingThreshold !== null);

  return (
    <div className="flex flex-col gap-3">
      {methods.map((method) => {
        const price = shippingPrice(method, subtotal);
        return (
          <ChoiceCard
            key={method.id}
            name="shipping-method"
            value={method.id}
            checked={value === method.id}
            onChange={() => {
              onChange(method.id);
            }}
            title={method.name}
            description={method.description}
            aside={
              <span
                className={
                  price === 0 ? 'font-extrabold text-sapin' : 'font-extrabold tabular-nums'
                }
              >
                {price === 0 ? t('free') : formatChf(price)}
              </span>
            }
          />
        );
      })}
      {paid.length > 0 && paid[0]?.freeShippingThreshold && (
        <p className="text-small text-encre/70">
          {t('belowThreshold', {
            amount: formatChf(paid[0].freeShippingThreshold),
            prices: paid
              .map((method) => `${shortMethodName(method.name ?? '')} ${formatChf(method.price)}`)
              .join(', '),
          })}
        </p>
      )}
    </div>
  );
}

/** The API offers no method for this country: say so instead of leaving the card empty. */
export function NoShippingMethods() {
  const t = useTranslations('checkout');
  const locale = useLocale();

  return (
    <Callout tint="peche" withHeart={false} role="status">
      {t.rich('noMethods', {
        contact: (chunks) => (
          <Link to={paths.contact(locale)} className="link">
            {chunks}
          </Link>
        ),
      })}
    </Callout>
  );
}
