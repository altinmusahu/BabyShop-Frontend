import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { useCartId, useCartQuote, useSetGiftWrap, useShippingMethods } from '@/features/cart';
import { paths } from '@/shared/i18n/paths';
import { Card, CardTitle, Checkbox, Skeleton } from '@/shared/ui';
import { StepFooter } from './StepFooter';
import { blankAddress, checkoutDraft } from '../lib/checkoutDraft';
import {
  shippingSchema,
  type ShippingOutput,
  type ShippingValues,
} from '../schemas/checkoutSchemas';
import { AddressFields } from './AddressFields';
import { GiftOption } from './GiftOption';
import { ShippingMethodOptions } from './ShippingMethodOptions';

const MATERNITY = 'MATERNITY';
const LIECHTENSTEIN = 'LIECHTENSTEIN';

/** Step 3: where to deliver, how, and whether it is a gift. */
export function ShippingForm() {
  const t = useTranslations('checkout');
  const locale = useLocale();
  const navigate = useNavigate();
  const cartId = useCartId();
  const { data: methods = [], isPending } = useShippingMethods();
  const draft = checkoutDraft.get();
  const quote = useCartQuote(draft.selectedMethodId);
  const giftWrap = useSetGiftWrap();
  const { register, handleSubmit, control, formState, setError } = useForm<
    ShippingValues,
    unknown,
    ShippingOutput
  >({
    resolver: zodResolver(shippingSchema),
    defaultValues: {
      address: draft.shipping?.address ?? blankAddress(draft.contact),
      ...(draft.shipping?.billing
        ? { billingSame: false as const, billing: draft.shipping.billing }
        : { billingSame: true as const }),
      methodId: draft.shipping?.methodId ?? draft.selectedMethodId ?? '',
      isGift: quote.data?.giftWrap.selected ?? draft.shipping?.isGift ?? false,
      giftMessage: draft.shipping?.giftMessage ?? '',
    },
  });
  const [country, methodId, billingSame, isGift] = useWatch({
    control,
    name: ['address.countryCode', 'methodId', 'billingSame', 'isGift'],
  });
  const available = methods.filter((method) =>
    country === 'LI' ? method.code === LIECHTENSTEIN : method.code !== LIECHTENSTEIN,
  );
  const maternity = methods.find((method) => method.id === methodId)?.code === MATERNITY;

  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        void handleSubmit((values) => {
          // The maternity ward's name is needed only for deliveries to the hospital.
          if (maternity && !values.address.company) {
            setError('address.company', { message: 'required' }, { shouldFocus: true });
            return;
          }
          checkoutDraft.update({
            shipping: { ...values, billing: values.billingSame ? null : values.billing },
            selectedMethodId: values.methodId,
          });
          void navigate(paths.checkoutPayment(locale));
        })(event);
      }}
    >
      <Card className="flex flex-col gap-5">
        <CardTitle>{t('addressTitle')}</CardTitle>
        <AddressFields
          prefix="address"
          register={register}
          control={control}
          errors={formState.errors.address}
          withName={maternity}
          withCompany={maternity}
        />
        <Checkbox id="billing-same" {...register('billingSame')} label={t('billingSame')} />
        {!billingSame && (
          <fieldset className="flex flex-col gap-4 border-0 p-0">
            <legend className="mb-2 font-display text-body font-semibold">
              {t('billingTitle')}
            </legend>
            <AddressFields
              prefix="billing"
              register={register}
              control={control}
              errors={formState.errors.billing}
              withName
              withCompany={false}
            />
          </fieldset>
        )}
      </Card>

      <Card className="flex flex-col gap-5">
        <CardTitle id="method-title">{t('methodTitle')}</CardTitle>
        {isPending ? (
          <Skeleton className="h-48" />
        ) : (
          <Controller
            control={control}
            name="methodId"
            render={({ field }) => (
              <div role="radiogroup" aria-labelledby="method-title">
                <ShippingMethodOptions
                  methods={available}
                  quote={quote.data}
                  value={field.value}
                  onChange={(id) => {
                    field.onChange(id);
                    checkoutDraft.update({ selectedMethodId: id });
                  }}
                />
              </div>
            )}
          />
        )}
        {formState.errors.methodId && (
          <p role="alert" className="text-small font-bold">
            {t('chooseMethod')}
          </p>
        )}
      </Card>

      <GiftOption
        register={register}
        checked={isGift}
        price={quote.data?.giftWrap.price}
        onToggle={(enabled) => {
          if (cartId) giftWrap.mutate({ cartId, enabled });
        }}
      />

      <StepFooter
        backHref={paths.checkoutContact(locale)}
        backLabel={t('stepContact')}
        submitLabel={t('toPayment')}
      />
    </form>
  );
}
