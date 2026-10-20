export type LegalSection = { id: string; title: string; body: string };

/** Legal texts are arrays in the messages (`legal.documents.<doc>.sections`), read with `t.raw`. */
export function isLegalSections(value: unknown): value is LegalSection[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item: unknown) =>
        typeof item === 'object' &&
        item !== null &&
        'id' in item &&
        'title' in item &&
        'body' in item &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.body === 'string',
    )
  );
}
