import { useTranslations } from 'use-intl';
import { CategoryBubbles, FeaturedProducts, ShopByAge } from '@/features/catalog';
import { Container } from '@/shared/ui';
import { PageMeta } from '../PageMeta';
import { ProductAddButton } from './ProductAddButton';
import { BirthListBand } from './sections/BirthListBand';
import { GiftBoxBand } from './sections/GiftBoxBand';
import { Hero } from './sections/Hero';
import { InsuranceBand } from './sections/InsuranceBand';
import { NewsletterBand } from './sections/NewsletterBand';
import { Promises } from './sections/Promises';
import { SleepBand } from './sections/SleepBand';

export function HomePage() {
  const t = useTranslations('home');

  return (
    <>
      <PageMeta title={t('metaTitle')} description={t('metaDescription')} />
      <Hero />
      <Container>
        <ShopByAge />
        <CategoryBubbles />
        <FeaturedProducts renderAction={(product) => <ProductAddButton product={product} />} />
        <GiftBoxBand />
        <BirthListBand />
        <SleepBand />
        <InsuranceBand />
        <Promises />
        <NewsletterBand />
      </Container>
    </>
  );
}
