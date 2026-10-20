import { z } from 'zod/mini';

/** AddressResponseDto */
export const addressSchema = z.object({
  id: z.string(),
  label: z.nullable(z.string()),
  firstName: z.string(),
  lastName: z.string(),
  company: z.nullable(z.string()),
  street: z.string(),
  houseNumber: z.nullable(z.string()),
  addressLine2: z.nullable(z.string()),
  postalCode: z.string(),
  city: z.string(),
  canton: z.nullable(z.string()),
  countryCode: z.string(),
  phoneNumber: z.nullable(z.string()),
  isDefaultShipping: z.boolean(),
  isDefaultBilling: z.boolean(),
});
export type Address = z.output<typeof addressSchema>;

/** ChildProfileResponseDto: dates are `2027-02-14`. */
export const childSchema = z.object({
  id: z.string(),
  nickname: z.nullable(z.string()),
  dueDate: z.nullable(z.string()),
  birthDate: z.nullable(z.string()),
});
export type Child = z.output<typeof childSchema>;

/** Communication choices (requested, docs/api-needs.md). */
export const preferencesSchema = z.object({
  newsletter: z.boolean(),
  ageTips: z.boolean(),
  stockAlerts: z.boolean(),
  deliverySms: z.boolean(),
});
export type Preferences = z.output<typeof preferencesSchema>;
