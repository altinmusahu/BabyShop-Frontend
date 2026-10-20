import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { paths } from '@/shared/i18n/paths';
import type { CategoryDetails } from '../api/schemas';

/** "Bien choisir les vêtements de bébé": the shop's advice under a category's products. */
export function CategoryAdvice({ advice }: { advice: NonNullable<CategoryDetails['advice']> }) {
  const t = useTranslations('catalog');
  const locale = useLocale();

  return (
    <section
      aria-labelledby="category-advice"
      className="mt-6 rounded-card bg-tint-soleil p-6 sm:p-8"
    >
      <h2 id="category-advice" className="text-heading font-medium">
        {advice.title}
      </h2>
      <p className="mt-2">
        {advice.body}{' '}
        {t.rich('adviceSizeGuide', {
          guide: (chunks) => (
            <Link to={paths.sizeGuide(locale)} className="link">
              {chunks}
            </Link>
          ),
        })}
      </p>
    </section>
  );
}
