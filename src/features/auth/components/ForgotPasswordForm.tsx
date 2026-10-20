import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { Button, Callout, Field, Input } from '@/shared/ui';
import { useForgotPassword } from '../api/mutations';
import { forgotPasswordSchema, type ForgotPasswordValues } from '../schemas/authSchemas';

/** Step 1: the account's e-mail. `onSent` receives it for the "check your inbox" step. */
export function ForgotPasswordForm({ onSent }: { onSent: (email: string) => void }) {
  const t = useTranslations('auth');
  const tErrors = useTranslations('errors');
  const forgot = useForgotPassword();
  const { register, handleSubmit, formState } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        void handleSubmit((values) => {
          forgot.mutate(values, {
            onSuccess: () => {
              onSent(values.email);
            },
          });
        })(event);
      }}
    >
      <Field label={t('email')} error={formState.errors.email?.message}>
        {(control) => (
          <Input {...control} {...register('email')} type="email" autoComplete="email" />
        )}
      </Field>
      {forgot.isError && (
        <Callout tint="peche" withHeart={false} role="alert">
          {userMessage(forgot.error, tErrors)}
        </Callout>
      )}
      <Button type="submit" size="lg" loading={forgot.isPending}>
        {t('sendLink')}
      </Button>
    </form>
  );
}
