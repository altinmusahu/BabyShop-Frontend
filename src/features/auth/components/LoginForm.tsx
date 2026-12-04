import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { paths } from '@/shared/i18n/paths';
import { Button, Callout, Checkbox, Field, Input, PasswordInput } from '@/shared/ui';
import { useLogin } from '../api/mutations';
import { loginSchema, type LoginValues } from '../schemas/authSchemas';
import { SocialButtons } from './SocialButtons';

type LoginFormProps = {
  /** Where to go once signed in. */
  returnTo: string;
  onSignedIn: () => void;
};

/** E-mail and password (or Google / Apple), "Rester connectée", forgotten password. */
export function LoginForm({ returnTo, onSignedIn }: LoginFormProps) {
  const t = useTranslations('auth');
  const tErrors = useTranslations('errors');
  const locale = useLocale();
  const login = useLogin();
  const { register, handleSubmit, formState } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', remember: true },
  });

  return (
    <div className="flex flex-col gap-6">
      <SocialButtons returnUrl={returnTo} onSignedIn={onSignedIn} />
      <p className="flex items-center gap-4 text-small font-bold text-encre/70 before:h-0.5 before:flex-1 before:bg-line after:h-0.5 after:flex-1 after:bg-line">
        {t('orWithEmail')}
      </p>
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          void handleSubmit((values) => {
            login.mutate(values, { onSuccess: onSignedIn });
          })(event);
        }}
      >
        <Field label={t('email')} error={formState.errors.email?.message}>
          {(control) => (
            <Input {...control} {...register('email')} type="email" autoComplete="email" />
          )}
        </Field>
        <Field
          label={t('password')}
          error={formState.errors.password?.message}
          labelAside={
            <Link to={paths.forgotPassword(locale)} className="link text-small">
              {t('forgotLink')}
            </Link>
          }
        >
          {(control) => (
            <PasswordInput {...control} {...register('password')} autoComplete="current-password" />
          )}
        </Field>
        <Checkbox id="login-remember" {...register('remember')} label={t('remember')} />
        {login.isError && (
          <Callout tint="peche" withHeart={false} role="alert">
            {userMessage(login.error, tErrors)}
          </Callout>
        )}
        <Button type="submit" size="lg" loading={login.isPending}>
          {t('signIn')}
        </Button>
      </form>
    </div>
  );
}
