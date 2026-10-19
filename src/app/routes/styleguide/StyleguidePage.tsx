import { Logo } from '@/shared/ui';
import { ActionsSection } from './ActionsSection';
import { CatalogSection } from './CatalogSection';
import { FeedbackSection } from './FeedbackSection';
import { FormsSection } from './FormsSection';
import { FoundationsSection } from './FoundationsSection';

const sections = [
  ['foundations', 'Foundations'],
  ['actions', 'Buttons'],
  ['catalog', 'Catalog'],
  ['forms', 'Forms'],
  ['feedback', 'Feedback'],
] as const;

/** Development only: every shared/ui component in every state, to check against the brand guide. */
export function StyleguidePage() {
  return (
    <div className="mx-auto max-w-[1220px] px-4 pb-24 sm:px-8">
      <title>Styleguide · babyin shop</title>
      <meta name="robots" content="noindex" />
      <header className="flex flex-wrap items-center justify-between gap-4 py-6">
        <Logo width={150} />
        <span
          data-cart-target
          aria-hidden="true"
          className="grid size-12 place-items-center rounded-full bg-tint-ciel"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          >
            <path d="M5 8h14l-1.2 11.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8z" />
            <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
          </svg>
        </span>
      </header>
      <nav aria-label="Styleguide" className="flex flex-wrap gap-x-5 gap-y-2 pb-6">
        {sections.map(([id, label]) => (
          <a
            key={id}
            href={`#${id}`}
            className="text-ui font-bold text-deep underline-offset-4 hover:underline"
          >
            {label}
          </a>
        ))}
      </nav>
      <main>
        <FoundationsSection />
        <ActionsSection />
        <CatalogSection />
        <FormsSection />
        <FeedbackSection />
      </main>
    </div>
  );
}
