import { redirect, type LoaderFunctionArgs } from 'react-router';
import { isLocale, preferredLocale } from '@/shared/i18n/config';
import { loadMessages } from '@/shared/i18n/messages';

export async function localeLoader({ params, request }: LoaderFunctionArgs) {
  if (!isLocale(params.locale)) {
    // `/panier` → `/fr/panier`: keep the path, add the visitor's language.
    const { pathname, search } = new URL(request.url);
    throw redirect(`/${preferredLocale(navigator.languages)}${pathname}${search}`);
  }
  return { locale: params.locale, messages: await loadMessages(params.locale) };
}
