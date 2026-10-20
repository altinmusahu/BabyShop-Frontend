/**
 * Validation messages are keys under `forms.*` in the translations; `<Field>` turns them into
 * text. Kept apart from validation.ts so components do not pull Zod into the first bundle.
 */
export const formMessageKeys = [
  'required',
  'email',
  'postalCode',
  'phone',
  'passwordLength',
  'passwordMatch',
  'date',
  'orderNumber',
  'emailOrPostalCode',
  'terms',
  'choose',
] as const;
export type FormMessageKey = (typeof formMessageKeys)[number];

export function isFormMessageKey(value: string | undefined): value is FormMessageKey {
  return formMessageKeys.some((key) => key === value);
}
