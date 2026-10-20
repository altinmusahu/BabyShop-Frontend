import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { ApiError, userMessage } from '@/shared/api/errors';
import { paths } from '@/shared/i18n/paths';
import { Button, Callout, Field, Input } from '@/shared/ui';
import { useOrderLookup } from '../api/queries';
import {
  lookupFormSchema,
  type LookupFormOutput,
  type LookupFormValues,
} from '../schemas/lookupSchema';

type TrackingLookupFormProps = {
  defaultOrderNumber?: string;
  onFound: (orderNumber: string, code: string) => void;
};

/** Order number and the e-mail (or delivery postal code) used for it: no account needed. */
export function TrackingLookupForm({ defaultOrderNumber = '', onFound }: TrackingLookupFormProps) {
  const t = useTranslations('tracking');
  const tErrors = useTranslations('errors');
  const locale = useLocale();
  const lookup = useOrderLookup();
  const { register, handleSubmit, formState } = useForm<
    LookupFormValues,
    unknown,
    LookupFormOutput
  >({
    resolver: zodResolver(lookupFormSchema),
    defaultValues: { orderNumber: defaultOrderNumber, emailOrPostalCode: '' },
  });
  const notFound = lookup.error instanceof ApiError && lookup.error.status === 404;

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        void handleSubmit((values) => {
          lookup.mutate(values, {
            onSuccess: (result) => {
              onFound(String(result.orderNumber), result.code);
            },
          });
        })(event);
      }}
    >
      <Field
        label={t('orderNumber')}
        hint={t('orderNumberHint')}
        error={formState.errors.orderNumber?.message}
      >
        {(control) => (
          <Input
            {...control}
            {...register('orderNumber')}
            placeholder="BB-"
            autoCapitalize="characters"
          />
        )}
      </Field>
      <Field label={t('emailOrPostalCode')} error={formState.errors.emailOrPostalCode?.message}>
        {(control) => (
          <Input {...control} {...register('emailOrPostalCode')} autoComplete="email" />
        )}
      </Field>
      <Button type="submit" size="lg" loading={lookup.isPending}>
        {t('submit')}
      </Button>
      {lookup.isError && (
        <Callout tint="peche" withHeart={false} role="alert">
          {notFound
            ? t.rich('notFound', {
                link: (chunks) => (
                  <Link to={paths.contact(locale)} className="link">
                    {chunks}
                  </Link>
                ),
              })
            : userMessage(lookup.error, tErrors)}
        </Callout>
      )}
      <p className="text-center font-bold">
        {t.rich('haveAccount', {
          link: (chunks) => (
            <Link to={paths.login(locale, paths.orders(locale))} className="link">
              {chunks}
            </Link>
          ),
        })}
      </p>
    </form>
  );
}
