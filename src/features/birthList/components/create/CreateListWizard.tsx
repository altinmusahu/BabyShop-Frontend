import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { ArrowIcon, Button, Callout, Card, StepPills } from '@/shared/ui';
import { useCreateList } from '@/features/birthList/api/birthList';
import { listTitleNames } from '@/features/birthList/lib/listNames';
import {
  createListSchema,
  type CreateListOutput,
  type CreateListValues,
} from '@/features/birthList/schemas/birthListSchemas';
import { DeliveryStep } from './DeliveryStep';
import { ListPreview } from './ListPreview';
import { ParentsStep } from './ParentsStep';
import { WishesStep } from './WishesStep';

const stepFields = [
  ['parent1', 'parent2', 'dueDate', 'theme'],
  ['shippingAddressId', 'deliveryPreference'],
  [],
] as const;

type CreateListWizardProps = {
  userId: string;
  firstName: string;
  onCreated: (shareCode: string) => void;
};

/** Three short steps with a live preview; nothing is saved before the last one. */
export function CreateListWizard({ userId, firstName, onCreated }: CreateListWizardProps) {
  const t = useTranslations('birthList');
  const tErrors = useTranslations('errors');
  const [step, setStep] = useState(0);
  const create = useCreateList();
  const { register, handleSubmit, control, formState, trigger } = useForm<
    CreateListValues,
    unknown,
    CreateListOutput
  >({
    resolver: zodResolver(createListSchema),
    defaultValues: {
      parent1: firstName,
      parent2: '',
      dueDate: '',
      babyName: '',
      message: t('defaultMessage'),
      theme: 'menthe',
      linkOnly: true,
      shippingAddressId: '',
      deliveryPreference: 'asOffered',
      variantIds: [],
    },
  });
  const [parent1, parent2, dueDate, message, theme] = useWatch({
    control,
    name: ['parent1', 'parent2', 'dueDate', 'message', 'theme'],
  });
  const labels = [t('stepParents'), t('stepDelivery'), t('stepWishes')];

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_24rem]">
      <form
        noValidate
        className="flex flex-col gap-6"
        onSubmit={(event) => {
          void handleSubmit((values) => {
            const parentNames = [values.parent1, values.parent2].filter(Boolean);
            create.mutate(
              {
                ownerUserId: userId,
                title: t('listOf', { names: listTitleNames(parentNames) }),
                parentNames,
                babyName: values.babyName || null,
                message: values.message || null,
                eventDate: values.dueDate,
                theme: values.theme,
                linkOnly: values.linkOnly,
                deliveryPreference: values.deliveryPreference,
                shippingAddressId: values.shippingAddressId || null,
                variantIds: values.variantIds,
              },
              {
                onSuccess: (created) => {
                  onCreated(created.shareCode);
                },
              },
            );
          })(event);
        }}
      >
        <StepPills
          label={t('stepsLabel')}
          steps={labels.map((label, index) => ({
            label,
            state: index < step ? 'done' : index === step ? 'current' : 'todo',
          }))}
        />
        <Card>
          {step === 0 && (
            <ParentsStep register={register} control={control} errors={formState.errors} />
          )}
          {step === 1 && <DeliveryStep userId={userId} register={register} control={control} />}
          {step === 2 && <WishesStep register={register} />}
        </Card>
        {create.isError && (
          <Callout tint="peche" withHeart={false} role="alert">
            {userMessage(create.error, tErrors)}
          </Callout>
        )}
        <div className="flex flex-wrap-reverse items-center justify-between gap-4">
          {step > 0 ? (
            <button
              type="button"
              className="inline-flex link items-center gap-1.5"
              onClick={() => {
                setStep(step - 1);
              }}
            >
              <ArrowIcon direction="left" />
              {t('previous')}
            </button>
          ) : (
            <span />
          )}
          {step < 2 ? (
            <Button
              size="lg"
              onClick={() => {
                void trigger([...(stepFields[step] ?? [])], { shouldFocus: true }).then((valid) => {
                  if (valid) setStep(step + 1);
                });
              }}
            >
              {t('next')}
            </Button>
          ) : (
            <Button type="submit" size="lg" loading={create.isPending}>
              {t('createList')}
            </Button>
          )}
        </div>
      </form>
      <ListPreview parents={[parent1, parent2]} dueDate={dueDate} message={message} theme={theme} />
    </div>
  );
}
