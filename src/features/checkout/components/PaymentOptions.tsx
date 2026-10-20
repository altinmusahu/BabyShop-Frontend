import type { ReactNode } from 'react';
import { useWatch, type Control, type UseFormRegister } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { ChoiceCard } from '@/shared/ui';
import type { PaymentMethod } from '../lib/checkoutDraft';
import type { PaymentValues } from '../schemas/checkoutSchemas';
import { GiftCardField } from './GiftCardField';

const chip = 'rounded-full border-2 border-line bg-white px-2.5 py-0.5 text-small font-extrabold';

const logos: Record<PaymentMethod, ReactNode> = {
  Twint: (
    <span className="rounded-age bg-encre px-3 py-1.5 text-small font-extrabold text-white">
      TWINT
    </span>
  ),
  ApplePay: <span className={chip}>Pay</span>,
  Card: (
    <span className="flex gap-1.5">
      <span className={chip}>VISA</span>
      <span className={chip}>MC</span>
    </span>
  ),
  PostFinance: <span className={chip}>PostFinance</span>,
  Invoice: <span className={chip}>Facture</span>,
  GiftCard: <span className={chip}>Cadeau</span>,
};

type PaymentOptionsProps = {
  methods: readonly PaymentMethod[];
  register: UseFormRegister<PaymentValues>;
  control: Control<PaymentValues>;
};

/** TWINT first, then the other ways to pay, each explained once it is chosen. */
export function PaymentOptions({ methods, register, control }: PaymentOptionsProps) {
  const t = useTranslations('checkout');
  const [method, code] = useWatch({ control, name: ['method', 'giftCardCode'] });

  return (
    <div role="radiogroup" aria-labelledby="payment-title" className="flex flex-col gap-3">
      {methods.map((value) => (
        <ChoiceCard
          key={value}
          {...register('method')}
          value={value}
          checked={method === value}
          title={t(`methods.${value}.title`)}
          description={t(`methods.${value}.body`)}
          aside={logos[value]}
          details={
            value === 'GiftCard' ? (
              <GiftCardField field={register('giftCardCode')} value={code} />
            ) : (
              t(`methods.${value}.details`)
            )
          }
        />
      ))}
    </div>
  );
}
