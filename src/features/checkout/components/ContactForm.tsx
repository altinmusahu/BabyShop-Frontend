import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { SocialButtons, useCurrentUser, type User } from '@/features/auth';
import { paths } from '@/shared/i18n/paths';
import { formatSwissPhone } from '@/shared/lib/address';
import { Card, Checkbox, ChoiceCard, Field, Input } from '@/shared/ui';
import { StepFooter } from './StepFooter';
import { checkoutDraft } from '../lib/checkoutDraft';
import { contactSchema, type ContactOutput, type ContactValues } from '../schemas/checkoutSchemas';

const contactOf = (user: User | null): ContactValues => ({
  email: user?.email ?? '',
  firstName: user?.firstName ?? '',
  lastName: user?.lastName ?? '',
  phone: user?.phoneNumber ? formatSwissPhone(user.phoneNumber) : '',
  newsletter: false,
});

/** Step 2: guest or account, e-mail, name and an optional mobile number. */
export function ContactForm() {
  const t = useTranslations('checkout');
  const locale = useLocale();
  const navigate = useNavigate();
  const { user } = useCurrentUser();
  const { register, handleSubmit, formState, reset } = useForm<
    ContactValues,
    unknown,
    ContactOutput
  >({
    resolver: zodResolver(contactSchema),
    defaultValues: checkoutDraft.get().contact ?? contactOf(user),
  });
  const { isDirty } = formState;

  // Signed in on this page, or the profile loaded late: fill it in, unless the customer already typed.
  useEffect(() => {
    if (user && !isDirty && !checkoutDraft.get().contact) reset(contactOf(user));
  }, [user, isDirty, reset]);

  const errors = formState.errors;

  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        void handleSubmit((values) => {
          checkoutDraft.update({ contact: values });
          void navigate(paths.checkoutShipping(locale));
        })(event);
      }}
    >
      {user ? (
        <p className="rounded-card bg-tint-menthe px-5 py-4 font-bold">
          {t('signedInAs', { email: user.email })}
        </p>
      ) : (
        <>
          <div className="grid gap-3 md:grid-cols-2">
            <ChoiceCard
              name="mode"
              checked
              readOnly
              title={t('guest')}
              description={t('guestBody')}
            />
            <ChoiceCard
              name="mode"
              checked={false}
              onChange={() => {
                void navigate(paths.login(locale, paths.checkoutContact(locale)));
              }}
              title={t('haveAccount')}
              description={t('haveAccountBody')}
            />
          </div>
          <SocialButtons returnUrl={paths.checkoutContact(locale)} />
        </>
      )}
      <Card className="grid gap-5 sm:grid-cols-2">
        <Field
          label={t('email')}
          hint={t('emailHint')}
          error={errors.email?.message}
          className="sm:col-span-2"
        >
          {(control) => (
            <Input {...control} {...register('email')} type="email" autoComplete="email" />
          )}
        </Field>
        <Field label={t('firstName')} error={errors.firstName?.message}>
          {(control) => <Input {...control} {...register('firstName')} autoComplete="given-name" />}
        </Field>
        <Field label={t('lastName')} error={errors.lastName?.message}>
          {(control) => <Input {...control} {...register('lastName')} autoComplete="family-name" />}
        </Field>
        <Field
          label={t('phone')}
          hint={t('phoneHint')}
          error={errors.phone?.message}
          className="sm:col-span-2"
        >
          {(control) => (
            <Input
              {...control}
              {...register('phone')}
              type="tel"
              autoComplete="tel"
              placeholder="+41 79 000 00 00"
            />
          )}
        </Field>
        <Checkbox
          id="checkout-newsletter"
          {...register('newsletter')}
          label={t('newsletter')}
          className="sm:col-span-2"
        />
      </Card>
      <StepFooter
        backHref={paths.cart(locale)}
        backLabel={t('backToCart')}
        submitLabel={t('toShipping')}
      />
    </form>
  );
}
