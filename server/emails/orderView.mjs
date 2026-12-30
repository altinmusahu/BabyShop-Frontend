import { texts } from './texts.mjs';

const brands = {
  twint: 'TWINT',
  visa: 'Visa',
  mastercard: 'Mastercard',
  'american-express': 'American Express',
  'apple-pay': 'Apple Pay',
  'google-pay': 'Google Pay',
  'samsung-pay': 'Samsung Pay',
  'post-finance-pay': 'PostFinance Pay',
};

/** `CHF 1'249.00`, as everywhere in the shop. */
export function chf(amount) {
  const [whole, cents] = Math.abs(amount).toFixed(2).split('.');
  const sign = amount < 0 ? '−' : '';
  return `${sign}CHF\u00a0${whole.replace(/\B(?=(\d{3})+(?!\d))/g, "'")}.${cents}`;
}

/** VAT per rate, or only the total when the lines do not add up to it (VAT on delivery, say). */
function vatRows(order, t) {
  const byRate = new Map();
  for (const { vatRate, taxAmount } of order.items) {
    if (vatRate > 0) byRate.set(vatRate, (byRate.get(vatRate) ?? 0) + taxAmount);
  }
  const sum = [...byRate.values()].reduce((total, amount) => total + amount, 0);
  if (byRate.size > 0 && Math.abs(sum - order.taxTotal) < 0.005) {
    return [...byRate]
      .sort(([a], [b]) => a - b)
      .map(([rate, amount]) => [t.vatOf.replace('{rate}', String(rate)), chf(amount)]);
  }
  return order.taxTotal > 0 ? [[t.vatTotal, chf(order.taxTotal)]] : [];
}

function addressLines(address, t) {
  return [
    address.company,
    `${address.firstName} ${address.lastName}`,
    [address.street, address.houseNumber].filter(Boolean).join(' '),
    address.addressLine2,
    `${address.postalCode} ${address.city}`,
    t.country[address.countryCode] ?? address.countryCode,
  ].filter(Boolean);
}

/**
 * Everything the e-mails and the invoice print, already formatted in the order's language.
 * `payment` is what Payrexx said: `{ brand, paidAt, test }`.
 */
export function orderView(order, payment) {
  const language = Object.hasOwn(texts, order.language) ? order.language : 'fr';
  const t = texts[language];
  const date = (value) =>
    new Intl.DateTimeFormat(`${language}-CH`, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      timeZone: 'Europe/Zurich',
    }).format(new Date(value));
  const paidAt = payment.paidAt ?? order.placedAt;

  return {
    t,
    language,
    test: Boolean(payment.test),
    number: `BB-${order.orderNumber}`,
    firstName: (order.billingAddress ?? order.shippingAddress).firstName,
    issuedAt: new Date(paidAt),
    date: date(paidAt),
    paidWith: brands[payment.brand] ?? '',
    billing: addressLines(order.billingAddress ?? order.shippingAddress, t),
    delivery: addressLines(order.shippingAddress, t),
    shippingMethod: order.shippingMethodName ?? '',
    items: order.items.map((item) => ({
      name: item.productName,
      variant: item.variantName ?? '',
      quantity: String(item.quantity),
      unitPrice: chf(item.unitPrice),
      vat: item.vatRate === undefined ? '' : `${item.vatRate} %`,
      total: chf(item.lineTotal),
    })),
    totals: [
      [t.subtotal, chf(order.subtotal)],
      ...(order.discountTotal > 0 ? [[t.discount, chf(-order.discountTotal)]] : []),
      [t.shipping, order.shippingTotal === 0 ? t.free : chf(order.shippingTotal)],
      ...(order.voucherTotal > 0 ? [[t.voucher, chf(-order.voucherTotal)]] : []),
    ],
    total: chf(order.grandTotal),
    vat: vatRows(order, t),
  };
}
