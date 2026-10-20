import { useLocation } from 'react-router';
import { defaultLocale, locales } from '@/shared/i18n/config';

const ORIGIN = 'https://shop.babyin.ch';

type PageMetaProps = { title: string; description?: string | undefined };

/**
 * Title, description, canonical URL and the same page in the other languages (hreflang).
 * React 19 moves these tags into <head>.
 */
export function PageMeta({ title, description }: PageMetaProps) {
  const { pathname } = useLocation();
  const inLocale = (locale: string) =>
    `${ORIGIN}${pathname.replace(/^\/[a-z]{2}(?=\/|$)/, `/${locale}`)}`;

  return (
    <>
      <title>{title}</title>
      {description && <meta name="description" content={description} />}
      <link rel="canonical" href={`${ORIGIN}${pathname}`} />
      {locales.map((locale) => (
        <link key={locale} rel="alternate" hrefLang={`${locale}-CH`} href={inLocale(locale)} />
      ))}
      <link rel="alternate" hrefLang="x-default" href={inLocale(defaultLocale)} />
    </>
  );
}
