import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { toSwissDate } from '@/shared/lib/dates';
import { Button, Callout, Checkbox, DialogContent, Field, Input } from '@/shared/ui';
import { useSaveChild } from '../api/mutations';
import type { Child } from '../api/schemas';
import {
  childFormSchema,
  type ChildFormOutput,
  type ChildFormValues,
} from '../schemas/accountSchemas';

type ChildFormProps = { userId: string; child: Child | null; onDone: () => void };

/** A child's first name (optional) and due or birth date, in a dialog. */
export function ChildForm({ userId, child, onDone }: ChildFormProps) {
  const t = useTranslations('account');
  const tErrors = useTranslations('errors');
  const save = useSaveChild(userId);
  const date = child?.birthDate ?? child?.dueDate;
  const { register, handleSubmit, formState } = useForm<ChildFormValues, unknown, ChildFormOutput>({
    resolver: zodResolver(childFormSchema),
    defaultValues: {
      nickname: child?.nickname ?? '',
      born: child ? child.birthDate !== null : false,
      date: date ? toSwissDate(date) : '',
    },
  });

  return (
    <DialogContent title={child ? t('editChild') : t('addChild')}>
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          void handleSubmit((values) => {
            save.mutate(
              {
                id: child?.id ?? null,
                child: {
                  nickname: values.nickname || null,
                  dueDate: values.born ? null : values.date,
                  birthDate: values.born ? values.date : null,
                },
              },
              { onSuccess: onDone },
            );
          })(event);
        }}
      >
        <Field
          label={t('childName')}
          hint={t('childNameHint')}
          error={formState.errors.nickname?.message}
        >
          {(control) => <Input {...control} {...register('nickname')} />}
        </Field>
        <Checkbox id="child-born" {...register('born')} label={t('childIsBorn')} />
        <Field
          label={t('childDate')}
          hint={t('childDateHint')}
          error={formState.errors.date?.message}
        >
          {(control) => (
            <Input
              {...control}
              {...register('date')}
              inputMode="numeric"
              placeholder="14.02.2027"
            />
          )}
        </Field>
        {save.isError && (
          <Callout tint="peche" withHeart={false} role="alert">
            {userMessage(save.error, tErrors)}
          </Callout>
        )}
        <Button type="submit" loading={save.isPending}>
          {t('save')}
        </Button>
      </form>
    </DialogContent>
  );
}
