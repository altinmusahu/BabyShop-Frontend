import { z } from 'zod';
import {
  acceptedTerms,
  email,
  optionalSwissPhone,
  optionalText,
  requiredText,
  swissPostalCode,
} from '@/shared/lib/validation';
import { paymentMethods } from '../lib/checkoutDraft';

export const contactSchema = z.object({
  email: email(),
  firstName: requiredText(),
  lastName: requiredText(),
  phone: optionalSwissPhone(),
  newsletter: z.boolean(),
});
export type ContactValues = z.input<typeof contactSchema>;
export type ContactOutput = z.output<typeof contactSchema>;

const addressSchema = z.object({
  firstName: requiredText(),
  lastName: requiredText(),
  company: optionalText(),
  streetLine: requiredText(),
  complement: optionalText(),
  postalCode: swissPostalCode(),
  city: requiredText(),
  countryCode: z.enum(['CH', 'LI']),
});

/** The billing address is checked only when it differs from the delivery address. */
export const shippingSchema = z.intersection(
  z.object({
    address: addressSchema,
    methodId: z.string().min(1, { error: 'choose' }),
    isGift: z.boolean(),
    giftMessage: optionalText(),
  }),
  z.discriminatedUnion('billingSame', [
    z.object({ billingSame: z.literal(true), billing: z.unknown().optional() }),
    z.object({ billingSame: z.literal(false), billing: addressSchema }),
  ]),
);
export type ShippingValues = z.input<typeof shippingSchema>;
export type ShippingOutput = z.output<typeof shippingSchema>;

export const paymentSchema = z.object({
  method: z.enum(paymentMethods, { error: 'choose' }),
  giftCardCode: optionalText(),
  terms: acceptedTerms(),
});
export type PaymentValues = z.input<typeof paymentSchema>;
export type PaymentOutput = z.output<typeof paymentSchema>;
