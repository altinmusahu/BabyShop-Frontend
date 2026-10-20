import { useWatch, type Control, type UseFormRegister } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { ChoiceCard } from '@/shared/ui';
import { resolutions, returnMethods } from '../api/returns';
import type { ReturnFormValues } from '../schemas/returnSchema';
import { ReturnStepCard } from './ReturnStepCard';

type ReturnOptionsStepsProps = {
  control: Control<ReturnFormValues>;
  register: UseFormRegister<ReturnFormValues>;
};

/** Steps 2 and 3: refund, exchange or credit; then QR code, PDF label or pick-up. */
export function ReturnOptionsSteps({ control, register }: ReturnOptionsStepsProps) {
  const t = useTranslations('returns');
  const [resolution, returnMethod] = useWatch({ control, name: ['resolution', 'returnMethod'] });

  return (
    <>
      <ReturnStepCard number={2} title={t('whatYouWant')}>
        <div className="grid gap-3 md:grid-cols-3">
          {resolutions.map((value) => (
            <ChoiceCard
              key={value}
              {...register('resolution')}
              value={value}
              checked={resolution === value}
              title={t(`resolutions.${value}.title`)}
              description={t(`resolutions.${value}.body`)}
              compact
            />
          ))}
        </div>
      </ReturnStepCard>
      <ReturnStepCard number={3} title={t('howToSend')}>
        <div className="grid gap-3 md:grid-cols-3">
          {returnMethods.map((value) => (
            <ChoiceCard
              key={value}
              {...register('returnMethod')}
              value={value}
              checked={returnMethod === value}
              title={t(`methods.${value}.title`)}
              description={t(`methods.${value}.body`)}
              compact
            />
          ))}
        </div>
      </ReturnStepCard>
    </>
  );
}
