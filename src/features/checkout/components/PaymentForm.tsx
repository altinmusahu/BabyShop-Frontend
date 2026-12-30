import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { useCartId, useCartTotals } from '@/features/cart';
import { userMessage } from '@/shared/api/errors';
import { paths } from '@/shared/i18n/paths';
import { formatChf } from '@/shared/lib/money';
import { ArrowIcon, Button, Callout, Card, CardTitle, Checkbox } from '@/shared/ui';
import { usePlaceOrder } from '../api/placeOrder';
import { useCheckoutDraft } from '../hooks/useCheckoutDraft';
import { checkoutDraft, paymentMethods } from '../lib/checkoutDraft';
import { paymentSchema, type PaymentOutput, type PaymentValues } from '../schemas/checkoutSchemas';
import { DeliveryRecap } from './DeliveryRecap';
import { PaymentOptions } from './PaymentOptions';

/** Apple Pay only shows where Safari can pay with it. */
const canApplePay = () => typeof window !== 'undefined' && 'ApplePaySession' in window;

/** Step 4: recap, how to pay, the terms, and "Payer CHF 100.98". */
export function PaymentForm() {
  const t = useTranslations('checkout');
  const tErrors = useTranslations('errors');
  const locale = useLocale();
  const navigate = useNavigate();
  const draft = useCheckoutDraft();
  const cartId = useCartId();
  const totals = useCartTotals(draft.shipping?.methodId ?? null);
  const place = usePlaceOrder();
  const methods = paymentMethods.filter((method) => method !== 'ApplePay' || canApplePay());
  const { register, handleSubmit, control, formState } = useForm<
    PaymentValues,
    unknown,
    PaymentOutput
  >({
    resolver: zodResolver(paymentSchema),
    defaultValues: { method: draft.paymentMethod ?? 'Twint', giftCardCode: '', terms: false },
  });
  // Without its delivery price the amount would be wrong: the button then says "Payer" alone.
  const total = totals?.shipping ? formatChf(totals.total) : '';

  return (
    <form
      noValidate
      className="flex flex-col gap-6 pb-24 lg:pb-0"
      onSubmit={(event) => {
        void handleSubmit((values) => {
          if (!cartId) return;
          checkoutDraft.update({ paymentMethod: values.method });
          place.mutate(
            { cartId, method: values.method, giftCardCode: values.giftCardCode || null },
            {
              onSuccess: ({ orderId, redirectUrl, unpaid }) => {
                if (redirectUrl) return;
                const next = paths.confirmation(locale, orderId, unpaid ? 'echec' : undefined);
                void navigate(next, { replace: true });
              },
            },
          );
        })(event);
      }}
    >
      <DeliveryRecap draft={draft} />
      <Card className="flex flex-col gap-5">
        <CardTitle id="payment-title">{t('paymentTitle')}</CardTitle>
        <PaymentOptions methods={methods} register={register} control={control} />
      </Card>
      <Checkbox
        id="checkout-terms"
        {...register('terms')}
        error={formState.errors.terms ? t('termsRequired') : undefined}
        label={t.rich('terms', {
          terms: (chunks) => (
            <Link to={paths.legal(locale, 'cgv')} target="_blank" className="link">
              {chunks}
            </Link>
          ),
          privacy: (chunks) => (
            <Link to={paths.legal(locale, 'confidentialite')} target="_blank" className="link">
              {chunks}
            </Link>
          ),
        })}
      />
      {place.isError && (
        <Callout tint="peche" withHeart={false} role="alert">
          {userMessage(place.error, tErrors)}
        </Callout>
      )}
      <div className="flex flex-wrap-reverse items-center justify-between gap-4">
        <Link to={paths.checkoutShipping(locale)} className="inline-flex link items-center gap-1.5">
          <ArrowIcon direction="left" />
          {t('stepShipping')}
        </Link>
        <div className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-line bg-papier p-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:static lg:border-0 lg:bg-transparent lg:p-0">
          <Button type="submit" size="lg" loading={place.isPending} className="w-full lg:w-auto">
            {t('pay', { amount: total })}
          </Button>
        </div>
      </div>
      <p className="text-center text-small text-encre/70 lg:text-right">{t('encrypted')}</p>
    </form>
  );
}
