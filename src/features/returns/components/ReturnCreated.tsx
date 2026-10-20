import type { ReactNode } from 'react';
import { useTranslations } from 'use-intl';
import { Card } from '@/shared/ui';
import type { CreatedReturn } from '../api/returns';

/** After validation: the QR code (or label) to show at La Poste, and what happens next. */
export function ReturnCreated({
  created,
  actions,
}: {
  created: CreatedReturn;
  actions: ReactNode;
}) {
  const t = useTranslations('returns');
  const image = created.qrCodeUrl ?? created.labelUrl;

  return (
    <Card tone="menthe" className="grid items-center gap-8 md:grid-cols-[auto_1fr]">
      {image && <img src={image} alt={t('qrAlt')} className="size-48 rounded-card bg-white p-3" />}
      <div className="flex flex-col gap-3" role="status">
        <p className="eyebrow text-sapin">{t('createdEyebrow', { number: created.number })}</p>
        <h2 className="text-title">{t('createdTitle')}</h2>
        <p>
          {created.qrCodeUrl
            ? t('createdQr')
            : created.labelUrl
              ? t('createdLabel')
              : t('createdPickup')}
        </p>
        {created.labelUrl && (
          <a href={created.labelUrl} download className="link self-start">
            {t('downloadLabel')}
          </a>
        )}
        <div className="mt-2 flex flex-wrap gap-3">{actions}</div>
      </div>
    </Card>
  );
}
