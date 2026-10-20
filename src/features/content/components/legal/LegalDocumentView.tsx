import { useTranslations } from 'use-intl';
import type { LegalDocument } from '@/shared/i18n/paths';
import { cn } from '@/shared/lib/cn';
import { isLegalSections } from '@/features/content/lib/legal';

/** A legal text: table of contents on the left, numbered sections on the right. */
export function LegalDocumentView({ document }: { document: LegalDocument }) {
  const t = useTranslations('legal');
  const raw: unknown = t.raw(`documents.${document}.sections`);
  const sections = isLegalSections(raw) ? raw : [];

  return (
    <div className="grid gap-8 lg:grid-cols-[18rem_1fr]">
      <nav aria-label={t('tocLabel')} className="lg:sticky lg:top-28 lg:self-start">
        <ol className="flex flex-col gap-1 rounded-card bg-white p-3 ring-2 ring-line ring-inset">
          {sections.map((section, index) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className={cn(
                  'block rounded-age px-4 py-2.5 font-extrabold hover:bg-tint-soleil',
                  index === 0 && 'bg-tint-soleil',
                )}
              >
                {index + 1}. {section.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <article className="flex max-w-[48rem] flex-col gap-6">
        <p className="font-bold text-encre/65">{t('version', { date: t('versionDate') })}</p>
        {sections.map((section, index) => (
          <section
            key={section.id}
            id={section.id}
            aria-labelledby={`${section.id}-title`}
            className="scroll-mt-28"
          >
            <h2 id={`${section.id}-title`} className="text-heading font-semibold sm:text-[1.75rem]">
              {index + 1}. {section.title}
            </h2>
            <p className="mt-3 text-encre/85">{section.body}</p>
          </section>
        ))}
        <p className="rounded-card bg-tint-ciel px-6 py-5 font-bold">{t('imprintLine')}</p>
      </article>
    </div>
  );
}
