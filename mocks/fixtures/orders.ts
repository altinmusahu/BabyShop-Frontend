import { findVariant, products, variantName } from './catalog';
import { SARA_ID } from './users';

export type TrackingStepKey = 'received' | 'prepared' | 'handedOver' | 'inTransit' | 'delivered';

export type MockOrderItem = {
  id: string;
  productVariantId: string;
  productId: string;
  productSlug: string;
  productName: string;
  variantName: string | null;
  sku: string;
  imageUrl: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  returnable: boolean;
};

type Address = {
  firstName: string;
  lastName: string;
  company: string | null;
  street: string;
  houseNumber: string | null;
  addressLine2: string | null;
  postalCode: string;
  city: string;
  canton: string | null;
  countryCode: string;
  phoneNumber: string | null;
};

export type MockOrder = {
  id: string;
  orderNumber: number;
  userId: string | null;
  email: string;
  language: string;
  status: 'Pending' | 'Placed' | 'Processing' | 'Completed' | 'Cancelled';
  paymentStatus: 'Unpaid' | 'Authorized' | 'Paid' | 'PartiallyRefunded' | 'Refunded' | 'Failed';
  fulfillmentStatus: 'Unfulfilled' | 'PartiallyShipped' | 'Shipped' | 'Delivered' | 'Returned';
  subtotal: number;
  discountTotal: number;
  discountCode: string | null;
  shippingTotal: number;
  giftWrapTotal: number;
  vatRate: number;
  taxTotal: number;
  grandTotal: number;
  shippingMethodCode: string;
  shippingMethodName: string;
  paymentMethod: 'Twint' | 'Card' | 'PostFinance' | 'Invoice' | 'GiftCard' | 'ApplePay';
  shippingAddress: Address;
  billingAddress: Address;
  isGift: boolean;
  giftMessage: string | null;
  placedAt: string;
  deliveredAt: string | null;
  refundedAt: string | null;
  returnableUntil: string | null;
  estimatedDelivery: { date: string; from: string | null; to: string | null } | null;
  items: MockOrderItem[];
  tracking: {
    carrier: string;
    trackingNumber: string;
    trackingUrl: string;
    steps: { key: TrackingStepKey; at: string | null; place: string | null }[];
    events: { at: string; description: string }[];
  } | null;
};

export const home: Address = {
  firstName: 'Sara',
  lastName: 'Meier',
  company: null,
  street: 'Rue du Marché',
  houseNumber: '12',
  addressLine2: null,
  postalCode: '1003',
  city: 'Lausanne',
  canton: 'VD',
  countryCode: 'CH',
  phoneNumber: '+41790000000',
};

const round = (value: number) => Math.round(value * 100) / 100;

/** Opened hygiene items cannot be returned (teethers, spoons). */
const hygiene = new Set(['anneau-dentition', 'cuillere-silicone']);

/** An order line for a variant and a quantity. */
export function orderItem(id: string, variantId: string, quantity: number): MockOrderItem {
  const found = findVariant(variantId);
  if (!found) throw new Error(`Unknown variant ${variantId}`);
  const { product, variant } = found;
  return {
    id,
    productVariantId: variant.id,
    productId: product.productId,
    productSlug: product.slug,
    productName: product.name,
    variantName: variantName(product, variant),
    sku: variant.barcode,
    imageUrl: `/mocks/products/${variant.image}.svg`,
    unitPrice: variant.price,
    quantity,
    lineTotal: round(variant.price * quantity),
    returnable: !hygiene.has(product.slug),
  };
}

function variantOf(slug: string, size: string | null, color?: string) {
  const product = products.find((candidate) => candidate.slug === slug);
  const variant = product?.variants.find(
    (candidate) => candidate.size === size && (!color || candidate.color === color),
  );
  if (!variant) throw new Error(`No variant ${slug} ${String(size)}`);
  return variant.id;
}

const steps = (
  received: string,
  prepared: string | null,
  handedOver: string | null,
  inTransit: string | null,
  delivered: string | null,
) => [
  { key: 'received' as const, at: received, place: null },
  { key: 'prepared' as const, at: prepared, place: null },
  { key: 'handedOver' as const, at: handedOver, place: handedOver ? 'Lausanne' : null },
  { key: 'inTransit' as const, at: inTransit, place: inTransit ? 'Centre colis Daillens' : null },
  { key: 'delivered' as const, at: delivered, place: null },
];

function order(
  seed: Omit<
    MockOrder,
    | 'items'
    | 'subtotal'
    | 'taxTotal'
    | 'grandTotal'
    | 'billingAddress'
    | 'email'
    | 'language'
    | 'userId'
  > & {
    lines: [string, number][];
  },
): MockOrder {
  const { lines, ...rest } = seed;
  const items = lines.map(([variantId, quantity], index) =>
    orderItem(
      `a1${String(seed.orderNumber)}00-0000-4000-8000-00000000000${String(index)}`,
      variantId,
      quantity,
    ),
  );
  const subtotal = round(items.reduce((sum, item) => sum + item.lineTotal, 0));
  const grandTotal = round(subtotal - seed.discountTotal + seed.shippingTotal + seed.giftWrapTotal);
  return {
    ...rest,
    userId: SARA_ID,
    email: 'sara.meier@exemple.ch',
    language: 'fr',
    billingAddress: seed.shippingAddress,
    items,
    subtotal,
    taxTotal: round((grandTotal * seed.vatRate) / (100 + seed.vatRate)),
    grandTotal,
  };
}

export const orders: MockOrder[] = [
  order({
    id: '0d000000-0000-4000-8000-000000010248',
    orderNumber: 10248,
    status: 'Processing',
    paymentStatus: 'Paid',
    fulfillmentStatus: 'Shipped',
    discountTotal: 17.82,
    discountCode: 'BIENVENUE',
    shippingTotal: 0,
    giftWrapTotal: 0,
    vatRate: 2.6,
    shippingMethodCode: 'POST_PRIORITY',
    shippingMethodName: 'La Poste Priority',
    paymentMethod: 'Twint',
    shippingAddress: home,
    isGift: false,
    giftMessage: null,
    placedAt: '2026-10-19T19:14:00Z',
    deliveredAt: null,
    refundedAt: null,
    returnableUntil: null,
    estimatedDelivery: { date: '2026-10-21', from: '09:00', to: '13:00' },
    lines: [
      [variantOf('body-croise', '50/56', 'Lait & cœur'), 2],
      [variantOf('gigoteuse-lune', '60 cm'), 1],
    ],
    tracking: {
      carrier: 'La Poste',
      trackingNumber: '99.00.123456.78901234',
      trackingUrl: 'https://service.post.ch/ekp-web/ui/entry/search/99.00.123456.78901234',
      steps: steps(
        '2026-10-19T19:14:00Z',
        '2026-10-20T07:30:00Z',
        '2026-10-20T14:05:00Z',
        '2026-10-20T16:40:00Z',
        null,
      ),
      events: [
        { at: '2026-10-20T16:40:00Z', description: 'Tri dans le centre colis de Daillens' },
        { at: '2026-10-20T14:05:00Z', description: 'Déposé à la filiale de Lausanne' },
        { at: '2026-10-20T07:30:00Z', description: 'Colis préparé et emballé par l’équipe babyin' },
        { at: '2026-10-19T19:14:00Z', description: 'Commande reçue, paiement TWINT accepté' },
      ],
    },
  }),
  order({
    id: '0d000000-0000-4000-8000-000000010187',
    orderNumber: 10187,
    status: 'Completed',
    paymentStatus: 'Paid',
    fulfillmentStatus: 'Delivered',
    discountTotal: 0,
    discountCode: null,
    shippingTotal: 9,
    giftWrapTotal: 4.9,
    vatRate: 2.6,
    shippingMethodCode: 'POST_PRIORITY',
    shippingMethodName: 'La Poste Priority',
    paymentMethod: 'Card',
    shippingAddress: home,
    isGift: true,
    giftMessage: 'Pour notre petit trésor',
    placedAt: '2026-10-02T08:10:00Z',
    deliveredAt: '2026-10-04T09:40:00Z',
    refundedAt: null,
    returnableUntil: '2026-11-03',
    estimatedDelivery: null,
    lines: [
      [variantOf('biberon-verre', null), 1],
      [variantOf('doudou-lapin', null), 1],
    ],
    tracking: null,
  }),
  order({
    id: '0d000000-0000-4000-8000-000000010103',
    orderNumber: 10103,
    status: 'Completed',
    paymentStatus: 'Refunded',
    fulfillmentStatus: 'Returned',
    discountTotal: 0,
    discountCode: null,
    shippingTotal: 0,
    giftWrapTotal: 0,
    vatRate: 2.6,
    shippingMethodCode: 'POST_PICKUP',
    shippingMethodName: 'Point de retrait',
    paymentMethod: 'Twint',
    shippingAddress: home,
    isGift: false,
    giftMessage: null,
    placedAt: '2026-09-11T15:30:00Z',
    deliveredAt: '2026-09-13T10:00:00Z',
    refundedAt: '2026-09-22T09:00:00Z',
    returnableUntil: null,
    estimatedDelivery: null,
    lines: [[variantOf('pyjama-nuage', '68'), 1]],
    tracking: null,
  }),
  order({
    id: '0d000000-0000-4000-8000-000000010042',
    orderNumber: 10042,
    status: 'Completed',
    paymentStatus: 'Paid',
    fulfillmentStatus: 'Delivered',
    discountTotal: 0,
    discountCode: null,
    shippingTotal: 7,
    giftWrapTotal: 0,
    vatRate: 2.6,
    shippingMethodCode: 'POST_ECONOMY',
    shippingMethodName: 'La Poste Economy',
    paymentMethod: 'Invoice',
    shippingAddress: home,
    isGift: false,
    giftMessage: null,
    placedAt: '2026-08-20T11:00:00Z',
    deliveredAt: '2026-08-22T09:15:00Z',
    refundedAt: null,
    returnableUntil: null,
    estimatedDelivery: null,
    lines: [[variantOf('couverture-soleil', null), 1]],
    tracking: null,
  }),
];

export const findOrder = (id: string) => orders.find((candidate) => candidate.id === id);
export const findOrderByNumber = (orderNumber: string) =>
  orders.find((candidate) => String(candidate.orderNumber) === orderNumber);
