import { z } from 'zod/mini';

/** AgeRangeResponseDto */
export const ageRangeSchema = z.object({
  id: z.string(),
  code: z.string(),
  label: z.nullable(z.string()),
  minMonths: z.number(),
  maxMonths: z.number(),
  sizeLabel: z.nullable(z.string()),
  sortOrder: z.number(),
});
export type AgeRange = z.output<typeof ageRangeSchema>;

/** CategoryTanslationsResponseDto. It has no slug: `withSlugs` adds one. */
export const categorySchema = z.object({
  categoryId: z.string(),
  name: z.string(),
});
export type Category = z.output<typeof categorySchema> & { slug: string };

const tintSchema = z.enum(['peche', 'menthe', 'ciel', 'soleil', 'coeur']);

/** Category page: the category plus its sub-categories and buying advice (requested). */
export const categoryDetailsSchema = z.object({
  categoryId: z.string(),
  name: z.string(),
  slug: z.string(),
  description: z.nullable(z.string()),
  tint: tintSchema,
  subcategories: z.array(z.object({ slug: z.string(), name: z.string() })),
  advice: z.nullable(z.object({ title: z.string(), body: z.string() })),
});
export type CategoryDetails = z.output<typeof categoryDetailsSchema>;

/** A badge a page puts on a card, e.g. "De retour": the tone says how loud it is. */
export type Badge = { label: string; tone: 'offer' | 'info' };

/** ProductListItemResponseDto. */
export const productSummarySchema = z.object({
  productId: z.string(),
  categoryId: z.string(),
  name: z.nullable(z.string()),
  isOrganic: z.boolean(),
  fromPrice: z.nullable(z.number()),
  primaryImageUrl: z.nullable(z.string()),
});
export type ProductSummary = z.output<typeof productSummarySchema>;

const facetOptionSchema = z.object({ value: z.string(), label: z.string() });
export type FacetOption = z.output<typeof facetOptionSchema>;

/** What the filters can offer for the listing on screen (requested with the product list). */
export const facetsSchema = z.object({
  sizes: z.array(facetOptionSchema),
  colors: z.array(facetOptionSchema),
  materials: z.array(facetOptionSchema),
  price: z.object({ min: z.number(), max: z.number() }),
});
export type Facets = z.output<typeof facetsSchema>;

/** PagedResponse<ProductListItemResponseDto>, with facets on listings. */
export const productPageSchema = z.object({
  items: z.array(productSummarySchema),
  page: z.number(),
  pageSize: z.number(),
  totalCount: z.number(),
  totalPages: z.number(),
  facets: z.optional(facetsSchema),
});
export type ProductPage = z.output<typeof productPageSchema>;

/** ProductVariantResponseDto + colour swatch and the age a size fits (requested). */
export const variantSchema = z.object({
  id: z.string(),
  ageRangeId: z.nullable(z.string()),
  size: z.nullable(z.string()),
  price: z.number(),
  available: z.number(),
  isActive: z.boolean(),
  sortOrder: z.number(),
  color: z.optional(z.nullable(z.string())),
  swatch: z.optional(z.nullable(z.string())),
  ageHint: z.optional(z.nullable(z.string())),
  compareAtPrice: z.optional(z.nullable(z.number())),
});
export type Variant = z.output<typeof variantSchema>;

/** ProductDetailsResponseDto (the part the size picker reads). */
export const productDetailsSchema = z.object({
  productId: z.string(),
  name: z.nullable(z.string()),
  variants: z.array(variantSchema),
});

/** Product page: ProductDetailsResponseDto. */
export const productPageDetailsSchema = z.object({
  productId: z.string(),
  categoryId: z.string(),
  brandName: z.nullable(z.string()),
  name: z.nullable(z.string()),
  description: z.nullable(z.string()),
  metaTitle: z.nullable(z.string()),
  metaDescription: z.nullable(z.string()),
  isOrganic: z.boolean(),
  variants: z.array(variantSchema),
  images: z.array(
    z.object({
      id: z.string(),
      /** The variant the photo shows, or null for the whole product. */
      productVariantId: z.nullable(z.string()),
      fileUrl: z.string(),
      isPrimary: z.boolean(),
    }),
  ),
});
export type ProductDetails = z.output<typeof productPageDetailsSchema>;

/** ProductReviewResponseDto */
export const reviewSchema = z.object({
  id: z.string(),
  reviewerName: z.string(),
  rating: z.number(),
  title: z.nullable(z.string()),
  body: z.nullable(z.string()),
  isVerifiedPurchase: z.boolean(),
  createdAt: z.string(),
});
export type Review = z.output<typeof reviewSchema>;

/** Search: products, where they live, matching journal articles, and a spelling suggestion. */
export const searchSchema = z.object({
  query: z.string(),
  totalCount: z.number(),
  products: z.array(productSummarySchema),
  categories: z.array(z.object({ slug: z.string(), name: z.string(), count: z.number() })),
  articles: z.array(z.object({ slug: z.string(), title: z.string() })),
  suggestion: z.nullable(z.string()),
});
export type SearchResult = z.output<typeof searchSchema>;
