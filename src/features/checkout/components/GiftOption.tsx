import type { UseFormRegister } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { formatChf } from '@/shared/lib/money';
import { Checkbox, Field, Textarea } from '@/shared/ui';
import type { ShippingValues } from '../schemas/checkoutSchemas';

type GiftOptionProps = {
  register: UseFormRegister<ShippingValues>;
  checked: boolean;
  price: number | undefined;
  onToggle: (checked: boolean) => void;
};

/** "C'est un cadeau": wrapping, a hand-written card, and no prices on the delivery note. */
export function GiftOption({ register, checked, price, onToggle }: GiftOptionProps) {
  const t = useTranslations('checkout');
  const field = register('isGift');

  return (
    <div className="flex flex-col gap-4 rounded-card bg-tint-coeur p-6 sm:p-8">
      <Checkbox
        id="checkout-gift"
        {...field}
        onChange={(event) => {
          void field.onChange(event);
          onToggle(event.target.checked);
        }}
        label={
          <span className="font-extrabold">
            {t('giftLabel', { price: price === undefined ? '' : formatChf(price) })}
          </span>
        }
      />
      {checked && (
        <Field label={t('giftMessage')} hint={t('giftMessageHint')}>
          {(control) => <Textarea {...control} {...register('giftMessage')} maxLength={300} />}
        </Field>
      )}
    </div>
  );
}
