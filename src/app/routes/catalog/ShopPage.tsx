import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'use-intl';
import { CatalogListing, catalogQueries, useCatalogFilters } from '@/features/catalog';
import { paths } from '@/shared/i18n/paths';
import { Breadcrumbs, Container } from '@/shared/ui';
import { PageMeta } from '../PageMeta';
import { productSlots } from '../shared/productSlots';

/** `/fr/boutique?categorie=…`: every product, filters (category first, in the URL) and pages. */
export function ShopPage() {
  const t = useTranslations('common');
  const tCatalog = useTranslations('catalogPages');
  const locale = useLocale();
  const { filters } = useCatalogFilters();
  const { data: categories = [] } = useQuery(catalogQueries.categories(locale));
  const category = categories.find((candidate) => candidate.categoryId === filters.category);
  const title = category?.name ?? tCatalog('shop');

  return (
    <Container className="flex flex-col gap-8 py-6 sm:py-8">
      <PageMeta title={tCatalog('shopMetaTitle', { name: title })} />
      <Breadcrumbs
        items={[
          { label: t('home'), href: paths.home(locale) },
          ...(category
            ? [{ label: tCatalog('shop'), href: paths.shop(locale) }, { label: category.name }]
            : [{ label: tCatalog('shop') }]),
        ]}
      />
      <CatalogListing scope={{}} {...productSlots} />
    </Container>
  );
}
