import { HttpResponse, http } from 'msw';
import { categories, productListItem, products } from '../fixtures/catalog';
import { articleDetails, articles, articleSummary, topics } from '../fixtures/journal';
import { matchesQuery } from './catalog';
import { badRequest, language, noContent, normalize, notFound } from './http';

/** Edit distance, to suggest "poussette" for "pousette". */
function distance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    let previous = row[0] ?? 0;
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const current = row[j] ?? 0;
      row[j] = Math.min(
        current + 1,
        (row[j - 1] ?? 0) + 1,
        previous + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      previous = current;
    }
  }
  return row[b.length] ?? 0;
}

const vocabulary = [
  ...new Set(
    products
      .flatMap((product) => normalize(product.name).split(/[^a-z0-9]+/))
      .filter((word) => word.length > 3),
  ),
];

function suggestion(q: string) {
  const word = normalize(q).trim();
  const best = vocabulary
    .map((candidate) => ({ candidate, score: distance(word, candidate) }))
    .toSorted((a, b) => a.score - b.score)[0];
  return best && best.score > 0 && best.score <= 2 ? best.candidate : null;
}

export const contentHandlers = [
  http.get('*/api/search', ({ request }) => {
    const url = new URL(request.url);
    const lang = language(url);
    const q = url.searchParams.get('q')?.trim() ?? '';
    const matching = q ? products.filter((product) => matchesQuery(product, q)) : [];
    const relatedArticles = q
      ? articles.filter((article) =>
          normalize(`${article.title} ${article.excerpt}`).includes(normalize(q).replace(/s$/, '')),
        )
      : [];
    return HttpResponse.json({
      query: q,
      totalCount: matching.length,
      products: matching.slice(0, 12).map(productListItem),
      categories: categories.flatMap((category) => {
        const count = matching.filter((product) => product.category === category.slug).length;
        return count > 0 ? [{ slug: category.slug, name: category.names[lang], count }] : [];
      }),
      articles: relatedArticles.map(articleSummary),
      suggestion: matching.length === 0 && q ? suggestion(q) : null,
    });
  }),

  http.get('*/api/journal', ({ request }) => {
    const topic = new URL(request.url).searchParams.get('topic');
    const inTopic = articles.filter((article) => !topic || article.topic === topic);
    return HttpResponse.json({ topics, articles: inTopic.map(articleSummary) });
  }),

  http.get('*/api/journal/:slug', ({ params }) => {
    const article = articles.find((candidate) => candidate.slug === params.slug);
    return article ? HttpResponse.json(articleDetails(article)) : notFound();
  }),

  http.post('*/api/contact', async ({ request }) => {
    const type = request.headers.get('Content-Type') ?? '';
    const fields = type.includes('multipart/form-data')
      ? Object.fromEntries(await request.formData())
      : ((await request.json()) as Record<string, unknown>);
    if (typeof fields.message !== 'string' || fields.message.trim().length < 5) {
      return badRequest(
        'Votre message est un peu court : dites-nous en quelques mots ce qui se passe.',
      );
    }
    return noContent();
  }),
];
