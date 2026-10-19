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

/** CategoryTanslationsResponseDto + slug, imageUrl, sortOrder (requested, docs/api-needs.md). */
export const categorySchema = z.object({
  categoryId: z.string(),
  name: z.string(),
  slug: z.string(),
  imageUrl: z.nullable(z.string()),
  sortOrder: z.number(),
});
export type Category = z.output<typeof categorySchema>;

/** ProductListItemResponseDto + the fields a product card needs (requested, docs/api-needs.md). */
export const productSummarySchema = z.object({
  productId: z.string(),
  categoryId: z.string(),
  name: z.nullable(z.string()),
  isOrganic: z.boolean(),
  fromPrice: z.nullable(z.number()),
  primaryImageUrl: z.nullable(z.string()),
  slug: z.string(),
  primaryImageAlt: z.nullable(z.string()),
  compareAtPrice: z.nullable(z.number()),
  ageRangeIds: z.array(z.string()),
  available: z.number(),
  defaultVariantId: z.string(),
  variantCount: z.number(),
});
export type ProductSummary = z.output<typeof productSummarySchema>;

/** PagedResponse<ProductListItemResponseDto> */
export const productPageSchema = z.object({
  items: z.array(productSummarySchema),
  page: z.number(),
  pageSize: z.number(),
  totalCount: z.number(),
  totalPages: z.number(),
});

/** ProductVariantResponseDto */
export const variantSchema = z.object({
  id: z.string(),
  ageRangeId: z.nullable(z.string()),
  size: z.nullable(z.string()),
  price: z.number(),
  available: z.number(),
  isActive: z.boolean(),
  sortOrder: z.number(),
});
export type Variant = z.output<typeof variantSchema>;

/** ProductDetailsResponseDto (the part the storefront reads so far). */
export const productDetailsSchema = z.object({
  productId: z.string(),
  name: z.nullable(z.string()),
  variants: z.array(variantSchema),
});
