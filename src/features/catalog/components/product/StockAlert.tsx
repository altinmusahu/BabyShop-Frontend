import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { Button, Dialog, DialogContent, Field, Input } from '@/shared/ui';
import { useStockAlert } from '@/features/catalog/api/mutations';
import type { Variant } from '@/features/catalog/api/schemas';
import {
  stockAlertSchema,
  type StockAlertValues,
} from '@/features/catalog/schemas/stockAlertSchema';

type StockAlertProps = {
  /** Sold-out sizes of the chosen colour. */
  soldOut: readonly Variant[];
  /** The signed-in customer's address, filled in for them. */
  defaultEmail?: string | undefined;
};

/** "Taille 74 épuisée · M'avertir du retour": one e-mail when the size is back. */
export function StockAlert({ soldOut, defaultEmail }: StockAlertProps) {
  const t = useTranslations('product');
  const [variant, setVariant] = useState<Variant | null>(null);
  if (soldOut.length === 0) return null;

  return (
    <>
      <ul className="flex flex-col gap-1 text-ui">
        {soldOut.map((item) => (
          <li key={item.id}>
            {t('sizeSoldOutShort', { size: item.size ?? '' })} ·{' '}
            <button
              type="button"
              onClick={() => {
                setVariant(item);
              }}
              className="link"
            >
              {t('notifyMe')}
            </button>
          </li>
        ))}
      </ul>
      <Dialog
        open={variant !== null}
        onOpenChange={(open) => {
          if (!open) setVariant(null);
        }}
      >
        {variant && (
          <AlertForm
            size={variant.size ?? ''}
            variantId={variant.id}
            defaultEmail={defaultEmail}
            onDone={() => {
              setVariant(null);
            }}
          />
        )}
      </Dialog>
    </>
  );
}

type AlertFormProps = {
  size: string;
  variantId: string;
  defaultEmail: string | undefined;
  onDone: () => void;
};

function AlertForm({ size, variantId, defaultEmail, onDone }: AlertFormProps) {
  const t = useTranslations('product');
  const tErrors = useTranslations('errors');
  const alert = useStockAlert();
  const { register, handleSubmit, formState } = useForm<StockAlertValues>({
    resolver: zodResolver(stockAlertSchema),
    defaultValues: { email: defaultEmail ?? '' },
  });

  return (
    <DialogContent title={t('notifyTitle', { size })} description={t('notifyBody')}>
      {alert.isSuccess ? (
        <div className="flex flex-col gap-4">
          <p role="status" className="font-bold">
            {t('notifyDone')}
          </p>
          <Button onClick={onDone}>{t('notifyClose')}</Button>
        </div>
      ) : (
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            void handleSubmit((values) => {
              alert.mutate({ variantId, email: values.email });
            })(event);
          }}
        >
          <Field
            label={t('notifyEmail')}
            error={
              formState.errors.email?.message ??
              (alert.isError ? userMessage(alert.error, tErrors) : undefined)
            }
          >
            {(control) => (
              <Input {...control} {...register('email')} type="email" autoComplete="email" />
            )}
          </Field>
          <Button type="submit" loading={alert.isPending}>
            {t('notifySubmit')}
          </Button>
        </form>
      )}
    </DialogContent>
  );
}
