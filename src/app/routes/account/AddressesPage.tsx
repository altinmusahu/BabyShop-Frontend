import { useTranslations } from 'use-intl';
import { AddressBook } from '@/features/account';
import { useSession } from '@/features/auth';
import { Skeleton } from '@/shared/ui';
import { PageMeta } from '../PageMeta';

/** "Mes adresses": home, the maternity, grandma's… and a form to add one. */
export function AddressesPage() {
  const t = useTranslations('accountPages');
  const session = useSession();

  return (
    <div className="flex flex-col gap-6">
      <PageMeta title={t('addressesMetaTitle')} />
      <h1 className="text-title">{t('addressesTitle')}</h1>
      {session ? <AddressBook userId={session.userId} /> : <Skeleton className="h-64" />}
    </div>
  );
}
