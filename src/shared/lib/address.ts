/** `Rue du Marché 12` → `{ street: 'Rue du Marché', houseNumber: '12' }` (Swiss order: number last). */
export function splitStreet(value: string): { street: string; houseNumber: string | null } {
  const trimmed = value.trim().replace(/\s+/g, ' ');
  const match = /^(.*\S)\s+(\d+\s?[a-zA-Z]?(?:[-/]\d+[a-zA-Z]?)?)$/.exec(trimmed);
  return match
    ? { street: match[1] ?? trimmed, houseNumber: match[2] ?? null }
    : { street: trimmed, houseNumber: null };
}

/** The other way round, for forms and one-line summaries. */
export function joinStreet(street: string, houseNumber: string | null | undefined): string {
  return houseNumber ? `${street} ${houseNumber}` : street;
}

export type PostalAddress = {
  firstName: string;
  lastName: string;
  company?: string | null | undefined;
  street: string;
  houseNumber?: string | null | undefined;
  addressLine2?: string | null | undefined;
  postalCode: string;
  city: string;
  countryCode: string;
};

/** `Rue du Marché 12, 1003 Lausanne`. */
export function addressLine(
  address: Pick<PostalAddress, 'street' | 'houseNumber' | 'postalCode' | 'city'>,
): string {
  return `${joinStreet(address.street, address.houseNumber)}, ${address.postalCode} ${address.city}`;
}

/** `+41790000000` → `+41 79 000 00 00`; anything else is shown as typed. */
export function formatSwissPhone(phone: string): string {
  return phone.replace(/^\+41(\d{2})(\d{3})(\d{2})(\d{2})$/, '+41 $1 $2 $3 $4');
}
