import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { FaqList, HelpTopics } from '@/features/content';
import { paths } from '@/shared/i18n/paths';
import { Button, buttonVariants, Card, CardTitle, Container, Heart } from '@/shared/ui';
import { PageMeta } from '../PageMeta';

/** `/fr/aide`: search the questions, help themes, the FAQ, and a person to talk to. */
export function HelpPage() {
  const t = useTranslations('help');
  const locale = useLocale();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const [value, setValue] = useState(query);

  return (
    <Container className="flex flex-col gap-8 py-8 sm:py-12">
      <PageMeta title={t('metaTitle')} />
      <section className="flex flex-col gap-6 rounded-card bg-tint-ciel p-6 sm:p-12">
        <h1 className="text-title sm:text-hero">{t('title')}</h1>
        <form
          role="search"
          className="flex max-w-3xl items-center gap-2 rounded-full bg-white p-1.5 pl-5"
          onSubmit={(event) => {
            event.preventDefault();
            setParams(value.trim() ? { q: value.trim() } : {}, {
              replace: true,
              preventScrollReset: true,
            });
            document.getElementById('faq-title')?.scrollIntoView({ block: 'start' });
          }}
        >
          <label htmlFor="help-search" className="sr-only">
            {t('searchLabel')}
          </label>
          <input
            id="help-search"
            type="search"
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
            }}
            placeholder={t('searchPlaceholder')}
            className="min-h-12 min-w-0 flex-1 bg-transparent outline-none placeholder:text-encre/50"
          />
          <Button type="submit">{t('search')}</Button>
        </form>
      </section>
      <HelpTopics />
      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <FaqList query={query} />
        <Card tone="coeur" className="flex flex-col gap-4 self-start">
          <Heart className="text-[3.5rem]" />
          <CardTitle>{t('notFoundTitle')}</CardTitle>
          <p className="text-encre/80">{t('notFoundBody')}</p>
          <Link to={paths.contact(locale)} className={buttonVariants({ className: 'self-start' })}>
            {t('contactCta')}
          </Link>
        </Card>
      </div>
    </Container>
  );
}
