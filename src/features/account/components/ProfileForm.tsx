import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import type { User } from '@/features/auth';
import { userMessage } from '@/shared/api/errors';
import { locales } from '@/shared/i18n/config';
import { formatSwissPhone } from '@/shared/lib/address';
import { Button, Card, CardTitle, Field, Input, Select, useToast } from '@/shared/ui';
import { useUpdateProfile } from '../api/mutations';
import {
  profileFormSchema,
  type ProfileFormOutput,
  type ProfileFormValues,
} from '../schemas/accountSchemas';

const languageNames = { fr: 'Français', de: 'Deutsch', it: 'Italiano', en: 'English' } as const;
const isLocale = (value: string): value is ProfileFormValues['preferredLanguage'] =>
  locales.some((locale) => locale === value);

/** "Informations personnelles": name, phone, the language of e-mails. The e-mail is read-only. */
export function ProfileForm({ user }: { user: User }) {
  const t = useTranslations('account');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const update = useUpdateProfile();
  const { register, handleSubmit, formState, control } = useForm<
    ProfileFormValues,
    unknown,
    ProfileFormOutput
  >({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber ? formatSwissPhone(user.phoneNumber) : '',
      preferredLanguage: isLocale(user.preferredLanguage) ? user.preferredLanguage : 'fr',
    },
  });
  const errors = formState.errors;

  return (
    <Card>
      <CardTitle id="profile-title">{t('personalTitle')}</CardTitle>
      <form
        noValidate
        aria-labelledby="profile-title"
        className="mt-5 grid gap-5 sm:grid-cols-2"
        onSubmit={(event) => {
          void handleSubmit((values) => {
            update.mutate(
              { ...values, phoneNumber: values.phoneNumber || null },
              {
                onSuccess: () => {
                  toast(t('profileSaved'));
                },
                onError: (error) => {
                  toast(userMessage(error, tErrors));
                },
              },
            );
          })(event);
        }}
      >
        <Field label={t('firstName')} error={errors.firstName?.message}>
          {(field) => <Input {...field} {...register('firstName')} autoComplete="given-name" />}
        </Field>
        <Field label={t('lastName')} error={errors.lastName?.message}>
          {(field) => <Input {...field} {...register('lastName')} autoComplete="family-name" />}
        </Field>
        <Field label={t('email')} hint={t('emailReadOnly')}>
          {(field) => <Input {...field} value={user.email} readOnly className="bg-lilas" />}
        </Field>
        <Field label={t('phone')} error={errors.phoneNumber?.message}>
          {(field) => (
            <Input {...field} {...register('phoneNumber')} type="tel" autoComplete="tel" />
          )}
        </Field>
        <div className="flex flex-wrap items-end gap-4 sm:col-span-2">
          <Field label={t('language')} className="min-w-56 flex-1">
            {(field) => (
              <Controller
                control={control}
                name="preferredLanguage"
                render={({ field: { value, onChange } }) => (
                  <Select
                    value={value}
                    onValueChange={onChange}
                    options={locales.map((locale) => ({
                      value: locale,
                      label: languageNames[locale],
                    }))}
                    triggerProps={field}
                  />
                )}
              />
            )}
          </Field>
          <Button type="submit" loading={update.isPending}>
            {t('save')}
          </Button>
        </div>
      </form>
    </Card>
  );
}
