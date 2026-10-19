import { useEffect } from 'react';
import { Outlet, ScrollRestoration, useLoaderData } from 'react-router';
import { IntlProvider } from 'use-intl';
import { timeZone } from '@/shared/i18n/config';
import { ToastProvider } from '@/shared/ui';
import type { localeLoader } from './localeLoader';

export function LocaleLayout() {
  const { locale, messages } = useLoaderData<typeof localeLoader>();

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <IntlProvider locale={locale} messages={messages} timeZone={timeZone}>
      <ToastProvider>
        <ScrollRestoration />
        <Outlet />
      </ToastProvider>
    </IntlProvider>
  );
}
