import { z } from 'zod';
import { parseSwissDate } from './dates';
import type { FormMessageKey } from './formMessages';

/**
 * Field validators shared by the form schemas in features. Error messages are `forms.*` keys
 * (see formMessages.ts).
 */
const message = (key: FormMessageKey) => ({ error: key });

const SEPARATORS = /[\s.\-/()]/g;
const SWISS_PHONE = /^(?:\+41|0041|0)[1-9]\d{8}$/;

export const PASSWORD_MIN_LENGTH = 10;

export const requiredText = () => z.string().trim().min(1, message('required'));

/** Free text the customer may leave empty. */
export const optionalText = () => z.string().trim();

export const email = () => requiredText().pipe(z.email(message('email')));

/** Swiss postal codes: 4 digits, 1000–9999. */
export const swissPostalCode = () => requiredText().regex(/^[1-9]\d{3}$/, message('postalCode'));

/** Swiss numbers written as `+41 79 123 45 67`, `0041…` or `079 123 45 67`. */
export const swissPhone = () =>
  requiredText()
    .transform((value) => value.replace(SEPARATORS, ''))
    .pipe(z.string().regex(SWISS_PHONE, message('phone')));

/** Same as `swissPhone`, but may stay empty (→ ''). */
export const optionalSwissPhone = () =>
  z
    .string()
    .trim()
    .transform((value) => value.replace(SEPARATORS, ''))
    .refine((value) => value === '' || SWISS_PHONE.test(value), message('phone'));

export const password = () =>
  z.string().min(1, message('required')).min(PASSWORD_MIN_LENGTH, message('passwordLength'));

/** `14.02.2027` → `2027-02-14`. */
export const swissDate = () =>
  requiredText()
    .refine((value) => parseSwissDate(value) !== null, message('date'))
    .transform((value) => parseSwissDate(value) ?? '');

/** Same as `swissDate`, but may stay empty (→ null). */
export const optionalSwissDate = () =>
  z
    .string()
    .trim()
    .refine((value) => value === '' || parseSwissDate(value) !== null, message('date'))
    .transform((value) => (value === '' ? null : parseSwissDate(value)));

/** `BB-10248`, `bb10248` or `10248` → `10248`. */
export const orderNumber = () =>
  requiredText()
    .regex(/^(?:bb-?)?\d{4,}$/i, message('orderNumber'))
    .transform((value) => value.replace(/\D/g, ''));

/** The order's e-mail address or its delivery postal code. */
export const emailOrPostalCode = () =>
  requiredText().refine(
    (value) => /^[1-9]\d{3}$/.test(value) || z.email().safeParse(value).success,
    message('emailOrPostalCode'),
  );

export const acceptedTerms = () => z.boolean().refine((value) => value, message('terms'));
