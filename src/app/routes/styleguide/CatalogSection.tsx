import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { AgeCard, Button, flyHeart, Price, ProductCard, StockNote, useToast } from '@/shared/ui';
import { PlusIcon } from './ActionsSection';
import { sampleAges, sampleProducts } from './samples';
import { Demo, Section } from './Section';

export function CatalogSection() {
  const t = useTranslations('product');
  const toast = useToast();
  const [age, setAge] = useState<string | null>('3-6');

  return (
    <Section id="catalog" title="Catalog">
      <Demo
        label="AgeCard · filter toggle (3–6 selected)"
        className="grid grid-cols-2 items-stretch gap-3 lg:grid-cols-4"
      >
        {sampleAges.map((range) => (
          <AgeCard
            key={range.code}
            ageLabel={range.label}
            sizeLabel={range.sizeLabel}
            tone={range.tone}
            selected={age === range.code}
            onClick={() => {
              setAge(age === range.code ? null : range.code);
            }}
          />
        ))}
      </Demo>

      <Demo label="ProductCard · badge, offer, low stock, out of stock — click + to see the heart fly to the cart">
        <div className="grid w-full grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-4 md:gap-x-5">
          {sampleProducts.map((product) => (
            <ProductCard
              key={product.productId}
              {...product}
              href="#catalog"
              action={
                <Button
                  variant="icon"
                  aria-label={t('add', { name: product.name })}
                  disabled={product.available === 0}
                  onClick={(event) => {
                    void flyHeart(event.currentTarget);
                    toast(t('addedToCart', { name: product.name }));
                  }}
                >
                  <PlusIcon />
                </Button>
              }
            />
          ))}
        </div>
      </Demo>

      <Demo label="Price · regular, offer, large amount">
        <Price amount={24.9} className="text-body" />
        <Price amount={59} compareAtAmount={69} className="text-body" />
        <Price amount={1249} className="text-heading" />
      </Demo>

      <Demo label="StockNote · 3 left, 0 left (nothing above 3)">
        <StockNote available={3} />
        <StockNote available={0} />
      </Demo>
    </Section>
  );
}
