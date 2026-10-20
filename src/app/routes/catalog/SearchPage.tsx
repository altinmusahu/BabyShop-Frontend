import { useSearchParams } from 'react-router';
import { useTranslations } from 'use-intl';
import { PopularSearches, SearchBox, SearchResults } from '@/features/catalog';
import { Container } from '@/shared/ui';
import { PageMeta } from '../PageMeta';
import { productSlots } from '../shared/productSlots';

/** `/fr/recherche?q=gigoteuse`: the big field, frequent searches, then results or kind help. */
export function SearchPage() {
  const t = useTranslations('search');
  const [params] = useSearchParams();
  const q = params.get('q')?.trim() ?? '';

  return (
    <Container className="flex flex-col gap-6 py-8 sm:py-12">
      <PageMeta title={q ? t('metaTitleFor', { q }) : t('metaTitle')} />
      <meta name="robots" content="noindex" />
      <h1 className="sr-only">{t('title')}</h1>
      <SearchBox key={q} initialQuery={q} />
      <PopularSearches current={q} />
      {q && (
        <div className="pt-4">
          <SearchResults q={q} {...productSlots} />
        </div>
      )}
    </Container>
  );
}
