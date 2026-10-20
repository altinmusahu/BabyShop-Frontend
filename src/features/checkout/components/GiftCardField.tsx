import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import type { UseFormRegisterReturn } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { formatChf } from '@/shared/lib/money';
import { Button, Input } from '@/shared/ui';
import { voucherQuery } from '../api/placeOrder';

/** The gift card code, with its balance checked before paying. */
export function GiftCardField({
  field,
  value,
}: {
  field: UseFormRegisterReturn<'giftCardCode'>;
  value: string;
}) {
  const t = useTranslations('checkout');
  const [checked, setChecked] = useState('');
  const voucher = useQuery({ ...voucherQuery(checked), enabled: checked !== '' });

  return (
    <span className="flex flex-col gap-2">
      <label htmlFor="gift-card-code" className="font-bold">
        {t('giftCardCode')}
      </label>
      <span className="flex gap-2">
        <Input
          id="gift-card-code"
          {...field}
          autoComplete="off"
          placeholder="CADEAU-…"
          className="min-h-11"
        />
        <Button
          variant="ghost"
          className="min-h-11"
          loading={voucher.isFetching}
          onClick={() => {
            setChecked(value.trim().toUpperCase());
          }}
        >
          {t('checkBalance')}
        </Button>
      </span>
      {voucher.data && (
        <span role="status" className="font-bold text-sapin">
          {t('balance', { amount: formatChf(voucher.data.balance) })}
        </span>
      )}
      {voucher.isError && (
        <span role="alert" className="font-bold">
          {t('giftCardUnknown')}
        </span>
      )}
    </span>
  );
}
