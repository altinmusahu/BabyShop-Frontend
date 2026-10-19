import { isRouteErrorResponse, useRouteError } from 'react-router';
import { useTranslations } from 'use-intl';
import { Button, Sun } from '@/shared/ui';
import { NotFoundPage } from './NotFoundPage';

export function RouteError() {
  const error = useRouteError();
  const t = useTranslations('errors');

  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />;

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center gap-5 px-4 text-center">
      <Sun className="w-28" />
      <h1 className="text-title">{t('crashTitle')}</h1>
      <p>{t('generic')}</p>
      <Button
        onClick={() => {
          window.location.reload();
        }}
      >
        {t('reload')}
      </Button>
    </main>
  );
}
