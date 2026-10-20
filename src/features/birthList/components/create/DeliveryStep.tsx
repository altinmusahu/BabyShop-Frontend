import { useQuery } from '@tanstack/react-query';
import { useWatch, type Control, type UseFormRegister } from 'react-hook-form';
import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { accountQueries } from '@/features/account';
import { paths } from '@/shared/i18n/paths';
import { addressLine } from '@/shared/lib/address';
import { ChoiceCard, Skeleton } from '@/shared/ui';
import type {
  CreateListOutput,
  CreateListValues,
} from '@/features/birthList/schemas/birthListSchemas';

type DeliveryStepProps = {
  userId: string;
  register: UseFormRegister<CreateListValues>;
  control: Control<CreateListValues, unknown, CreateListOutput>;
};

/** Step 2 "Livraison": which saved address receives the gifts, and when. */
export function DeliveryStep({ userId, register, control }: DeliveryStepProps) {
  const t = useTranslations('birthList');
  const locale = useLocale();
  const addresses = useQuery(accountQueries.addresses(userId));
  const [addressId, preference] = useWatch({
    control,
    name: ['shippingAddressId', 'deliveryPreference'],
  });

  return (
    <div className="flex flex-col gap-6">
      <fieldset className="flex flex-col gap-3 border-0 p-0">
        <legend className="mb-3 text-heading font-medium">{t('whereToDeliver')}</legend>
        {addresses.isPending && <Skeleton className="h-24" />}
        {addresses.data?.map((address) => (
          <ChoiceCard
            key={address.id}
            {...register('shippingAddressId')}
            value={address.id}
            checked={addressId === address.id}
            title={address.label ?? `${address.firstName} ${address.lastName}`}
            description={addressLine(address)}
          />
        ))}
        <Link to={paths.addresses(locale)} className="link self-start">
          + {t('newAddress')}
        </Link>
      </fieldset>
      <fieldset className="flex flex-col gap-3 border-0 p-0">
        <legend className="mb-3 text-heading font-medium">{t('whenToDeliver')}</legend>
        {(['asOffered', 'beforeDueDate'] as const).map((value) => (
          <ChoiceCard
            key={value}
            {...register('deliveryPreference')}
            value={value}
            checked={preference === value}
            title={t(`preferences.${value}.title`)}
            description={t(`preferences.${value}.body`)}
          />
        ))}
      </fieldset>
    </div>
  );
}
