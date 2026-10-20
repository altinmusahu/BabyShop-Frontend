import { PASSWORD_MIN_LENGTH } from '@/shared/lib/validation';

/**
 * A gentle 0–4 score for the meter under the password field: length first, then variety.
 * The API decides what it accepts; this only helps the customer choose.
 */
export function passwordStrength(password: string): 0 | 1 | 2 | 3 | 4 {
  if (password.length === 0) return 0;
  if (password.length < PASSWORD_MIN_LENGTH) return 1;
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^a-zA-Z\d]/].filter((pattern) =>
    pattern.test(password),
  ).length;
  const long = password.length >= 14;
  if (kinds >= 3 && long) return 4;
  if (kinds >= 3 || (kinds >= 2 && long)) return 3;
  return 2;
}
