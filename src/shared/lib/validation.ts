import { z } from 'zod';
import type { FormMessageKey } from './formMessages';

/**
 * Field validators shared by the form schemas in features. Error messages are `forms.*` keys
 * (see formMessages.ts).
 */
const message = (key: FormMessageKey) => ({ error: key });

const SEPARATORS = /[\s.\-/()]/g;

export const requiredText = () => z.string().trim().min(1, message('required'));

export const email = () => requiredText().pipe(z.email(message('email')));

/** Swiss postal codes: 4 digits, 1000–9999. */
export const swissPostalCode = () => requiredText().regex(/^[1-9]\d{3}$/, message('postalCode'));

/** Swiss numbers written as `+41 79 123 45 67`, `0041…` or `079 123 45 67`. */
export const swissPhone = () =>
  requiredText()
    .transform((value) => value.replace(SEPARATORS, ''))
    .pipe(z.string().regex(/^(?:\+41|0041|0)[1-9]\d{8}$/, message('phone')));
