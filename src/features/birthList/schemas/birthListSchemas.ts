import { z } from 'zod';
import { optionalSwissDate, optionalText, requiredText } from '@/shared/lib/validation';
import { themes } from '../api/birthList';

export const contributionSchema = z.object({
  /** Typed as text ("50", "25.50"), sent as a number. */
  amount: requiredText()
    .regex(/^\d+(?:[.,]\d{1,2})?$/, { error: 'required' })
    .transform((value) => Number(value.replace(',', '.'))),
  name: requiredText(),
  message: optionalText().transform((value) => value || null),
});
export type ContributionValues = z.input<typeof contributionSchema>;
export type ContributionOutput = z.output<typeof contributionSchema>;

export const createListSchema = z.object({
  parent1: requiredText(),
  parent2: optionalText(),
  dueDate: optionalSwissDate(),
  babyName: optionalText(),
  message: optionalText(),
  theme: z.enum(themes),
  linkOnly: z.boolean(),
  shippingAddressId: z.string(),
  deliveryPreference: z.enum(['asOffered', 'beforeDueDate']),
  variantIds: z.array(z.string()),
});
export type CreateListValues = z.input<typeof createListSchema>;
export type CreateListOutput = z.output<typeof createListSchema>;

export const findListSchema = z.object({ q: requiredText() });
export type FindListValues = z.input<typeof findListSchema>;
