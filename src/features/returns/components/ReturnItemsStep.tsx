import { Controller, useWatch, type Control, type UseFormRegister } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import type { OrderItem } from '@/features/orders';
import { cn } from '@/shared/lib/cn';
import { formatChf } from '@/shared/lib/money';
import { ItemThumb, Select } from '@/shared/ui';
import { returnReasons } from '../api/returns';
import type { ReturnFormValues } from '../schemas/returnSchema';
import { ReturnStepCard } from './ReturnStepCard';

type ReturnItemsStepProps = {
  items: readonly OrderItem[];
  control: Control<ReturnFormValues>;
  register: UseFormRegister<ReturnFormValues>;
  error?: string | undefined;
};

/** Step 1: which articles, each with a reason. Opened hygiene items cannot be chosen. */
export function ReturnItemsStep({ items, control, register, error }: ReturnItemsStepProps) {
  const t = useTranslations('returns');
  const values = useWatch({ control, name: 'items' });

  return (
    <ReturnStepCard number={1} title={t('whichItems')}>
      <ul className="flex flex-col gap-3">
        {items.map((item, index) => {
          const selected = values[index]?.selected ?? false;
          const disabled = item.returnable === false;
          return (
            <li
              key={item.id}
              className={cn(
                'flex flex-wrap items-center gap-4 rounded-card bg-white p-4 ring-2 ring-line ring-inset',
                selected && 'bg-lilas ring-3 ring-deep',
                disabled && 'opacity-60',
              )}
            >
              <input
                type="checkbox"
                id={`return-item-${item.id}`}
                disabled={disabled}
                // RHF field paths need the number itself in the template type.
                // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
                {...register(`items.${index}.selected`)}
                className="size-5 shrink-0 cursor-pointer accent-deep"
              />
              <ItemThumb src={item.imageUrl} seed={item.productId ?? item.id} />
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <label
                  htmlFor={`return-item-${item.id}`}
                  className="cursor-pointer text-body font-bold"
                >
                  {item.productName} · {formatChf(item.unitPrice)}
                  {disabled && (
                    <span className="block text-small font-bold">{t('notReturnable')}</span>
                  )}
                </label>
                {selected && (
                  <div className="flex flex-wrap items-center gap-3">
                    <span id={`reason-${item.id}`} className="text-ui font-bold">
                      {t('reason')}
                    </span>
                    <Controller
                      control={control}
                      // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
                      name={`items.${index}.reason`}
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                          options={returnReasons.map((reason) => ({
                            value: reason,
                            label: t(`reasons.${reason}`),
                          }))}
                          triggerProps={{
                            'aria-labelledby': `reason-${item.id}`,
                            className: 'min-h-11 w-auto min-w-64 text-ui',
                          }}
                        />
                      )}
                    />
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {error && (
        <p role="alert" className="text-small font-bold">
          {t('chooseOne')}
        </p>
      )}
      <p className="text-small text-encre/70">{t('hygieneNote')}</p>
    </ReturnStepCard>
  );
}
