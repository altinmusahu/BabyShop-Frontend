import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { formatChf } from '@/shared/lib/money';
import {
  Button,
  Callout,
  Chip,
  Dialog,
  DialogContent,
  Field,
  Input,
  Textarea,
  useToast,
} from '@/shared/ui';
import { useContribute } from '../api/birthList';
import {
  contributionSchema,
  type ContributionOutput,
  type ContributionValues,
} from '../schemas/birthListSchemas';

const suggestions = [20, 50, 100];

type ContributeDialogProps = {
  shareCode: string;
  productName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Amount, name and a word for the parents. */
export function ContributeDialog({
  shareCode,
  productName,
  open,
  onOpenChange,
}: ContributeDialogProps) {
  const t = useTranslations('birthList');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const contribute = useContribute(shareCode);
  const { register, handleSubmit, formState, setValue, control } = useForm<
    ContributionValues,
    unknown,
    ContributionOutput
  >({
    resolver: zodResolver(contributionSchema),
    defaultValues: { amount: '50', name: '', message: '' },
  });
  const amount = useWatch({ control, name: 'amount' });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={t('contributeTitle', { name: productName })}
        description={t('contributeBody')}
      >
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            void handleSubmit((values) => {
              contribute.mutate(values, {
                onSuccess: () => {
                  onOpenChange(false);
                  toast(t('contributeThanks'));
                },
              });
            })(event);
          }}
        >
          <div role="group" aria-label={t('amountSuggestions')} className="flex flex-wrap gap-2">
            {suggestions.map((value) => (
              <Chip
                key={value}
                selected={amount === String(value)}
                onClick={() => {
                  setValue('amount', String(value), { shouldValidate: true });
                }}
              >
                {formatChf(value)}
              </Chip>
            ))}
          </div>
          <Field label={t('amount')} error={formState.errors.amount?.message}>
            {(control) => <Input {...control} {...register('amount')} inputMode="decimal" />}
          </Field>
          <Field label={t('yourName')} error={formState.errors.name?.message}>
            {(control) => <Input {...control} {...register('name')} autoComplete="name" />}
          </Field>
          <Field label={t('yourMessage')}>
            {(control) => <Textarea {...control} {...register('message')} rows={3} />}
          </Field>
          {contribute.isError && (
            <Callout tint="peche" withHeart={false} role="alert">
              {userMessage(contribute.error, tErrors)}
            </Callout>
          )}
          <Button type="submit" loading={contribute.isPending}>
            {t('contributeSubmit')}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
