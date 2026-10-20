import { useNavigate, useSearchParams } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { TrackingLookupForm } from '@/features/orders';
import { paths } from '@/shared/i18n/paths';
import { Container } from '@/shared/ui';
import { PageMeta } from '../PageMeta';

/** `/fr/suivi`: order number + e-mail or NPA, no account needed. */
export function TrackPage() {
  const t = useTranslations('tracking');
  const locale = useLocale();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  return (
    <Container className="py-8 sm:py-12">
      <PageMeta title={t('metaTitle')} />
      <div className="grid items-center gap-8 rounded-card bg-tint-ciel p-6 sm:p-12 md:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-col gap-4">
          <p className="eyebrow text-deep">{t('eyebrow')}</p>
          <h1 className="text-title sm:text-hero">{t('title')}</h1>
          <p className="text-body sm:text-heading sm:font-normal">{t('lead')}</p>
          <img
            src="/illustrations/gift-sky.svg"
            alt=""
            className="mt-6 hidden w-36 sticker md:block"
          />
        </div>
        <div className="rounded-card bg-white p-6 sm:p-10">
          <TrackingLookupForm
            defaultOrderNumber={params.get('commande') ?? ''}
            onFound={(orderNumber, code) => {
              void navigate(paths.trackResult(locale, orderNumber, code));
            }}
          />
        </div>
      </div>
    </Container>
  );
}
