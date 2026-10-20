import { z } from 'zod/mini';

/** LoginResponseDto: send `accessToken` as `Authorization: Bearer …` until `expiresAt`. */
export const loginResponseSchema = z.object({
  accessToken: z.string(),
  expiresAt: z.string(),
  userId: z.string(),
  role: z.string(),
});
export type LoginResponse = z.output<typeof loginResponseSchema>;

/** UserResponseDto + password date and linked Google account (requested, docs/api-needs.md). */
export const userSchema = z.object({
  id: z.string(),
  email: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  phoneNumber: z.nullable(z.string()),
  preferredLanguage: z.string(),
  marketingConsent: z.boolean(),
  createdAt: z.string(),
  passwordChangedAt: z.optional(z.nullable(z.string())),
  googleLinked: z.optional(z.boolean()),
});
export type User = z.output<typeof userSchema>;

export const createdSchema = z.object({ id: z.string() });

/** External sign-in: where to send the customer (Google, Apple). */
export const externalSchema = z.object({ redirectUrl: z.string() });
