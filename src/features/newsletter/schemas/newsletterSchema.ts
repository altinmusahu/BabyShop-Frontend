import { z } from 'zod';
import { email } from '@/shared/lib/validation';

export const newsletterSchema = z.object({ email: email() });
export type NewsletterValues = z.input<typeof newsletterSchema>;
