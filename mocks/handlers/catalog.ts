import { HttpResponse, http } from 'msw';
import { ageRanges } from '../fixtures/ageRanges';
import {
  categories,
  categoryDetails,
  categoryResponse,
  materialLabels,
  productDetails,
  productListItem,
  products,
  shippingMethods,
  swatchLabels,
  type MockProduct,
} from '../fixtures/catalog';
import { cartProductIds } from './cart';
import { created, language, list, noContent, normalize, notFound } from './http';

const SIZE_ORDER = ['44', '50/56', '62', '68', '74', '80', '86/92', '60 cm', '70 cm', '90 cm'];

/** Does the product match the free-text query? Name, description, category and sub-category. */
export function matchesQuery(product: MockProduct, q: string) {
  const category = categories.find((candidate) => candidate.slug === product.category);
  const haystack = normalize(
    [product.name, product.description, category?.names.fr, product.subcategory].join(' '),
  );
  return normalize(q)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word.replace(/s$/, '')));
}

function sorted(items: MockProduct[], sort: string | null) {
  if (sort === 'prix-asc') return items.toSorted((a, b) => a.price - b.price);
  if (sort === 'prix-desc') return items.toSorted((a, b) => b.price - a.price);
  if (sort === 'nouveautes')
    return items.toSorted((a, b) => Number(b.isNew ?? false) - Number(a.isNew ?? false));
  return items;
}

function facets(items: MockProduct[]) {
  const variants = items.flatMap((item) => item.variants);
  const sizes = [...new Set(variants.flatMap((variant) => variant.size ?? []))].toSorted(
    (a, b) => SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b),
  );
  const colors = [...new Set(variants.map((variant) => variant.swatch))];
  const materials = [...new Set(items.flatMap((item) => item.materials))];
  const prices = items.map((item) => item.price);
  return {
    sizes: sizes.map((value) => ({ value, label: value })),
    colors: colors.map((value) => ({ value, label: swatchLabels[value] })),
    materials: materials.map((value) => ({ value, label: materialLabels[value] ?? value })),
    price: { min: Math.floor(Math.min(...prices, 0)), max: Math.ceil(Math.max(...prices, 0)) },
  };
}

/** The listing the storefront asks for: category page, search, favourites, recommendations. */
function filterProducts(url: URL) {
  const params = url.searchParams;
  const ids = list(url, 'ids');
  const category = categories.find(
    (candidate) =>
      candidate.categoryId === params.get('categoryId') ||
      candidate.slug === params.get('category'),
  );
  const ages = [
    ...list(url, 'ages'),
    ...(params.get('ageRange') ? [params.get('ageRange') ?? ''] : []),
  ];
  const relatedTo = products.find((product) => product.productId === params.get('relatedTo'));
  const inCart = params.get('recommendedForCart')
    ? cartProductIds(params.get('recommendedForCart') ?? '')
    : null;

  let scope = products.filter((item) => !category || item.categoryId === category.categoryId);
  if (ids.length > 0)
    scope = ids.flatMap((id) => products.find((item) => item.productId === id) ?? []);
  if (params.get('q')) scope = scope.filter((item) => matchesQuery(item, params.get('q') ?? ''));
  if (relatedTo)
    scope = products.filter(
      (item) =>
        item.productId !== relatedTo.productId &&
        item.ages.some((age) => relatedTo.ages.includes(age)) &&
        item.category !== 'balade',
    );
  if (inCart)
    scope = products.filter((item) => !inCart.includes(item.productId) && item.price < 40);
  if (params.get('subcategory'))
    scope = scope.filter((item) => item.subcategory === params.get('subcategory'));

  const sizes = list(url, 'sizes');
  const colors = list(url, 'colors');
  const materials = list(url, 'materials');
  const maxPrice = Number(params.get('maxPrice') ?? Number.POSITIVE_INFINITY);
  const matching = scope
    .filter((item) => ages.length === 0 || item.ages.some((code) => ages.includes(code)))
    .filter(
      (item) =>
        sizes.length === 0 || item.variants.some((variant) => sizes.includes(variant.size ?? '')),
    )
    .filter(
      (item) =>
        colors.length === 0 || item.variants.some((variant) => colors.includes(variant.swatch)),
    )
    .filter(
      (item) =>
        materials.length === 0 || item.materials.some((material) => materials.includes(material)),
    )
    .filter((item) => item.price <= maxPrice)
    .filter(
      (item) =>
        params.get('inStock') !== 'true' || item.variants.some((variant) => variant.available > 0),
    )
    .filter((item) => params.get('isNew') !== 'true' || item.isNew)
    .filter((item) => params.get('onSale') !== 'true' || item.compareAtPrice !== undefined);

  return { matching: sorted(matching, params.get('sort')), scope };
}

export function productPage(url: URL) {
  const page = Number(url.searchParams.get('page') ?? 1);
  const pageSize = Number(url.searchParams.get('pageSize') ?? 20);
  const { matching, scope } = filterProducts(url);
  return {
    items: matching.slice((page - 1) * pageSize, page * pageSize).map(productListItem),
    page,
    pageSize,
    totalCount: matching.length,
    totalPages: Math.max(1, Math.ceil(matching.length / pageSize)),
    facets: facets(scope),
  };
}

export const catalogHandlers = [
  http.get('*/api/age-ranges', () => HttpResponse.json(ageRanges)),

  http.get('*/api/categories', ({ request }) => {
    const lang = language(new URL(request.url));
    return HttpResponse.json(categories.map((category) => categoryResponse(category, lang)));
  }),

  http.get('*/api/categories/by-slug/:slug', ({ params, request }) => {
    const category = categories.find((candidate) => candidate.slug === params.slug);
    if (!category) return notFound();
    return HttpResponse.json(categoryDetails(category, language(new URL(request.url))));
  }),

  http.get('*/api/products', ({ request }) => HttpResponse.json(productPage(new URL(request.url)))),

  http.get('*/api/products/by-slug/:slug', ({ params, request }) => {
    const item = products.find((candidate) => candidate.slug === params.slug);
    if (!item) return notFound();
    return HttpResponse.json(productDetails(item, language(new URL(request.url))));
  }),

  http.get('*/api/products/:id', ({ params, request }) => {
    const item = products.find((candidate) => candidate.productId === params.id);
    if (!item) return notFound();
    return HttpResponse.json(productDetails(item, language(new URL(request.url))));
  }),

  http.get('*/api/products/:productId/reviews', () => HttpResponse.json([])),
  http.post('*/api/products/:productId/reviews', () => created({ id: crypto.randomUUID() })),
  http.post('*/api/variants/:variantId/stock-alerts', () => noContent()),

  http.get('*/api/shipping-methods', () => HttpResponse.json(shippingMethods)),
];
