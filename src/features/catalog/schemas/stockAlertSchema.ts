import { z } from 'zod';
import { email } from '@/shared/lib/validation';

export const stockAlertSchema = z.object({ email: email() });
export type StockAlertValues = z.input<typeof stockAlertSchema>;
