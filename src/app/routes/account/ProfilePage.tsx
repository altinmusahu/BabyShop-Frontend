import { useTranslations } from 'use-intl';
import { ChildrenPanel, CommunicationsPanel, ProfileForm, SecurityPanel } from '@/features/account';
import { useCurrentUser } from '@/features/auth';
import { Skeleton } from '@/shared/ui';
import { PageMeta } from '../PageMeta';

/** "Profil & enfants": children, personal details, communications and security. */
export function ProfilePage() {
  const t = useTranslations('accountPages');
  const { user } = useCurrentUser();

  return (
    <div className="flex flex-col gap-6">
      <PageMeta title={t('profileMetaTitle')} />
      <h1 className="text-title">{t('profile')}</h1>
      {user ? (
        <>
          <ChildrenPanel userId={user.id} />
          <ProfileForm user={user} />
          <div className="grid gap-6 md:grid-cols-2">
            <CommunicationsPanel userId={user.id} />
            <SecurityPanel user={user} />
          </div>
        </>
      ) : (
        <Skeleton className="h-96" />
      )}
    </div>
  );
}
