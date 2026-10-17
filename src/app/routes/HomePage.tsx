import { useTranslations } from 'use-intl';
import { Logo, Sun } from '@/shared/ui';

/** Placeholder until the real home page lands in Phase 1. */
export function HomePage() {
  const t = useTranslations();

  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col items-center justify-center gap-6 px-4 text-center">
      <title>{t('common.siteName')}</title>
      <Logo width={220} />
      <div className="relative">
        <Sun className="absolute -top-10 -right-6 -z-10 w-32 sm:w-44" />
        <h1 className="text-hero">{t('home.title')}</h1>
      </div>
      <p>{t('home.soon')}</p>
    </main>
  );
}
