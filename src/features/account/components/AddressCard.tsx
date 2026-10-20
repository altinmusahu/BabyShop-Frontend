import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { formatSwissPhone, joinStreet } from '@/shared/lib/address';
import { cn } from '@/shared/lib/cn';
import { ConfirmDialog, StatusPill, useToast } from '@/shared/ui';
import { useDeleteAddress, useSetDefaultAddress } from '../api/mutations';
import type { Address } from '../api/schemas';

type AddressCardProps = { userId: string; address: Address; onEdit: () => void };

/** One saved address; the default one is ringed in Deep. */
export function AddressCard({ userId, address, onEdit }: AddressCardProps) {
  const t = useTranslations('account');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const remove = useDeleteAddress(userId);
  const setDefault = useSetDefaultAddress(userId);
  const [confirming, setConfirming] = useState(false);
  const onError = (error: unknown) => {
    toast(userMessage(error, tErrors));
  };

  return (
    <article
      className={cn(
        'flex flex-col gap-3 rounded-card bg-white p-6 ring-2 ring-line ring-inset sm:p-7',
        address.isDefaultShipping && 'ring-3 ring-deep',
      )}
    >
      {address.isDefaultShipping ? (
        <StatusPill tone="ciel" className="self-start">
          {t('defaultAddress')}
        </StatusPill>
      ) : address.company ? (
        <StatusPill tone="coeur" className="self-start">
          {t('maternityAddress')}
        </StatusPill>
      ) : null}
      <h3 className="text-heading font-medium">{address.label ?? t('addressFallback')}</h3>
      <address className="text-encre/80 not-italic">
        {address.firstName} {address.lastName}
        {address.addressLine2 && `, ${address.addressLine2}`}
        <br />
        {address.company && (
          <>
            {address.company}
            <br />
          </>
        )}
        {joinStreet(address.street, address.houseNumber)}
        <br />
        {address.postalCode} {address.city} ·{' '}
        {address.countryCode === 'LI' ? t('liechtenstein') : t('switzerland')}
        {address.phoneNumber && (
          <>
            <br />
            {formatSwissPhone(address.phoneNumber)}
          </>
        )}
      </address>
      <div className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-2 text-ui">
        <button type="button" className="link" onClick={onEdit}>
          {t('edit')}
        </button>
        {address.isDefaultShipping ? (
          <button
            type="button"
            className="link text-encre/70"
            onClick={() => {
              setConfirming(true);
            }}
          >
            {t('delete')}
          </button>
        ) : (
          <button
            type="button"
            className="link"
            onClick={() => {
              setDefault.mutate(address.id, { onError });
            }}
          >
            {t('makeDefault')}
          </button>
        )}
      </div>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={t('confirmDeleteAddress')}
        confirmLabel={t('delete')}
        loading={remove.isPending}
        onConfirm={() => {
          remove.mutate(address.id, {
            onError,
            onSuccess: () => {
              setConfirming(false);
            },
          });
        }}
      />
    </article>
  );
}
