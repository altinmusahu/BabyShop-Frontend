import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { paths } from '@/shared/i18n/paths';
import { Accordion } from '@/shared/ui';
import type { ProductDetails } from '@/features/catalog/api/schemas';

/** Material & care, delivery & returns, under the buy button. */
export function ProductDetailsAccordion({ product }: { product: ProductDetails }) {
  const t = useTranslations('product');
  const locale = useLocale();

  return (
    <Accordion
      headingLevel="h2"
      defaultOpen={['care']}
      className="border-t-2 border-line"
      items={[
        ...(product.care
          ? [{ id: 'care', title: t('careTitle'), content: <p>{product.care}</p> }]
          : []),
        {
          id: 'delivery',
          title: t('deliveryTitle'),
          content: (
            <p>
              {t('deliveryBody')}{' '}
              <Link to={paths.deliveryReturns(locale)} className="link">
                {t('deliveryLink')}
              </Link>
            </p>
          ),
        },
      ]}
    />
  );
}
