import { useTranslations } from 'use-intl';
import { JournalIndex } from '@/features/content';
import { Container } from '@/shared/ui';
import { PageMeta } from '../PageMeta';
import { PageHeading } from '../shared/PageHeading';

/** `/fr/journal?theme=sommeil`: calm advice by topic. */
export function JournalPage() {
  const t = useTranslations('journal');

  return (
    <Container className="flex flex-col gap-8 py-8 sm:py-12">
      <PageMeta title={t('metaTitle')} description={t('metaDescription')} />
      <PageHeading eyebrow={t('eyebrow')} title={t('title')} />
      <JournalIndex />
    </Container>
  );
}
