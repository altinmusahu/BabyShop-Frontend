import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { Button, Callout, CheckIcon, Field, PasswordInput } from '@/shared/ui';
import { useResetPassword } from '../api/mutations';
import { resetPasswordSchema, type ResetPasswordValues } from '../schemas/authSchemas';

/** Step 3, from the e-mail link: the new password twice, then signed in. */
export function ResetPasswordForm({ token, onDone }: { token: string; onDone: () => void }) {
  const t = useTranslations('auth');
  const tErrors = useTranslations('errors');
  const reset = useResetPassword();
  const { register, handleSubmit, formState, control } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirm: '' },
  });
  const [password, confirm] = useWatch({ control, name: ['password', 'confirm'] });
  const matches = password.length > 0 && password === confirm;

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        void handleSubmit((values) => {
          reset.mutate({ token, password: values.password }, { onSuccess: onDone });
        })(event);
      }}
    >
      <Field
        label={t('newPassword')}
        hint={t('minLength')}
        error={formState.errors.password?.message}
      >
        {(control) => (
          <PasswordInput {...control} {...register('password')} autoComplete="new-password" />
        )}
      </Field>
      <Field label={t('confirmPassword')} error={formState.errors.confirm?.message}>
        {(control) => (
          <PasswordInput {...control} {...register('confirm')} autoComplete="new-password" />
        )}
      </Field>
      {matches && (
        <p role="status" className="flex items-center gap-1.5 px-1 text-small font-bold text-sapin">
          <CheckIcon className="size-4" />
          {t('passwordsMatch')}
        </p>
      )}
      {reset.isError && (
        <Callout tint="peche" withHeart={false} role="alert">
          {userMessage(reset.error, tErrors)}
        </Callout>
      )}
      <Button type="submit" size="lg" loading={reset.isPending}>
        {t('saveAndSignIn')}
      </Button>
    </form>
  );
}
