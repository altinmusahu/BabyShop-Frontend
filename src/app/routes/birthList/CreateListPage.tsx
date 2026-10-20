import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { useCurrentUser } from '@/features/auth';
import { birthListQueries, CreateListWizard } from '@/features/birthList';
import { paths } from '@/shared/i18n/paths';
import { ArrowIcon, buttonVariants, Container, EmptyState, Skeleton, useToast } from '@/shared/ui';
import { PageMeta } from '../PageMeta';

/** `/fr/liste/creer` (signed in): the three-step wizard, or the existing list. */
export function CreateListPage() {
  const t = useTranslations('birthList');
  const locale = useLocale();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useCurrentUser();
  const mine = useQuery({ ...birthListQueries.mine(user?.id ?? ''), enabled: user !== null });

  return (
    <Container className="flex flex-col gap-6 py-8 sm:py-12">
      <PageMeta title={t('createMetaTitle')} />
      <h1 className="text-title">{t('createTitle')}</h1>
      {!user || mine.isPending ? (
        <Skeleton className="h-96" />
      ) : mine.data ? (
        <EmptyState
          title={t('alreadyHaveList')}
          tint="menthe"
          action={
            <Link
              to={paths.sharedBirthList(locale, mine.data.shareCode)}
              className={buttonVariants()}
            >
              {t('seeMyList')}
            </Link>
          }
        />
      ) : (
        <CreateListWizard
          userId={user.id}
          firstName={user.firstName}
          onCreated={(shareCode) => {
            toast(t('created'));
            void navigate(paths.sharedBirthList(locale, shareCode));
          }}
        />
      )}
      <Link
        to={paths.birthList(locale)}
        className="inline-flex link items-center gap-1.5 self-start"
      >
        <ArrowIcon direction="left" />
        {t('cancel')}
      </Link>
    </Container>
  );
}
