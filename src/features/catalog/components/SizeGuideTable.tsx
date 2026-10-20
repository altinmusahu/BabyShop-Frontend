import { useLocale, useTranslations } from 'use-intl';
import { DataTable } from '@/shared/ui';
import { sizeGuide, type SizeRow } from '../lib/sizeGuide';

/** Size · age · baby's length · weight, newborn sizes washed in Soleil. */
export function SizeGuideTable() {
  const t = useTranslations('sizeGuide');
  const locale = useLocale();
  const number = new Intl.NumberFormat(`${locale}-CH`, { maximumFractionDigits: 1 });

  const age = (row: SizeRow) => {
    if (row.age.kind === 'preemie') return t('preemie');
    if (row.age.kind === 'birth') return t('birth');
    return t('months', { from: row.age.from, to: row.age.to });
  };
  const weight = (row: SizeRow) =>
    row.weight.from === null
      ? t('weightUpTo', { to: number.format(row.weight.to) })
      : t('weightRange', {
          from: number.format(row.weight.from),
          to: number.format(row.weight.to),
        });

  return (
    <DataTable
      caption={t('tableCaption')}
      columns={[t('columnSize'), t('columnAge'), t('columnLength'), t('columnWeight')]}
      rows={sizeGuide.map((row) => ({
        id: row.size,
        highlight: row.highlight,
        cells: [
          row.size,
          age(row),
          t('lengthRange', { from: row.length.from, to: row.length.to }),
          weight(row),
        ],
      }))}
    />
  );
}
