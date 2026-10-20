import { useId, useState } from 'react';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { Button, CheckIcon, Input } from '@/shared/ui';
import { useApplyCoupon, useRemoveCoupon } from '../api/mutations';

type CouponFormProps = { cartId: string; appliedCode: string | null | undefined };

/** "Code promo ou carte cadeau": applied codes show with a way to remove them. */
export function CouponForm({ cartId, appliedCode }: CouponFormProps) {
  const t = useTranslations('cart');
  const tErrors = useTranslations('errors');
  const id = useId();
  const [code, setCode] = useState('');
  const apply = useApplyCoupon();
  const remove = useRemoveCoupon();

  if (appliedCode) {
    return (
      <p className="flex items-center justify-between gap-3 rounded-full bg-tint-menthe px-4 py-2.5 text-ui font-extrabold text-sapin">
        <span className="flex items-center gap-2">
          <CheckIcon className="size-4" />
          {t('couponApplied', { code: appliedCode })}
        </span>
        <button
          type="button"
          className="link text-small"
          onClick={() => {
            remove.mutate({ cartId });
          }}
        >
          {t('couponRemove')}
        </button>
      </p>
    );
  }

  const error = apply.isError ? userMessage(apply.error, tErrors) : undefined;

  return (
    <form
      noValidate
      className="flex flex-col gap-1.5"
      onSubmit={(event) => {
        event.preventDefault();
        if (!code.trim()) return;
        apply.mutate(
          { cartId, code: code.trim() },
          {
            onSuccess: () => {
              setCode('');
            },
          },
        );
      }}
    >
      <label htmlFor={id} className="sr-only">
        {t('couponLabel')}
      </label>
      <div className="flex gap-2">
        <Input
          id={id}
          value={code}
          onChange={(event) => {
            setCode(event.target.value);
          }}
          placeholder={t('couponPlaceholder')}
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="min-h-11 text-ui"
        />
        <Button
          type="submit"
          loading={apply.isPending}
          className="min-h-11 bg-encre shadow-none [--edge:transparent]"
        >
          {t('couponApply')}
        </Button>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="px-1 text-small font-bold">
          {error}
        </p>
      )}
    </form>
  );
}
