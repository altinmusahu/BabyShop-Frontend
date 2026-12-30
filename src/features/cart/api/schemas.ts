import { z } from 'zod/mini';

/** CartItemResponseDto + image, slug, colour and stock of the line (requested, docs/api-needs.md). */
export const cartLineSchema = z.object({
  id: z.string(),
  productVariantId: z.string(),
  productId: z.string(),
  productName: z.nullable(z.string()),
  size: z.nullable(z.string()),
  unitPrice: z.number(),
  quantity: z.number(),
  lineTotal: z.number(),
  /** Not sent by the API yet: the cart then shows a heart instead of the picture. */
  imageUrl: z.optional(z.nullable(z.string())),
  productSlug: z.optional(z.nullable(z.string())),
  color: z.optional(z.nullable(z.string())),
  variantName: z.optional(z.nullable(z.string())),
  ageHint: z.optional(z.nullable(z.string())),
  available: z.optional(z.number()),
  giftListItemId: z.optional(z.nullable(z.string())),
});
export type CartLine = z.output<typeof cartLineSchema>;

/** CartResponseDto + the applied code (requested). */
export const cartSchema = z.object({
  id: z.string(),
  items: z.array(cartLineSchema),
  subtotal: z.number(),
  couponCode: z.optional(z.nullable(z.string())),
});
export type Cart = z.output<typeof cartSchema>;

/** CreatedResponseDto */
export const createdSchema = z.object({ id: z.string() });

/** ShippingMethodResponseDto */
export const shippingMethodSchema = z.object({
  id: z.string(),
  code: z.optional(z.string()),
  name: z.nullable(z.string()),
  description: z.optional(z.nullable(z.string())),
  price: z.number(),
  freeShippingThreshold: z.nullable(z.number()),
  minDeliveryDays: z.number(),
  maxDeliveryDays: z.number(),
});
export type ShippingMethod = z.output<typeof shippingMethodSchema>;
