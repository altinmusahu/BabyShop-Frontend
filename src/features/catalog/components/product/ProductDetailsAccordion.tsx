import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { paths } from '@/shared/i18n/paths';
import { Accordion } from '@/shared/ui';

/** Delivery & returns, under the buy button. */
export function ProductDetailsAccordion() {
  const t = useTranslations('product');
  const locale = useLocale();

  return (
    <Accordion
      headingLevel="h2"
      className="border-t-2 border-line"
      items={[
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
