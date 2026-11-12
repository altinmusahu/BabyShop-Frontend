import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useLocale, useTranslations } from 'use-intl';
import {
  catalogQueries,
  ProductGrid,
  ProductGridSkeleton,
  type GridTile,
  type Sort,
} from '@/features/catalog';
import { Button, Chip, ErrorNotice } from '@/shared/ui';
import { productSlots } from '@/app/routes/shared/productSlots';
import { BirthListTile, InsuranceTile } from './PromoTiles';

const tabs = [
  { key: 'tabForYou', sort: 'populaires' },
  { key: 'tabNew', sort: 'nouveautes' },
  { key: 'tabGentlePrices', sort: 'prix-asc' },
] as const satisfies readonly { key: string; sort: Sort }[];
type Tab = (typeof tabs)[number];

/** 7 products + the two tiles fill two rows of five; each "Voir plus" adds two more rows. */
const FIRST_PAGE = 7;
const STEP = 10;

const tiles: GridTile[] = [
  { key: 'birth-list', at: 2, node: <BirthListTile />, className: 'col-span-2' },
  { key: 'insurance', at: 6, node: <InsuranceTile /> },
];

/** "Encore plus de douceur": a second selection with tabs, tiles and "Voir plus". */
export function MoreProducts() {
  const t = useTranslations('home');
  const locale = useLocale();
  const [tab, setTab] = useState<Tab>(tabs[0]);
  const [pageSize, setPageSize] = useState(FIRST_PAGE);
  const products = useQuery(
    catalogQueries.listing({
      locale,
      sort: tab.sort === 'populaires' ? undefined : tab.sort,
      pageSize,
    }),
  );
  const hasMore = products.data ? products.data.totalCount > products.data.items.length : false;

  return (
    <section aria-labelledby="more-title" className="py-10 sm:py-14">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <h2 id="more-title" className="font-display text-[1.75rem] leading-tight font-semibold">
          {t('moreTitle')}
        </h2>
        <div role="group" aria-label={t('moreTabsLabel')} className="flex flex-wrap gap-2">
          {tabs.map((candidate) => (
            <Chip
              key={candidate.key}
              selected={candidate.key === tab.key}
              className="min-h-9 px-3.5 text-small"
              onClick={() => {
                setTab(candidate);
                setPageSize(FIRST_PAGE);
              }}
            >
              {t(candidate.key)}
            </Chip>
          ))}
        </div>
      </div>

      {products.isError ? (
        <ErrorNotice
          error={products.error}
          onRetry={() => {
            void products.refetch();
          }}
        />
      ) : products.isPending ? (
        <ProductGridSkeleton count={FIRST_PAGE} columnCount={5} />
      ) : (
        <ProductGrid
          products={products.data.items}
          tiles={tiles}
          columnCount={5}
          stale={products.isPlaceholderData && pageSize === FIRST_PAGE}
          {...productSlots}
        />
      )}

      {hasMore && (
        <div className="mt-10 flex justify-center">
          <Button
            className="bg-encre [--edge:#000]"
            loading={products.isPlaceholderData}
            onClick={() => {
              setPageSize((size) => size + STEP);
            }}
          >
            {t('moreButton')}
          </Button>
        </div>
      )}
    </section>
  );
}
