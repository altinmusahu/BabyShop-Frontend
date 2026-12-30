import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { useSession } from '@/features/auth';
import { NextSteps, PaymentPending, usePaymentOutcome } from '@/features/checkout';
import { orderQueries, OrderTotals } from '@/features/orders';
import { paths } from '@/shared/i18n/paths';
import { formatOrderNumber } from '@/shared/lib/orders';
import {
  Band,
  buttonVariants,
  Card,
  CardTitle,
  Container,
  EmptyState,
  Heart,
  ItemThumb,
  Price,
  Skeleton,
} from '@/shared/ui';
import { PageMeta } from '../PageMeta';

/** After payment, once the provider confirmed it: thanks, what happens next, the order, and an account in one click for guests. */
export function ConfirmationPage() {
  const t = useTranslations('confirmation');
  const locale = useLocale();
  const { orderId = '' } = useParams();
  const session = useSession();
  const order = useQuery(orderQueries.byId(orderId, locale));
  const payment = usePaymentOutcome(orderId);

  if (order.isError) {
    return (
      <Container className="py-12">
        <EmptyState title={t('notFoundTitle')} body={t('notFoundBody')} />
      </Container>
    );
  }
  if (order.isPending || payment === 'loading')
    return (
      <Container className="py-12">
        <Skeleton className="h-96" />
      </Container>
    );
  const data = order.data;
  const number = formatOrderNumber(data.orderNumber);

  if (payment !== 'paid') {
    return (
      <Container className="py-12">
        <PageMeta title={t('paymentMetaTitle')} />
        <meta name="robots" content="noindex" />
        <PaymentPending order={data} outcome={payment} />
      </Container>
    );
  }
  const trackHref = session ? paths.order(locale, String(data.orderNumber)) : paths.track(locale);

  return (
    <Container className="flex flex-col gap-6 py-8 sm:py-12">
      <PageMeta title={t('metaTitle')} />
      <meta name="robots" content="noindex" />
      <Band tone="soleil" className="md:grid-cols-[1.6fr_1fr]">
        <div className="flex flex-col gap-4">
          <p className="inline-flex items-center gap-2 eyebrow">
            <Heart />
            {t('eyebrow')}
          </p>
          <h1 className="text-title sm:text-hero">
            {t('title', { name: data.shippingAddress.firstName })}
          </h1>
          <p className="text-body sm:text-heading sm:font-normal">
            {t.rich('body', {
              number,
              email: data.email,
              strong: (chunks) => <strong>{chunks}</strong>,
            })}
          </p>
          <div className="mt-2 flex flex-wrap gap-3">
            <Link to={trackHref} className={buttonVariants({ size: 'lg' })}>
              {t('track')}
            </Link>
            <Link
              to={paths.home(locale)}
              className={buttonVariants({
                size: 'lg',
                variant: 'ghost',
                className: 'bg-white ring-0',
              })}
            >
              {t('continue')}
            </Link>
          </div>
        </div>
        <img src="/illustrations/gift-box.svg" alt="" className="mx-auto w-40 sticker md:w-52" />
      </Band>
      <div className="grid gap-6 lg:grid-cols-[1fr_24rem]">
        <div className="flex flex-col gap-6">
          <NextSteps order={data} />
          {!session && (
            <Card tone="menthe" className="flex flex-wrap items-center justify-between gap-5">
              <div className="max-w-[30em]">
                <CardTitle>{t('accountTitle')}</CardTitle>
                <p className="mt-2 text-encre/80">{t('accountBody')}</p>
              </div>
              <Link to={paths.register(locale)} className={buttonVariants({ size: 'lg' })}>
                {t('accountCta')}
              </Link>
            </Card>
          )}
        </div>
        <Card className="flex flex-col gap-5 self-start">
          <CardTitle>{t('summaryTitle')}</CardTitle>
          <ul className="flex flex-col gap-4">
            {data.items.map((item) => (
              <li key={item.id} className="flex items-center gap-4">
                <ItemThumb
                  src={item.imageUrl}
                  seed={item.productId ?? item.id}
                  count={item.quantity}
                />
                <div className="min-w-0 flex-1">
                  <p className="leading-tight font-bold">{item.productName}</p>
                  {item.variantName && (
                    <p className="text-small font-bold text-encre/65">{item.variantName}</p>
                  )}
                </div>
                <Price amount={item.lineTotal} className="font-bold" />
              </li>
            ))}
          </ul>
          <OrderTotals order={data} className="border-t-2 border-dashed border-line pt-4" />
        </Card>
      </div>
    </Container>
  );
}
