import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { catalogQueries, ProductGrid } from '@/features/catalog';
import { ArticleBody, ArticleHero, journalQueries } from '@/features/content';
import { paths } from '@/shared/i18n/paths';
import { Breadcrumbs, Container, EmptyState, Skeleton } from '@/shared/ui';
import { PageMeta } from '../PageMeta';
import { productSlots } from '../shared/productSlots';

/** A Journal article with the products it mentions beside it. */
export function ArticlePage() {
  const t = useTranslations('journal');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const { slug = '' } = useParams();
  const article = useQuery(journalQueries.article(slug, locale));
  const cited = useQuery({
    ...catalogQueries.byIds(article.data?.citedProductIds ?? [], locale),
    enabled: article.isSuccess,
  });

  if (article.isError) {
    return (
      <Container className="py-12">
        <EmptyState title={t('notFoundTitle')} body={t('notFoundBody')} tint="ciel" />
      </Container>
    );
  }
  if (article.isPending)
    return (
      <Container className="py-12">
        <Skeleton className="h-[30rem]" />
      </Container>
    );
  const data = article.data;

  return (
    <Container className="flex flex-col gap-8 py-6 sm:py-8">
      <PageMeta title={`${data.title} · babyin shop`} description={data.excerpt} />
      <Breadcrumbs
        items={[
          { label: tCommon('home'), href: paths.home(locale) },
          { label: t('breadcrumb'), href: paths.journal(locale) },
          { label: data.topic.name, href: paths.journal(locale, data.topic.slug) },
        ]}
      />
      <ArticleHero article={data} />
      <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <ArticleBody article={data} />
        {cited.data && cited.data.length > 0 && (
          <aside aria-labelledby="cited-title" className="flex flex-col gap-4">
            <h2 id="cited-title" className="eyebrow text-coeur">
              {t('cited')}
            </h2>
            <ProductGrid
              products={cited.data}
              className="grid-cols-1 md:grid-cols-2 lg:grid-cols-1"
              {...productSlots}
            />
          </aside>
        )}
      </div>
    </Container>
  );
}
