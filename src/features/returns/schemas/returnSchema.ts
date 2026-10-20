import { z } from 'zod';
import { resolutions, returnMethods, returnReasons } from '../api/returns';

export const returnFormSchema = z.object({
  items: z
    .array(
      z.object({
        orderItemId: z.string(),
        quantity: z.number(),
        selected: z.boolean(),
        reason: z.enum(returnReasons),
      }),
    )
    .refine((items) => items.some((item) => item.selected), { error: 'choose' }),
  resolution: z.enum(resolutions),
  returnMethod: z.enum(returnMethods),
});
export type ReturnFormValues = z.input<typeof returnFormSchema>;
