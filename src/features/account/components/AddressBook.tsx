import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { ErrorNotice, Skeleton } from '@/shared/ui';
import { accountQueries } from '../api/queries';
import type { Address } from '../api/schemas';
import { AddressCard } from './AddressCard';
import { AddressForm } from './AddressForm';

/** Saved addresses, a slot to add one, and the form when adding or editing. */
export function AddressBook({ userId }: { userId: string }) {
  const t = useTranslations('account');
  const addresses = useQuery(accountQueries.addresses(userId));
  // null: no form; 'new': adding; an address: editing it.
  const [editing, setEditing] = useState<Address | 'new' | null>(null);

  if (addresses.isError) {
    return (
      <ErrorNotice
        error={addresses.error}
        onRetry={() => {
          void addresses.refetch();
        }}
      />
    );
  }
  if (addresses.isPending) {
    return (
      <div className="grid gap-5 md:grid-cols-2">
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <ul className="grid gap-5 md:grid-cols-2">
        {addresses.data.map((address) => (
          <li key={address.id} className="grid">
            <AddressCard
              userId={userId}
              address={address}
              onEdit={() => {
                setEditing(address);
              }}
            />
          </li>
        ))}
        <li className="grid md:col-span-2">
          <button
            type="button"
            onClick={() => {
              setEditing('new');
            }}
            className="min-h-40 cursor-pointer rounded-card border-2 border-dashed border-line font-display text-heading font-medium text-deep transition-colors hover:bg-lilas"
          >
            + {t('addAddress')}
          </button>
        </li>
      </ul>
      {editing && (
        <AddressForm
          key={editing === 'new' ? 'new' : editing.id}
          userId={userId}
          address={editing === 'new' ? null : editing}
          onDone={() => {
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}
