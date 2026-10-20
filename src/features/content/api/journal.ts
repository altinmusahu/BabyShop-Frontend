import { queryOptions } from '@tanstack/react-query';
import { z } from 'zod/mini';
import { pendingApi, unwrapAs } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import type { Locale } from '@/shared/i18n/config';

const tintSchema = z.enum(['peche', 'menthe', 'ciel', 'soleil', 'coeur']);
const topicSchema = z.object({ slug: z.string(), name: z.string() });

/** A Journal article as listed (requested, docs/api-needs.md). */
export const articleSummarySchema = z.object({
  slug: z.string(),
  title: z.string(),
  excerpt: z.string(),
  topic: topicSchema,
  readingMinutes: z.number(),
  illustrationUrl: z.string(),
  tint: tintSchema,
  featured: z.boolean(),
  publishedAt: z.string(),
});
export type ArticleSummary = z.output<typeof articleSummarySchema>;

/** The article body as typed blocks, so the shop's styles apply and no HTML is injected. */
const blockSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('paragraph'), text: z.string() }),
  z.object({ type: z.literal('heading'), text: z.string() }),
  z.object({
    type: z.literal('table'),
    caption: z.string(),
    columns: z.array(z.string()),
    rows: z.array(z.array(z.string())),
    highlightRow: z.nullable(z.number()),
  }),
  z.object({ type: z.literal('tip'), text: z.string() }),
]);
export type ArticleBlock = z.output<typeof blockSchema>;

export const articleSchema = z.extend(articleSummarySchema, {
  author: z.string(),
  blocks: z.array(blockSchema),
  citedProductIds: z.array(z.string()),
});
export type Article = z.output<typeof articleSchema>;

const journalSchema = z.object({
  topics: z.array(topicSchema),
  articles: z.array(articleSummarySchema),
});

export const journalQueries = {
  list: (locale: Locale, topic: string | null) =>
    queryOptions({
      queryKey: queryKeys.journal(locale, topic),
      queryFn: ({ signal }) =>
        unwrapAs(
          journalSchema,
          pendingApi.GET('/api/journal', {
            params: { query: { language: locale, topic: topic ?? undefined } },
            signal,
          }),
        ),
      staleTime: 10 * 60_000,
    }),

  article: (slug: string, locale: Locale) =>
    queryOptions({
      queryKey: queryKeys.article(slug, locale),
      queryFn: ({ signal }) =>
        unwrapAs(
          articleSchema,
          pendingApi.GET('/api/journal/{slug}', {
            params: { path: { slug }, query: { language: locale } },
            signal,
          }),
        ),
      staleTime: 10 * 60_000,
    }),
};
