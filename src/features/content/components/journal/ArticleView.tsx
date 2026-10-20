import { useTranslations } from 'use-intl';
import { Callout, DataTable } from '@/shared/ui';
import type { Article, ArticleBlock } from '@/features/content/api/journal';
import { ShareLinks } from './ShareLinks';

/** The Journal article's tinted head: topic, reading time, author, title, lead, illustration. */
export function ArticleHero({ article }: { article: Article }) {
  const t = useTranslations('journal');

  return (
    <header className="grid items-center gap-6 rounded-card bg-tint-ciel p-6 sm:p-10 md:grid-cols-[1fr_auto]">
      <div className="flex flex-col gap-4">
        <p className="eyebrow text-deep">
          {article.topic.name} · {t('readingTime', { count: article.readingMinutes })} ·{' '}
          {t('byAuthor', { author: article.author })}
        </p>
        <h1 className="text-title">{article.title}</h1>
        <p className="text-body sm:font-display sm:text-heading sm:font-normal">
          {article.excerpt}
        </p>
      </div>
      <img src={article.illustrationUrl} alt="" className="hidden w-44 sticker md:block" />
    </header>
  );
}

function Block({ block }: { block: ArticleBlock }) {
  switch (block.type) {
    case 'paragraph':
      return <p className="text-encre/85">{block.text}</p>;
    case 'heading':
      return <h2 className="mt-4 text-heading font-semibold sm:text-[1.75rem]">{block.text}</h2>;
    case 'table':
      return (
        <DataTable
          caption={block.caption}
          columns={block.columns}
          rows={block.rows.map((cells, index) => ({
            id: String(index),
            cells,
            highlight: index === block.highlightRow,
          }))}
        />
      );
    case 'tip':
      return <Callout tint="coeur">{block.text}</Callout>;
  }
}

/** The article's blocks, then the ways to share it. */
export function ArticleBody({ article }: { article: Article }) {
  return (
    <div className="flex flex-col gap-5">
      {article.blocks.map((block, index) => (
        <Block key={`${block.type}-${String(index)}`} block={block} />
      ))}
      <ShareLinks title={article.title} />
    </div>
  );
}
