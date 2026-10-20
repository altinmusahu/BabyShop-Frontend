import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import type { Order } from '@/features/orders';
import { userMessage } from '@/shared/api/errors';
import { Callout, Card } from '@/shared/ui';
import { useCreateReturn, type CreatedReturn } from '../api/returns';
import { returnFormSchema, type ReturnFormValues } from '../schemas/returnSchema';
import { ReturnItemsStep } from './ReturnItemsStep';
import { ReturnOptionsSteps } from './ReturnOptionsSteps';
import { ReturnSummary } from './ReturnSummary';

type ReturnFormProps = {
  userId: string;
  order: Order;
  onCreated: (created: CreatedReturn) => void;
};

/** Three steps on the left, the refund on the right; the QR code comes after validation. */
export function ReturnForm({ userId, order, onCreated }: ReturnFormProps) {
  const t = useTranslations('returns');
  const tErrors = useTranslations('errors');
  const create = useCreateReturn(userId);
  const { register, handleSubmit, control, formState } = useForm<ReturnFormValues>({
    resolver: zodResolver(returnFormSchema),
    defaultValues: {
      items: order.items.map((item, index) => ({
        orderItemId: item.id,
        quantity: item.quantity,
        selected: index === 0 && item.returnable !== false,
        reason: 'ChangedMind',
      })),
      resolution: 'Refund',
      returnMethod: 'QrCode',
    },
  });
  const [items, returnMethod] = useWatch({ control, name: ['items', 'returnMethod'] });
  const selection = items
    .filter((item) => item.selected)
    .map(({ orderItemId, quantity }) => ({ orderItemId, quantity }));

  return (
    <form
      noValidate
      className="grid gap-6 lg:grid-cols-[1fr_22rem]"
      onSubmit={(event) => {
        void handleSubmit((values) => {
          create.mutate(
            {
              orderId: order.id,
              resolution: values.resolution,
              returnMethod: values.returnMethod,
              items: values.items
                .filter((item) => item.selected)
                .map(({ orderItemId, quantity, reason }) => ({ orderItemId, quantity, reason })),
            },
            { onSuccess: onCreated },
          );
        })(event);
      }}
    >
      <div className="flex flex-col gap-6">
        <ReturnItemsStep
          items={order.items}
          control={control}
          register={register}
          error={formState.errors.items?.root?.message ?? formState.errors.items?.message}
        />
        <ReturnOptionsSteps control={control} register={register} />
      </div>
      <aside className="flex flex-col gap-6 lg:sticky lg:top-28 lg:self-start">
        <ReturnSummary
          orderId={order.id}
          selection={selection}
          returnMethod={returnMethod}
          submitting={create.isPending}
        />
        {create.isError && (
          <Callout tint="peche" withHeart={false} role="alert">
            {userMessage(create.error, tErrors)}
          </Callout>
        )}
        <Card tone="menthe">
          <p className="eyebrow text-sapin">{t('afterTitle')}</p>
          <p className="mt-3 font-bold">{t(`afterBody.${returnMethod}`)}</p>
        </Card>
      </aside>
    </form>
  );
}
