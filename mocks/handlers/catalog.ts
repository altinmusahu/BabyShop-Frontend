import { HttpResponse, http } from 'msw';
import { ageRanges } from '../fixtures/ageRanges';
import {
  categories,
  categoryResponse,
  productDetails,
  productListItem,
  products,
  shippingMethods,
} from '../fixtures/catalog';

type Language = 'fr' | 'de' | 'it' | 'en';
const language = (url: URL): Language => {
  const value = url.searchParams.get('language');
  return value === 'de' || value === 'it' || value === 'en' ? value : 'fr';
};

export const catalogHandlers = [
  http.get('*/api/age-ranges', () => HttpResponse.json(ageRanges)),

  http.get('*/api/categories', ({ request }) => {
    const lang = language(new URL(request.url));
    return HttpResponse.json(categories.map((category) => categoryResponse(category, lang)));
  }),

  http.get('*/api/products', ({ request }) => {
    const url = new URL(request.url);
    const categoryId = url.searchParams.get('categoryId');
    const age = ageRanges.find((range) => range.code === url.searchParams.get('ageRange'));
    const page = Number(url.searchParams.get('page') ?? 1);
    const pageSize = Number(url.searchParams.get('pageSize') ?? 20);

    const matching = products
      .filter((item) => !categoryId || item.categoryId === categoryId)
      .filter((item) => !age || item.ages.some((code) => code === age.code))
      .map(productListItem);

    return HttpResponse.json({
      items: matching.slice((page - 1) * pageSize, page * pageSize),
      page,
      pageSize,
      totalCount: matching.length,
      totalPages: Math.ceil(matching.length / pageSize),
    });
  }),

  http.get('*/api/products/:id', ({ params, request }) => {
    const item = products.find((candidate) => candidate.productId === params.id);
    if (!item) return HttpResponse.json({ status: 404, title: 'Not found' }, { status: 404 });
    return HttpResponse.json(productDetails(item, language(new URL(request.url))));
  }),

  http.get('*/api/shipping-methods', () => HttpResponse.json(shippingMethods)),
];
