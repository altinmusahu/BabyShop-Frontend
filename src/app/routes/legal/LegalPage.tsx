import { useParams } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { LegalDocumentView } from '@/features/content';
import { legalDocuments, paths, type LegalDocument } from '@/shared/i18n/paths';
import { ChipLink, Container } from '@/shared/ui';
import { NotFoundPage } from '../NotFoundPage';
import { PageMeta } from '../PageMeta';

const isDocument = (value: string | undefined): value is LegalDocument =>
  legalDocuments.some((document) => document === value);

/** `/fr/informations-legales/cgv`: the four documents as tabs, each with its table of contents. */
export function LegalPage() {
  const t = useTranslations('legal');
  const locale = useLocale();
  const { document } = useParams();
  if (!isDocument(document)) return <NotFoundPage />;

  return (
    <Container className="flex flex-col gap-8 py-8 sm:py-12">
      <PageMeta title={`${t(`tabs.${document}`)} · ${t('metaTitle')}`} />
      <h1 className="text-title sm:text-hero">{t('title')}</h1>
      <nav aria-label={t('tabsLabel')} className="-mx-4 overflow-x-auto px-4">
        <ul className="flex w-max gap-2">
          {legalDocuments.map((item) => (
            <li key={item}>
              <ChipLink to={paths.legal(locale, item)} current={item === document}>
                {t(`tabs.${item}`)}
              </ChipLink>
            </li>
          ))}
        </ul>
      </nav>
      <LegalDocumentView document={document} />
    </Container>
  );
}
