import { useWatch, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';
import { tintClass } from '@/shared/lib/tint';
import { Checkbox, Field, Input, Textarea } from '@/shared/ui';
import { themes } from '@/features/birthList/api/birthList';
import type {
  CreateListOutput,
  CreateListValues,
} from '@/features/birthList/schemas/birthListSchemas';

type StepProps = {
  register: UseFormRegister<CreateListValues>;
  control: Control<CreateListValues, unknown, CreateListOutput>;
  errors: FieldErrors<CreateListValues>;
};

/** Step 1 "Parents & bébé": names, due date, a word for guests, the page's colour. */
export function ParentsStep({ register, control, errors }: StepProps) {
  const t = useTranslations('birthList');
  const theme = useWatch({ control, name: 'theme' });

  return (
    <div className="flex flex-col gap-5">
      <h2 className="text-heading font-medium">{t('whoIsExpecting')}</h2>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t('parent1')} error={errors.parent1?.message}>
          {(field) => <Input {...field} {...register('parent1')} autoComplete="given-name" />}
        </Field>
        <Field label={t('parent2')}>
          {(field) => <Input {...field} {...register('parent2')} />}
        </Field>
        <Field label={t('dueDate')} hint={t('dateHint')} error={errors.dueDate?.message}>
          {(field) => (
            <Input
              {...field}
              {...register('dueDate')}
              inputMode="numeric"
              placeholder="14.02.2027"
            />
          )}
        </Field>
        <Field label={t('babyName')}>
          {(field) => (
            <Input {...field} {...register('babyName')} placeholder={t('babyNamePlaceholder')} />
          )}
        </Field>
      </div>
      <Field label={t('guestMessage')}>
        {(field) => <Textarea {...field} {...register('message')} rows={3} />}
      </Field>
      <fieldset className="flex flex-col gap-3 border-0 p-0">
        <legend className="mb-3 px-1 text-ui font-bold">{t('pageColor')}</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {themes.map((value) => (
            <label
              key={value}
              className={cn(
                'grid min-h-24 cursor-pointer place-items-center rounded-card font-extrabold has-focus-visible:outline-3 has-focus-visible:outline-deep',
                tintClass[value],
                theme === value && 'ring-3 ring-encre ring-inset',
              )}
            >
              <input type="radio" value={value} {...register('theme')} className="sr-only" />
              {t(`themes.${value}`)}
              {theme === value && <span aria-hidden="true"> ✓</span>}
            </label>
          ))}
        </div>
      </fieldset>
      <Checkbox id="list-link-only" {...register('linkOnly')} label={t('linkOnly')} />
    </div>
  );
}
