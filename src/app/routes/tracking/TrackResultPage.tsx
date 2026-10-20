import { useQuery } from '@tanstack/react-query';
import { Link, useParams, useSearchParams } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import {
  orderQueries,
  ParcelContents,
  RedirectParcel,
  TrackingHero,
  TrackingHistory,
} from '@/features/orders';
import { paths } from '@/shared/i18n/paths';
import { formatOrderNumber } from '@/shared/lib/orders';
import { Breadcrumbs, buttonVariants, Container, EmptyState, Skeleton } from '@/shared/ui';
import { PageMeta } from '../PageMeta';

/** `/fr/suivi/10248?code=…`: when it arrives, the history, and what is inside. */
export function TrackResultPage() {
  const t = useTranslations('tracking');
  const locale = useLocale();
  const { orderNumber = '' } = useParams();
  const [params] = useSearchParams();
  const tracking = useQuery(orderQueries.tracking(orderNumber, params.get('code'), locale));
  const number = formatOrderNumber(orderNumber);

  return (
    <Container className="flex flex-col gap-6 py-6 sm:py-8">
      <PageMeta title={t('resultMetaTitle', { number })} />
      <meta name="robots" content="noindex" />
      <Breadcrumbs
        items={[{ label: t('breadcrumb'), href: paths.track(locale) }, { label: number }]}
      />
      {tracking.isError ? (
        <EmptyState
          title={t('linkExpiredTitle')}
          body={t('linkExpiredBody')}
          tint="ciel"
          action={
            <Link
              to={`${paths.track(locale)}?commande=${orderNumber}`}
              className={buttonVariants()}
            >
              {t('submit')}
            </Link>
          }
        />
      ) : tracking.isPending ? (
        <Skeleton className="h-[28rem]" />
      ) : (
        <>
          <TrackingHero tracking={tracking.data} />
          <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
            <TrackingHistory tracking={tracking.data} />
            <div className="flex flex-col gap-6">
              <RedirectParcel trackingUrl={tracking.data.trackingUrl} />
              <ParcelContents
                tracking={tracking.data}
                footer={
                  tracking.data.isOwner ? (
                    <Link to={paths.order(locale, orderNumber)} className="link">
                      {t('seeOrder')}
                    </Link>
                  ) : (
                    <Link to={paths.register(locale)} className="link">
                      {t('createAccount')}
                    </Link>
                  )
                }
              />
            </div>
          </div>
        </>
      )}
    </Container>
  );
}
