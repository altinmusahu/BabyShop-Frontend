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
  imageUrl: z.nullable(z.string()),
  productSlug: z.optional(z.nullable(z.string())),
  color: z.optional(z.nullable(z.string())),
  variantName: z.optional(z.nullable(z.string())),
  ageHint: z.optional(z.nullable(z.string())),
  available: z.optional(z.number()),
  giftListItemId: z.optional(z.nullable(z.string())),
});
export type CartLine = z.output<typeof cartLineSchema>;

/** CartResponseDto + the applied code and gift wrap (requested). */
export const cartSchema = z.object({
  id: z.string(),
  items: z.array(cartLineSchema),
  subtotal: z.number(),
  couponCode: z.optional(z.nullable(z.string())),
  giftWrap: z.optional(z.boolean()),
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

/**
 * Every amount of the summary, computed by the API (requested): the browser never adds up,
 * discounts or works out VAT.
 */
export const quoteSchema = z.object({
  itemCount: z.number(),
  subtotal: z.number(),
  discount: z.nullable(z.object({ code: z.string(), label: z.string(), amount: z.number() })),
  giftWrap: z.object({ selected: z.boolean(), price: z.number() }),
  shipping: z.object({ methodId: z.string(), name: z.string(), price: z.number() }),
  shippingOptions: z.array(
    z.object({ methodId: z.string(), price: z.number(), estimatedDelivery: z.string() }),
  ),
  total: z.number(),
  vatRate: z.number(),
  vatAmount: z.number(),
});
export type Quote = z.output<typeof quoteSchema>;
