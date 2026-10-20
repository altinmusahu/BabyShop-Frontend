import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { CatalogListing, catalogQueries, CategoryAdvice, CategoryHero } from '@/features/catalog';
import { ApiError } from '@/shared/api/errors';
import { paths } from '@/shared/i18n/paths';
import { Breadcrumbs, Container, ErrorNotice, Skeleton } from '@/shared/ui';
import { NotFoundPage } from '../NotFoundPage';
import { PageMeta } from '../PageMeta';
import { productSlots } from '../shared/productSlots';

/** `/fr/c/vetements`: tinted head, filters (URL), products, pages and buying advice. */
export function CategoryPage() {
  const t = useTranslations('common');
  const tCatalog = useTranslations('catalogPages');
  const locale = useLocale();
  const { slug = '' } = useParams();
  const category = useQuery(catalogQueries.category(slug, locale));

  if (category.error instanceof ApiError && category.error.status === 404) return <NotFoundPage />;

  return (
    <Container className="flex flex-col gap-8 py-6 sm:py-8">
      {category.data && (
        <PageMeta
          title={tCatalog('categoryMetaTitle', { name: category.data.name })}
          description={category.data.description ?? undefined}
        />
      )}
      <Breadcrumbs
        items={[
          { label: t('home'), href: paths.home(locale) },
          { label: tCatalog('shop'), href: paths.search(locale) },
          { label: category.data?.name ?? '…' },
        ]}
      />
      {category.isError ? (
        <ErrorNotice
          error={category.error}
          onRetry={() => {
            void category.refetch();
          }}
        />
      ) : category.isPending ? (
        <Skeleton className="h-56" />
      ) : (
        <CategoryHero category={category.data} />
      )}
      <CatalogListing
        scope={{ category: slug }}
        {...productSlots}
        footer={category.data?.advice ? <CategoryAdvice advice={category.data.advice} /> : null}
      />
    </Container>
  );
}
