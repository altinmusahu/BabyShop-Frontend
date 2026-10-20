import { z } from 'zod';
import { email, optionalText, requiredText } from '@/shared/lib/validation';

export const contactSubjects = ['order', 'size', 'return', 'birthList', 'other'] as const;

export const contactSchema = z.object({
  name: requiredText(),
  email: email(),
  subject: z.enum(contactSubjects),
  orderNumber: optionalText(),
  message: requiredText(),
});
export type ContactValues = z.input<typeof contactSchema>;
export type ContactOutput = z.output<typeof contactSchema>;
