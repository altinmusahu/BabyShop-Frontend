import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { paths } from '@/shared/i18n/paths';
import { Button, Callout, Checkbox, ChoiceCard, Field, Input, PasswordInput } from '@/shared/ui';
import { useRegister } from '../api/mutations';
import {
  registerSchema,
  stages,
  type RegisterOutput,
  type RegisterValues,
} from '../schemas/authSchemas';
import { PasswordStrength } from './PasswordStrength';

/** Name, e-mail, password, and where the family is (expecting, born, a gift) for fitting advice. */
export function RegisterForm({ onRegistered }: { onRegistered: () => void }) {
  const t = useTranslations('auth');
  const tErrors = useTranslations('errors');
  const locale = useLocale();
  const signUp = useRegister();
  const { register, handleSubmit, formState, control } = useForm<
    RegisterValues,
    unknown,
    RegisterOutput
  >({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      stage: 'expecting',
      childDate: '',
      marketingConsent: false,
    },
  });
  const [password, stage] = useWatch({ control, name: ['password', 'stage'] });
  const errors = formState.errors;

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        void handleSubmit((values) => {
          signUp.mutate(
            {
              ...values,
              child:
                values.stage === 'gift'
                  ? null
                  : values.stage === 'expecting'
                    ? { dueDate: values.childDate, birthDate: null }
                    : { dueDate: null, birthDate: values.childDate },
            },
            { onSuccess: onRegistered },
          );
        })(event);
      }}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t('firstName')} error={errors.firstName?.message}>
          {(control) => <Input {...control} {...register('firstName')} autoComplete="given-name" />}
        </Field>
        <Field label={t('lastName')} error={errors.lastName?.message}>
          {(control) => <Input {...control} {...register('lastName')} autoComplete="family-name" />}
        </Field>
      </div>
      <Field label={t('email')} error={errors.email?.message}>
        {(control) => (
          <Input {...control} {...register('email')} type="email" autoComplete="email" />
        )}
      </Field>
      <Field label={t('password')} error={errors.password?.message}>
        {(control) => (
          <>
            <PasswordInput {...control} {...register('password')} autoComplete="new-password" />
            <PasswordStrength password={password} id="password-strength" />
          </>
        )}
      </Field>

      <fieldset className="flex flex-col gap-3 border-0 p-0">
        <legend className="mb-3 px-1 text-ui font-bold">
          {t('stageQuestion')} <span className="font-normal text-encre/70">{t('stageWhy')}</span>
        </legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {stages.map((value) => (
            <ChoiceCard
              key={value}
              {...register('stage')}
              value={value}
              checked={stage === value}
              title={t(`stage.${value}`)}
              compact
            />
          ))}
        </div>
      </fieldset>
      {stage !== 'gift' && (
        <Field
          label={stage === 'expecting' ? t('dueDate') : t('birthDate')}
          hint={t('dateHint')}
          error={errors.childDate?.message}
        >
          {(control) => (
            <Input
              {...control}
              {...register('childDate')}
              inputMode="numeric"
              placeholder="14.02.2027"
            />
          )}
        </Field>
      )}

      <Checkbox id="register-marketing" {...register('marketingConsent')} label={t('marketing')} />
      {signUp.isError && (
        <Callout tint="peche" withHeart={false} role="alert">
          {userMessage(signUp.error, tErrors)}
        </Callout>
      )}
      <Button type="submit" size="lg" loading={signUp.isPending}>
        {t('createAccount')}
      </Button>
      <p className="text-center text-small text-encre/70">
        {t.rich('termsNote', {
          terms: (chunks) => (
            <Link to={paths.legal(locale, 'cgv')} className="link font-bold">
              {chunks}
            </Link>
          ),
          privacy: (chunks) => (
            <Link to={paths.legal(locale, 'confidentialite')} className="link font-bold">
              {chunks}
            </Link>
          ),
        })}
      </p>
    </form>
  );
}
