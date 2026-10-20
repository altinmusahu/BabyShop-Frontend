import { Controller, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { Field, Input, Select } from '@/shared/ui';
import type { ShippingValues } from '../schemas/checkoutSchemas';

type AddressFieldsProps = {
  prefix: 'address' | 'billing';
  register: UseFormRegister<ShippingValues>;
  control: Control<ShippingValues>;
  errors: FieldErrors<ShippingValues>['address'];
  /** Recipient's name: always for billing; for delivery only to the maternity or another person. */
  withName: boolean;
  /** The maternity ward's name. */
  withCompany: boolean;
};

/** Street, complement, NPA, locality and country, in the Swiss order. */
export function AddressFields({
  prefix,
  register,
  control,
  errors,
  withName,
  withCompany,
}: AddressFieldsProps) {
  const t = useTranslations('checkout');

  return (
    <div className="grid gap-5 sm:grid-cols-6">
      {withCompany && (
        <Field
          label={t('maternityName')}
          error={errors?.company?.message}
          className="sm:col-span-6"
        >
          {(field) => (
            <Input
              {...field}
              {...register(`${prefix}.company`)}
              placeholder={t('maternityPlaceholder')}
            />
          )}
        </Field>
      )}
      {withName && (
        <>
          <Field
            label={t('firstName')}
            error={errors?.firstName?.message}
            className="sm:col-span-3"
          >
            {(field) => (
              <Input {...field} {...register(`${prefix}.firstName`)} autoComplete="given-name" />
            )}
          </Field>
          <Field label={t('lastName')} error={errors?.lastName?.message} className="sm:col-span-3">
            {(field) => (
              <Input {...field} {...register(`${prefix}.lastName`)} autoComplete="family-name" />
            )}
          </Field>
        </>
      )}
      <Field label={t('street')} error={errors?.streetLine?.message} className="sm:col-span-4">
        {(field) => (
          <Input {...field} {...register(`${prefix}.streetLine`)} autoComplete="address-line1" />
        )}
      </Field>
      <Field label={t('complement')} error={errors?.complement?.message} className="sm:col-span-2">
        {(field) => (
          <Input
            {...field}
            {...register(`${prefix}.complement`)}
            autoComplete="address-line2"
            placeholder={t('complementPlaceholder')}
          />
        )}
      </Field>
      <Field label={t('postalCode')} error={errors?.postalCode?.message} className="sm:col-span-2">
        {(field) => (
          <Input
            {...field}
            {...register(`${prefix}.postalCode`)}
            inputMode="numeric"
            maxLength={4}
            autoComplete="postal-code"
          />
        )}
      </Field>
      <Field label={t('city')} error={errors?.city?.message} className="sm:col-span-2">
        {(field) => (
          <Input {...field} {...register(`${prefix}.city`)} autoComplete="address-level2" />
        )}
      </Field>
      <Field label={t('country')} className="sm:col-span-2">
        {(field) => (
          <Controller
            control={control}
            name={`${prefix}.countryCode`}
            render={({ field: { value, onChange } }) => (
              <Select
                value={value}
                onValueChange={onChange}
                options={[
                  { value: 'CH', label: t('switzerland') },
                  { value: 'LI', label: t('liechtenstein') },
                ]}
                triggerProps={field}
              />
            )}
          />
        )}
      </Field>
    </div>
  );
}
