import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { Button, Field, Input } from '@/shared/ui';
import { useSubscribe } from '../api/useSubscribe';
import { newsletterSchema, type NewsletterValues } from '../schemas/newsletterSchema';

/** E-mail sign-up for the welcome code. Shown on the Cœur band, so its text is white. */
export function NewsletterForm() {
  const t = useTranslations('newsletter');
  const tErrors = useTranslations('errors');
  const subscribe = useSubscribe();
  const { register, handleSubmit, formState } = useForm<NewsletterValues>({
    resolver: zodResolver(newsletterSchema),
    shouldFocusError: true,
  });

  if (subscribe.isSuccess) {
    return (
      <p role="status" className="text-body font-extrabold">
        {t('success')}
      </p>
    );
  }

  const error =
    formState.errors.email?.message ??
    (subscribe.isError ? userMessage(subscribe.error, tErrors) : undefined);

  return (
    <form
      noValidate
      onSubmit={(event) => {
        void handleSubmit((values) => {
          subscribe.mutate({ email: values.email });
        })(event);
      }}
      className="flex flex-col gap-3"
    >
      <Field label={t('emailLabel')} error={error}>
        {(control) => (
          <div className="flex flex-wrap gap-3">
            <Input
              {...control}
              {...register('email')}
              type="email"
              autoComplete="email"
              placeholder={t('placeholder')}
              className="flex-[1_1_14rem] border-white"
            />
            <Button type="submit" variant="secondary" loading={subscribe.isPending}>
              {t('submit')}
            </Button>
          </div>
        )}
      </Field>
    </form>
  );
}
