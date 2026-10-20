import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { useSession } from '@/features/auth';
import { ReturnsList } from '@/features/returns';
import { paths } from '@/shared/i18n/paths';
import { buttonVariants, Skeleton } from '@/shared/ui';
import { PageMeta } from '../PageMeta';

/** "Retours": where each return stands; new returns start from an order. */
export function ReturnsPage() {
  const t = useTranslations('returns');
  const locale = useLocale();
  const session = useSession();

  return (
    <div className="flex flex-col gap-6">
      <PageMeta title={t('listMetaTitle')} />
      <h1 className="text-title">{t('listTitle')}</h1>
      {session ? (
        <ReturnsList
          userId={session.userId}
          empty={
            <Link to={paths.orders(locale)} className={buttonVariants()}>
              {t('seeOrders')}
            </Link>
          }
        />
      ) : (
        <Skeleton className="h-40" />
      )}
    </div>
  );
}
