import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { useCurrentUser } from '@/features/auth';
import { AddToListButton } from '@/features/birthList';
import {
  catalogQueries,
  ColorPicker,
  ProductDetailsAccordion,
  ProductGallery,
  ProductIntro,
  ProductPerks,
  RelatedProducts,
  ReviewsBand,
  sizesIn,
  SizePicker,
  StockAlert,
  StockLine,
  useVariantSelection,
} from '@/features/catalog';
import { ApiError } from '@/shared/api/errors';
import { paths } from '@/shared/i18n/paths';
import { Breadcrumbs, Container, ErrorNotice, Skeleton } from '@/shared/ui';
import { NotFoundPage } from '../NotFoundPage';
import { PageMeta } from '../PageMeta';
import { productSlots } from '../shared/productSlots';
import { PurchasePanel } from './PurchasePanel';

/** `/fr/p/body-croise`: gallery, choice of colour and size, buying, details, related and reviews. */
export function ProductPage() {
  const t = useTranslations('common');
  const locale = useLocale();
  const { slug = '' } = useParams();
  const product = useQuery(catalogQueries.productBySlug(slug, locale));
  const { user } = useCurrentUser();
  const selection = useVariantSelection(product.data?.variants ?? []);

  if (product.error instanceof ApiError && product.error.status === 404) return <NotFoundPage />;
  if (product.isError) {
    return (
      <Container className="py-12">
        <ErrorNotice
          error={product.error}
          onRetry={() => {
            void product.refetch();
          }}
        />
      </Container>
    );
  }
  if (product.isPending) {
    return (
      <Container className="grid gap-10 py-10 lg:grid-cols-2">
        <Skeleton className="aspect-square" />
        <Skeleton className="h-96" />
      </Container>
    );
  }

  const data = product.data;
  const sizes = sizesIn(data.variants, selection.swatch);

  return (
    <Container className="flex flex-col gap-14 py-6 pb-28 sm:py-8 lg:pb-8">
      <PageMeta
        title={data.metaTitle ?? data.name ?? ''}
        description={data.metaDescription ?? undefined}
      />
      <div className="flex flex-col gap-6">
        <Breadcrumbs
          items={[
            { label: t('home'), href: paths.home(locale) },
            { label: data.categoryName, href: paths.category(locale, data.categorySlug) },
            ...(data.subcategoryName && data.subcategorySlug
              ? [
                  {
                    label: data.subcategoryName,
                    href: `${paths.category(locale, data.categorySlug)}?sous=${data.subcategorySlug}`,
                  },
                ]
              : []),
            { label: data.name ?? '' },
          ]}
        />
        <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <ProductGallery product={data} swatch={selection.swatch} />
          </div>
          <div className="flex flex-col gap-6">
            <ProductIntro product={data} variant={selection.variant} />
            <ColorPicker
              colors={selection.colors}
              value={selection.swatch}
              onChange={selection.selectColor}
            />
            <SizePicker
              sizes={sizes}
              value={selection.variant?.size ?? null}
              onChange={selection.selectSize}
            />
            <div className="flex flex-col gap-1">
              <StockLine variant={selection.variant} />
              <StockAlert
                soldOut={sizes.filter((variant) => variant.available <= 0)}
                defaultEmail={user?.email}
              />
            </div>
            <PurchasePanel product={data} variant={selection.variant} />
            <AddToListButton variantId={selection.variant?.id} productName={data.name ?? ''} />
            <ProductPerks />
            <ProductDetailsAccordion product={data} />
          </div>
        </div>
      </div>
      <RelatedProducts productId={data.productId} {...productSlots} />
      <ReviewsBand productId={data.productId} />
    </Container>
  );
}
