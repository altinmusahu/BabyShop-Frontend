import { z } from 'zod';
import { emailOrPostalCode, orderNumber } from '@/shared/lib/validation';

export const lookupFormSchema = z.object({
  orderNumber: orderNumber(),
  emailOrPostalCode: emailOrPostalCode(),
});
export type LookupFormValues = z.input<typeof lookupFormSchema>;
export type LookupFormOutput = z.output<typeof lookupFormSchema>;
