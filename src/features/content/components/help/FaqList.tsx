import { useTranslations } from 'use-intl';
import { Accordion } from '@/shared/ui';
import { faqIds } from '@/features/content/lib/faq';

/** The questions people ask most, filtered by what was typed in the help search. */
export function FaqList({ query }: { query: string }) {
  const t = useTranslations('help');
  const words = query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const matching = faqIds.filter((id) => {
    const text = `${t(`faq.${id}.q`)} ${t(`faq.${id}.a`)}`.toLocaleLowerCase();
    return words.every((word) => text.includes(word));
  });

  return (
    <section aria-labelledby="faq-title" className="flex flex-col gap-4">
      <h2 id="faq-title" className="text-title">
        {t('faqTitle')}
      </h2>
      {matching.length === 0 ? (
        <p role="status" className="font-bold">
          {t('noMatch', { query })}
        </p>
      ) : (
        <Accordion
          defaultOpen={query ? [] : [faqIds[0]]}
          items={matching.map((id) => ({
            id,
            title: t(`faq.${id}.q`),
            content: <p>{t(`faq.${id}.a`)}</p>,
          }))}
        />
      )}
    </section>
  );
}
