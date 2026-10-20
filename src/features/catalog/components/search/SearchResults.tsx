import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { paths } from '@/shared/i18n/paths';
import { buttonVariants, ErrorNotice } from '@/shared/ui';
import { catalogQueries } from '@/features/catalog/api/queries';
import type { ProductSummary } from '@/features/catalog/api/schemas';
import { ProductGrid, ProductGridSkeleton } from '../ProductGrid';
import { NoResults } from './NoResults';

type SearchResultsProps = {
  q: string;
  renderAction: (product: ProductSummary) => ReactNode;
  renderFavorite?: (product: ProductSummary) => ReactNode;
};

/** "4 résultats pour « gigoteuse »", where they are, the products, and a matching article. */
export function SearchResults({ q, renderAction, renderFavorite }: SearchResultsProps) {
  const t = useTranslations('search');
  const locale = useLocale();
  const search = useQuery(catalogQueries.search(q, locale));

  if (search.isError) {
    return (
      <ErrorNotice
        error={search.error}
        onRetry={() => {
          void search.refetch();
        }}
      />
    );
  }
  if (search.isPending) return <ProductGridSkeleton count={4} />;
  const result = search.data;
  if (result.totalCount === 0) return <NoResults q={q} suggestion={result.suggestion} />;
  const article = result.articles[0];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div role="status">
          <h2 className="text-title">{t('resultsFor', { count: result.totalCount, q })}</h2>
        </div>
        <p className="font-bold">
          {t('categories')}{' '}
          {result.categories.map((category, index) => (
            <span key={category.slug}>
              {index > 0 && ' · '}
              <Link to={paths.category(locale, category.slug)} className="link">
                {category.name} ({category.count})
              </Link>
            </span>
          ))}
          {result.articles.length > 0 && (
            <>
              {' · '}
              <Link to={paths.journal(locale)} className="link">
                {t('journalCount', { count: result.articles.length })}
              </Link>
            </>
          )}
        </p>
      </div>
      <ProductGrid
        products={result.products}
        renderAction={renderAction}
        renderFavorite={renderFavorite}
        stale={search.isPlaceholderData}
      />
      {article && (
        <aside className="flex flex-wrap items-center justify-between gap-4 rounded-card bg-tint-ciel px-6 py-6 sm:px-8">
          <div>
            <p className="eyebrow text-deep">{t('alsoInJournal')}</p>
            <p className="mt-1 font-display text-heading font-medium">{article.title}</p>
          </div>
          <Link
            to={paths.article(locale, article.slug)}
            className={buttonVariants({ variant: 'ghost', className: 'bg-white ring-0' })}
          >
            {t('readArticle')}
          </Link>
        </aside>
      )}
    </div>
  );
}
