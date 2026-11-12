import { useQuery } from '@tanstack/react-query';
import { useRef } from 'react';
import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { catalogQueries } from '@/features/catalog';
import { paths } from '@/shared/i18n/paths';
import { productTint } from '@/shared/lib/tint';
import { ChevronIcon, Container, ProductCard } from '@/shared/ui';
import { productSlots } from '@/app/routes/shared/productSlots';

const MAX_PRICE = 20;

const arrowButton =
  'grid size-11 cursor-pointer place-items-center rounded-full transition-transform hover:-translate-y-px';

/**
 * "Petits prix, grands sourires": a sideways strip of products under CHF 20, on Soleil. Hidden
 * when there is nothing to show (the rest of the page does not depend on it).
 */
export function PriceStrip() {
  const t = useTranslations('home');
  const locale = useLocale();
  const listRef = useRef<HTMLUListElement>(null);
  const { data } = useQuery(
    catalogQueries.listing({ locale, maxPrice: MAX_PRICE, sort: 'prix-asc', pageSize: 12 }),
  );
  const items = data?.items ?? [];
  if (items.length === 0) return null;

  const scroll = (direction: 1 | -1) => {
    const list = listRef.current;
    if (list) list.scrollBy({ left: direction * list.clientWidth * 0.8, behavior: 'smooth' });
  };

  return (
    <section aria-labelledby="small-prices-title" className="bg-tint-soleil py-8 sm:py-10">
      <Container>
        <div className="mb-5 flex items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p className="eyebrow text-deep">{t('smallPricesEyebrow')}</p>
            <h2
              id="small-prices-title"
              className="font-display text-[1.75rem] leading-tight font-semibold"
            >
              <Link
                to={`${paths.shop(locale)}?prix=${String(MAX_PRICE)}`}
                className="hover:underline"
              >
                {t('smallPricesTitle')}
              </Link>
            </h2>
          </div>
          <div className="flex gap-2 max-sm:hidden">
            <button
              type="button"
              aria-label={t('previous')}
              onClick={() => {
                scroll(-1);
              }}
              className={`${arrowButton} bg-white`}
            >
              <ChevronIcon direction="left" className="size-5" />
            </button>
            <button
              type="button"
              aria-label={t('next')}
              onClick={() => {
                scroll(1);
              }}
              className={`${arrowButton} bg-encre text-white`}
            >
              <ChevronIcon className="size-5" />
            </button>
          </div>
        </div>

        <ul
          ref={listRef}
          className="-mx-4 flex snap-x snap-mandatory [scrollbar-width:none] gap-3 overflow-x-auto scroll-smooth px-4 pb-2 sm:mx-0 sm:gap-4 sm:px-0"
        >
          {items.map((product) => (
            <li
              key={product.productId}
              className="w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-[calc((100%-5rem)/6)]"
            >
              <ProductCard
                productId={product.productId}
                href={paths.product(locale, product.productId)}
                name={product.name ?? ''}
                image={product.primaryImageUrl ? { src: product.primaryImageUrl, alt: '' } : null}
                amount={product.fromPrice ?? 0}
                tint={productTint(product.productId)}
                favorite={productSlots.renderFavorite(product)}
                action={productSlots.renderAction(product)}
                size="sm"
                className="h-full rounded-card bg-white p-2 pb-3"
              />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
