import { z } from 'zod';
import {
  optionalSwissPhone,
  optionalText,
  requiredText,
  swissDate,
  swissPostalCode,
} from '@/shared/lib/validation';

export const addressFormSchema = z.object({
  label: optionalText(),
  firstName: requiredText(),
  lastName: requiredText(),
  /** "Rue du Marché 12": split into street and number on save. */
  streetLine: requiredText(),
  addressLine2: optionalText(),
  postalCode: swissPostalCode(),
  city: requiredText(),
  phoneNumber: optionalSwissPhone(),
});
export type AddressFormValues = z.input<typeof addressFormSchema>;
export type AddressFormOutput = z.output<typeof addressFormSchema>;

export const childFormSchema = z.object({
  nickname: optionalText(),
  born: z.boolean(),
  date: swissDate(),
});
export type ChildFormValues = z.input<typeof childFormSchema>;
export type ChildFormOutput = z.output<typeof childFormSchema>;

export const profileFormSchema = z.object({
  firstName: requiredText(),
  lastName: requiredText(),
  phoneNumber: optionalSwissPhone(),
  preferredLanguage: z.enum(['fr', 'de', 'it', 'en']),
});
export type ProfileFormValues = z.input<typeof profileFormSchema>;
export type ProfileFormOutput = z.output<typeof profileFormSchema>;
