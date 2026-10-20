import { useQuery } from '@tanstack/react-query';
import type { UseFormRegister } from 'react-hook-form';
import { useLocale, useTranslations } from 'use-intl';
import { catalogQueries } from '@/features/catalog';
import { ItemThumb, Price, Skeleton } from '@/shared/ui';
import type { CreateListValues } from '@/features/birthList/schemas/birthListSchemas';

/** Step 3 "Premières envies": the essentials the team recommends, ticked in one go. */
export function WishesStep({ register }: { register: UseFormRegister<CreateListValues> }) {
  const t = useTranslations('birthList');
  const locale = useLocale();
  const suggestions = useQuery(
    catalogQueries.listing({ locale, ages: ['0-3'], inStock: true, pageSize: 8 }),
  );

  return (
    <fieldset className="flex flex-col gap-4 border-0 p-0">
      <legend className="mb-1 text-heading font-medium">{t('firstWishes')}</legend>
      <p className="text-encre/75">{t('firstWishesBody')}</p>
      {suggestions.isPending && <Skeleton className="h-64" />}
      <ul className="grid gap-3 sm:grid-cols-2">
        {suggestions.data?.items.map((product) => (
          <li key={product.productId}>
            <label className="flex cursor-pointer items-center gap-4 rounded-card bg-white p-3 ring-2 ring-line ring-inset has-checked:bg-lilas has-checked:ring-3 has-checked:ring-deep">
              <input
                type="checkbox"
                value={product.defaultVariantId}
                {...register('variantIds')}
                className="size-5 shrink-0 accent-deep"
              />
              <ItemThumb src={product.primaryImageUrl} seed={product.productId} size="sm" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="leading-tight font-bold">{product.name}</span>
                <Price amount={product.fromPrice ?? 0} className="text-small" />
              </span>
            </label>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}
