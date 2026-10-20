import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { joinStreet, splitStreet } from '@/shared/lib/address';
import { Button, Callout, Field, Input } from '@/shared/ui';
import { useSaveAddress } from '../api/mutations';
import type { Address } from '../api/schemas';
import {
  addressFormSchema,
  type AddressFormOutput,
  type AddressFormValues,
} from '../schemas/accountSchemas';

type AddressFormProps = {
  userId: string;
  /** The address being edited, or none for a new one. */
  address: Address | null;
  onDone: () => void;
};

const toValues = (address: Address | null): AddressFormValues => ({
  label: address?.label ?? '',
  firstName: address?.firstName ?? '',
  lastName: address?.lastName ?? '',
  streetLine: address ? joinStreet(address.street, address.houseNumber) : '',
  addressLine2: address?.addressLine2 ?? '',
  postalCode: address?.postalCode ?? '',
  city: address?.city ?? '',
  phoneNumber: address?.phoneNumber ?? '',
});

/** "Nouvelle adresse" on Soleil: a Swiss address with a name, e.g. "Chez mamie". */
export function AddressForm({ userId, address, onDone }: AddressFormProps) {
  const t = useTranslations('account');
  const tErrors = useTranslations('errors');
  const save = useSaveAddress(userId);
  const { register, handleSubmit, formState } = useForm<
    AddressFormValues,
    unknown,
    AddressFormOutput
  >({
    resolver: zodResolver(addressFormSchema),
    defaultValues: toValues(address),
  });
  const errors = formState.errors;

  return (
    <section aria-labelledby="address-form" className="rounded-card bg-tint-soleil p-6 sm:p-8">
      <h2 id="address-form" className="mb-5 text-heading font-medium">
        {address ? t('editAddress') : t('newAddress')}
      </h2>
      <form
        noValidate
        className="grid gap-5 sm:grid-cols-6"
        onSubmit={(event) => {
          void handleSubmit((values) => {
            const { streetLine, ...rest } = values;
            save.mutate(
              {
                id: address?.id ?? null,
                address: {
                  ...rest,
                  ...splitStreet(streetLine),
                  label: rest.label || null,
                  addressLine2: rest.addressLine2 || null,
                  phoneNumber: rest.phoneNumber || null,
                  company: address?.company ?? null,
                  countryCode: 'CH',
                },
              },
              { onSuccess: onDone },
            );
          })(event);
        }}
      >
        <Field label={t('addressLabel')} className="sm:col-span-6" error={errors.label?.message}>
          {(control) => (
            <Input {...control} {...register('label')} placeholder={t('addressLabelPlaceholder')} />
          )}
        </Field>
        <Field label={t('firstName')} className="sm:col-span-3" error={errors.firstName?.message}>
          {(control) => <Input {...control} {...register('firstName')} autoComplete="given-name" />}
        </Field>
        <Field label={t('lastName')} className="sm:col-span-3" error={errors.lastName?.message}>
          {(control) => <Input {...control} {...register('lastName')} autoComplete="family-name" />}
        </Field>
        <Field label={t('street')} className="sm:col-span-4" error={errors.streetLine?.message}>
          {(control) => (
            <Input {...control} {...register('streetLine')} autoComplete="street-address" />
          )}
        </Field>
        <Field
          label={t('complement')}
          className="sm:col-span-2"
          error={errors.addressLine2?.message}
        >
          {(control) => (
            <Input {...control} {...register('addressLine2')} autoComplete="address-line2" />
          )}
        </Field>
        <Field label={t('postalCode')} className="sm:col-span-2" error={errors.postalCode?.message}>
          {(control) => (
            <Input
              {...control}
              {...register('postalCode')}
              inputMode="numeric"
              autoComplete="postal-code"
              maxLength={4}
            />
          )}
        </Field>
        <Field label={t('city')} className="sm:col-span-4" error={errors.city?.message}>
          {(control) => <Input {...control} {...register('city')} autoComplete="address-level2" />}
        </Field>
        <Field
          label={t('phoneOptional')}
          className="sm:col-span-6"
          error={errors.phoneNumber?.message}
        >
          {(control) => (
            <Input
              {...control}
              {...register('phoneNumber')}
              type="tel"
              autoComplete="tel"
              placeholder="+41 79 000 00 00"
            />
          )}
        </Field>
        {save.isError && (
          <Callout tint="peche" withHeart={false} role="alert" className="sm:col-span-6">
            {userMessage(save.error, tErrors)}
          </Callout>
        )}
        <div className="flex flex-wrap justify-end gap-3 sm:col-span-6">
          <Button variant="ghost" onClick={onDone}>
            {t('cancel')}
          </Button>
          <Button type="submit" loading={save.isPending}>
            {t('saveAddress')}
          </Button>
        </div>
      </form>
    </section>
  );
}
