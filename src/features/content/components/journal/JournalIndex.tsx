import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { paths } from '@/shared/i18n/paths';
import { ChipLink, EmptyState, ErrorNotice, Skeleton } from '@/shared/ui';
import { journalQueries } from '@/features/content/api/journal';
import { ArticleCard, FeaturedArticle } from './ArticleCard';

/** Topics as chips (in the URL), the featured article, then the others. */
export function JournalIndex() {
  const t = useTranslations('journal');
  const locale = useLocale();
  const [params] = useSearchParams();
  const topic = params.get('theme');
  const journal = useQuery(journalQueries.list(locale, topic));

  if (journal.isError) {
    return (
      <ErrorNotice
        error={journal.error}
        onRetry={() => {
          void journal.refetch();
        }}
      />
    );
  }
  if (journal.isPending) return <Skeleton className="h-96" />;
  const featured = topic ? undefined : journal.data.articles.find((article) => article.featured);
  const others = journal.data.articles.filter((article) => article !== featured);

  return (
    <div className="flex flex-col gap-8">
      <nav aria-label={t('topicsLabel')} className="-mx-4 overflow-x-auto px-4">
        <ul className="flex w-max gap-2">
          <li>
            <ChipLink to={paths.journal(locale)} current={topic === null} size="sm">
              {t('all')}
            </ChipLink>
          </li>
          {journal.data.topics.map((item) => (
            <li key={item.slug}>
              <ChipLink
                to={paths.journal(locale, item.slug)}
                current={topic === item.slug}
                size="sm"
              >
                {item.name}
              </ChipLink>
            </li>
          ))}
        </ul>
      </nav>
      {featured && <FeaturedArticle article={featured} />}
      {others.length === 0 ? (
        <EmptyState title={t('empty')} tint="ciel" />
      ) : (
        <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((article) => (
            <li key={article.slug}>
              <ArticleCard article={article} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
