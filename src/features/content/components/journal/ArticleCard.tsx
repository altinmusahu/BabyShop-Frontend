import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { paths } from '@/shared/i18n/paths';
import { cn } from '@/shared/lib/cn';
import { tintClass } from '@/shared/lib/tint';
import type { ArticleSummary } from '@/features/content/api/journal';

/** A Journal card: illustration on its tint, topic and reading time, title. The card is the link. */
export function ArticleCard({
  article,
  headingLevel = 'h2',
}: {
  article: ArticleSummary;
  headingLevel?: 'h2' | 'h3';
}) {
  const t = useTranslations('journal');
  const locale = useLocale();
  const Heading = headingLevel;

  return (
    <article className="group relative flex flex-col gap-3">
      <div
        className={cn('grid aspect-[4/3] place-items-center rounded-card', tintClass[article.tint])}
      >
        <img
          src={article.illustrationUrl}
          alt=""
          loading="lazy"
          className="size-1/2 object-contain sticker transition-transform duration-500 ease-bounce group-hover:scale-105"
        />
      </div>
      <p className="eyebrow text-coeur">
        {article.topic.name} · {t('minutes', { count: article.readingMinutes })}
      </p>
      <Heading className="text-heading font-medium">
        <Link
          to={paths.article(locale, article.slug)}
          className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-2 focus-visible:after:outline-deep"
        >
          {article.title}
        </Link>
      </Heading>
    </article>
  );
}

/** "À la une": the featured article, large, on Ciel. */
export function FeaturedArticle({ article }: { article: ArticleSummary }) {
  const t = useTranslations('journal');
  const locale = useLocale();

  return (
    <article className="group relative grid gap-6 rounded-card bg-tint-ciel p-5 sm:p-8 md:grid-cols-[1.1fr_1fr] md:items-center">
      <div className="grid aspect-[4/3] place-items-center rounded-card bg-white">
        <img src={article.illustrationUrl} alt="" className="size-1/2 object-contain sticker" />
      </div>
      <div className="flex flex-col gap-3">
        <p className="eyebrow text-deep">
          {t('featured')} · {article.topic.name} · {t('minutes', { count: article.readingMinutes })}
        </p>
        <h2 className="text-title">
          <Link
            to={paths.article(locale, article.slug)}
            className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-deep"
          >
            {article.title}
          </Link>
        </h2>
        <p className="text-encre/80">{article.excerpt}</p>
      </div>
    </article>
  );
}
