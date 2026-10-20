import { z } from 'zod/mini';

const fulfillmentSchema = z.enum([
  'Unfulfilled',
  'PartiallyShipped',
  'Shipped',
  'Delivered',
  'Returned',
]);
const paymentStatusSchema = z.enum([
  'Unpaid',
  'Authorized',
  'Paid',
  'PartiallyRefunded',
  'Refunded',
  'Failed',
]);
const orderStatusSchema = z.enum(['Pending', 'Placed', 'Processing', 'Completed', 'Cancelled']);

/** When the parcel should arrive: `2026-10-21`, between `09:00` and `13:00` (requested). */
const deliveryWindowSchema = z.object({
  date: z.string(),
  from: z.nullable(z.string()),
  to: z.nullable(z.string()),
});
export type DeliveryWindow = z.output<typeof deliveryWindowSchema>;

/** OrderListItemResponseDto + what the order cards show (requested, docs/api-needs.md). */
export const orderListItemSchema = z.object({
  id: z.string(),
  orderNumber: z.number(),
  status: orderStatusSchema,
  paymentStatus: paymentStatusSchema,
  fulfillmentStatus: fulfillmentSchema,
  grandTotal: z.number(),
  placedAt: z.nullable(z.string()),
  createdAt: z.string(),
  itemCount: z.number(),
  imageUrls: z.array(z.string()),
  deliveredAt: z.nullable(z.string()),
  refundedAt: z.nullable(z.string()),
  returnableUntil: z.nullable(z.string()),
  estimatedDelivery: z.nullable(deliveryWindowSchema),
});
export type OrderListItem = z.output<typeof orderListItemSchema>;

export const orderPageSchema = z.object({
  items: z.array(orderListItemSchema),
  totalCount: z.number(),
});

/** OrderAddressDto */
export const orderAddressSchema = z.object({
  firstName: z.string(),
  lastName: z.string(),
  company: z.optional(z.nullable(z.string())),
  street: z.string(),
  houseNumber: z.optional(z.nullable(z.string())),
  addressLine2: z.optional(z.nullable(z.string())),
  postalCode: z.string(),
  city: z.string(),
  countryCode: z.string(),
  phoneNumber: z.optional(z.nullable(z.string())),
});
export type OrderAddress = z.output<typeof orderAddressSchema>;

/** OrderItemResponseDto + product link and whether it can be returned (requested). */
export const orderItemSchema = z.object({
  id: z.string(),
  productVariantId: z.nullable(z.string()),
  productId: z.optional(z.string()),
  productSlug: z.optional(z.string()),
  productName: z.string(),
  variantName: z.nullable(z.string()),
  imageUrl: z.nullable(z.string()),
  unitPrice: z.number(),
  quantity: z.number(),
  lineTotal: z.number(),
  returnable: z.optional(z.boolean()),
});
export type OrderItem = z.output<typeof orderItemSchema>;

export const trackingStepSchema = z.object({
  key: z.enum(['received', 'prepared', 'handedOver', 'inTransit', 'delivered']),
  at: z.nullable(z.string()),
  place: z.nullable(z.string()),
});
export type TrackingStep = z.output<typeof trackingStepSchema>;

const trackingEventSchema = z.object({ at: z.string(), description: z.string() });

/** OrderResponseDto + payment method, code, dates and parcel (requested). */
export const orderSchema = z.object({
  id: z.string(),
  orderNumber: z.number(),
  email: z.string(),
  status: orderStatusSchema,
  paymentStatus: paymentStatusSchema,
  fulfillmentStatus: fulfillmentSchema,
  subtotal: z.number(),
  discountTotal: z.number(),
  discountCode: z.optional(z.nullable(z.string())),
  shippingTotal: z.number(),
  giftWrapTotal: z.optional(z.number()),
  taxTotal: z.number(),
  vatRate: z.optional(z.number()),
  grandTotal: z.number(),
  shippingMethodName: z.nullable(z.string()),
  paymentMethod: z.optional(z.string()),
  shippingAddress: orderAddressSchema,
  isGift: z.boolean(),
  placedAt: z.nullable(z.string()),
  deliveredAt: z.optional(z.nullable(z.string())),
  returnableUntil: z.optional(z.nullable(z.string())),
  estimatedDelivery: z.optional(z.nullable(deliveryWindowSchema)),
  items: z.array(orderItemSchema),
  tracking: z.optional(
    z.nullable(
      z.object({
        carrier: z.string(),
        trackingNumber: z.string(),
        trackingUrl: z.string(),
        steps: z.array(trackingStepSchema),
        events: z.array(trackingEventSchema),
      }),
    ),
  ),
});
export type Order = z.output<typeof orderSchema>;

/** Parcel tracking, for guests with the access code or the owner (requested). */
export const trackingSchema = z.object({
  orderNumber: z.number(),
  fulfillmentStatus: fulfillmentSchema,
  estimatedDelivery: z.nullable(deliveryWindowSchema),
  shippingAddress: orderAddressSchema,
  shippingMethodName: z.string(),
  carrier: z.string(),
  trackingNumber: z.nullable(z.string()),
  trackingUrl: z.nullable(z.string()),
  steps: z.array(trackingStepSchema),
  events: z.array(trackingEventSchema),
  items: z.array(
    z.object({
      productName: z.string(),
      variantName: z.nullable(z.string()),
      quantity: z.number(),
      imageUrl: z.nullable(z.string()),
    }),
  ),
  itemCount: z.number(),
  grandTotal: z.number(),
  isOwner: z.boolean(),
});
export type Tracking = z.output<typeof trackingSchema>;

export const lookupSchema = z.object({ orderNumber: z.number(), code: z.string() });
