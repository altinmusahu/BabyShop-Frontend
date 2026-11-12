import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { FeaturedProducts, type GridTile } from '@/features/catalog';
import { paths } from '@/shared/i18n/paths';
import { ArrowIcon, Container } from '@/shared/ui';
import { MobileTabBar } from '@/app/layouts/site/MobileTabBar';
import { PageMeta } from '@/app/routes/PageMeta';
import { productSlots } from '@/app/routes/shared/productSlots';
import { GiftBoxBand } from './sections/GiftBoxBand';
import { MoreProducts } from './sections/MoreProducts';
import { NewsletterBand } from './sections/NewsletterBand';
import { PriceStrip } from './sections/PriceStrip';
import { CollectionTile, QuoteTile } from './sections/PromoTiles';
import { Promises } from './sections/Promises';
import { Backdrop, ShopTop } from './sections/ShopTop';
import { SleepBand } from './sections/SleepBand';

/**
 * Tiles of the first grid. With 11 products they fill three rows of five on wide screens:
 * the collection takes two rows of the first column, the quote two columns of the third row.
 */
const mosaicTiles: GridTile[] = [
  {
    key: 'collection',
    at: 0,
    node: <CollectionTile />,
    className: 'col-span-full lg:col-span-1 lg:row-span-2',
  },
  { key: 'quote', at: 8, node: <QuoteTile />, className: 'col-span-full md:col-span-2' },
];

/**
 * Shop-first home: search and filters on top, then a dense product mosaic with editorial tiles,
 * small prices, a second selection, and the brand bands (gift box, sleep, promises, newsletter).
 */
export function HomePage() {
  const t = useTranslations('home');
  const locale = useLocale();

  return (
    <div className="relative isolate">
      <PageMeta title={t('metaTitle')} description={t('metaDescription')} />
      <Backdrop />
      <Container>
        <ShopTop />
        <FeaturedProducts
          {...productSlots}
          title={t('gridTitle')}
          tiles={mosaicTiles}
          limit={11}
          aside={
            <Link
              to={paths.shop(locale)}
              className="inline-flex items-center gap-1.5 text-ui font-extrabold text-deep hover:underline"
            >
              {t('seeAll')}
              <ArrowIcon className="size-4" />
            </Link>
          }
        />
      </Container>
      <PriceStrip />
      <Container>
        <MoreProducts />
        <GiftBoxBand />
        <SleepBand />
        <Promises />
        <NewsletterBand />
      </Container>
      <MobileTabBar />
    </div>
  );
}
