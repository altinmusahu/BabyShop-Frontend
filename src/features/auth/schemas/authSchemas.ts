import { z } from 'zod';
import { email, optionalSwissDate, password, requiredText } from '@/shared/lib/validation';

export const loginSchema = z.object({
  email: email(),
  password: z.string().min(1, { error: 'required' }),
  remember: z.boolean(),
});
export type LoginValues = z.input<typeof loginSchema>;

export const stages = ['expecting', 'born', 'gift'] as const;
export type Stage = (typeof stages)[number];

export const registerSchema = z
  .object({
    firstName: requiredText(),
    lastName: requiredText(),
    email: email(),
    password: password(),
    stage: z.enum(stages, { error: 'choose' }),
    childDate: optionalSwissDate(),
    marketingConsent: z.boolean(),
  })
  .refine((values) => values.stage === 'gift' || values.childDate !== null, {
    path: ['childDate'],
    error: 'date',
  });
export type RegisterValues = z.input<typeof registerSchema>;
export type RegisterOutput = z.output<typeof registerSchema>;

export const forgotPasswordSchema = z.object({ email: email() });
export type ForgotPasswordValues = z.input<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({ password: password(), confirm: z.string() })
  .refine((values) => values.password === values.confirm, {
    path: ['confirm'],
    error: 'passwordMatch',
  });
export type ResetPasswordValues = z.input<typeof resetPasswordSchema>;
