import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { paths } from '@/shared/i18n/paths';
import { formatDate } from '@/shared/lib/dates';
import { buttonVariants } from '@/shared/ui';
import { catalogQueries } from '@/features/catalog/api/queries';

/** "Avis clients": published only after a verified purchase, so writing one starts from an order. */
export function ReviewsBand({ productId }: { productId: string }) {
  const t = useTranslations('product');
  const locale = useLocale();
  const { data: reviews = [] } = useQuery(catalogQueries.reviews(productId));

  return (
    <section
      id="avis"
      aria-labelledby="reviews-title"
      className="scroll-mt-28 rounded-card bg-tint-soleil px-6 py-8 sm:px-10"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="reviews-title" className="text-title">
            {t('reviewsTitle')}
          </h2>
          {reviews.length === 0 && <p className="mt-2">{t('reviewsEmpty')}</p>}
        </div>
        <Link to={paths.orders(locale)} className={buttonVariants()}>
          {t('writeReview')}
        </Link>
      </div>
      {reviews.length > 0 && (
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {reviews.map((review) => (
            <li key={review.id} className="rounded-card bg-white p-5">
              <p className="font-extrabold" aria-label={t('rating', { rating: review.rating })}>
                <span aria-hidden="true">{'★'.repeat(review.rating)}</span>
              </p>
              {review.title && <h3 className="mt-1 text-body font-semibold">{review.title}</h3>}
              {review.body && <p className="mt-1">{review.body}</p>}
              <p className="mt-2 text-small">
                {review.reviewerName} · {formatDate(review.createdAt, locale)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
