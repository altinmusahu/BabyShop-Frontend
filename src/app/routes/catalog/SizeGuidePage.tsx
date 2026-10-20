import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { SizeGuideTable } from '@/features/catalog';
import { paths } from '@/shared/i18n/paths';
import { Breadcrumbs, Card, CardTitle, Container } from '@/shared/ui';
import { PageMeta } from '../PageMeta';
import { PageHeading } from '../shared/PageHeading';

const tips = [
  { id: 'between', tone: 'menthe' },
  { id: 'gift', tone: 'peche' },
  { id: 'sleepingBags', tone: 'ciel' },
] as const;

/** `/fr/guide-des-tailles`: the table, three tips, and a way to ask. */
export function SizeGuidePage() {
  const t = useTranslations('sizeGuide');
  const tCommon = useTranslations('common');
  const tHelp = useTranslations('help');
  const locale = useLocale();

  return (
    <Container className="flex flex-col gap-8 py-6 sm:py-8">
      <PageMeta title={t('metaTitle')} description={t('metaDescription')} />
      <Breadcrumbs
        items={[
          { label: tCommon('home'), href: paths.home(locale) },
          { label: tHelp('breadcrumb'), href: paths.help(locale) },
          { label: t('title') },
        ]}
      />
      <PageHeading title={t('title')} lead={t('lead')} />
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <SizeGuideTable />
        <div className="flex flex-col gap-4">
          {tips.map((tip) => (
            <Card key={tip.id} tone={tip.tone}>
              <CardTitle>{t(`${tip.id}Title`)}</CardTitle>
              <p className="mt-2 text-encre/80">{t(`${tip.id}Body`)}</p>
            </Card>
          ))}
        </div>
      </div>
      <p className="text-encre/80">
        {t.rich('note', {
          link: (chunks) => (
            <Link to={paths.contact(locale)} className="link">
              {chunks}
            </Link>
          ),
        })}
      </p>
    </Container>
  );
}
