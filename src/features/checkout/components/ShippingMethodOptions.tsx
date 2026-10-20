import { useLocale, useTranslations } from 'use-intl';
import type { Quote, ShippingMethod } from '@/features/cart';
import { capitalize, formatWeekdayDate } from '@/shared/lib/dates';
import { formatChf } from '@/shared/lib/money';
import { ChoiceCard } from '@/shared/ui';

type ShippingMethodOptionsProps = {
  methods: readonly ShippingMethod[];
  quote: Quote | undefined;
  value: string;
  onChange: (methodId: string) => void;
};

/** One card per La Poste method, priced for this cart by the API ("Offerte" or the price). */
export function ShippingMethodOptions({
  methods,
  quote,
  value,
  onChange,
}: ShippingMethodOptionsProps) {
  const t = useTranslations('checkout');
  const locale = useLocale();
  const paid = methods.filter((method) => method.freeShippingThreshold !== null);

  return (
    <div className="flex flex-col gap-3">
      {methods.map((method) => {
        const option = quote?.shippingOptions.find((candidate) => candidate.methodId === method.id);
        const price = option?.price ?? method.price;
        const day = option ? capitalize(formatWeekdayDate(option.estimatedDelivery, locale)) : null;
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
            description={
              method.minDeliveryDays === 1 && day && method.code !== 'POST_PICKUP'
                ? t('deliveredOn', { day })
                : method.description
            }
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
              .map(
                (method) =>
                  `${method.name?.replace(/^La Poste /, '') ?? ''} ${formatChf(method.price)}`,
              )
              .join(', '),
          })}
        </p>
      )}
    </div>
  );
}
