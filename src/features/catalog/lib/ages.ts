import type { AgeRange } from '../api/schemas';

export type AgesDescription =
  { kind: 'span'; from: number; to: number } | { kind: 'list'; ranges: string } | null;

/**
 * What a product card's eyebrow says about ages, from the API's age ranges:
 * every range → a span (`0 à 24 mois`), otherwise the list (`0–3 · 3–6 mois`).
 * The words around the numbers come from the translations.
 */
export function describeAges(
  ageRangeIds: readonly string[],
  ageRanges: readonly AgeRange[],
): AgesDescription {
  const matching = ageRanges.filter((range) => ageRangeIds.includes(range.id));
  const first = matching[0];
  const last = matching.at(-1);
  if (!first || !last) return null;

  if (matching.length === ageRanges.length && matching.length > 1) {
    return { kind: 'span', from: first.minMonths, to: last.maxMonths };
  }
  return {
    kind: 'list',
    ranges: matching
      .map((range) => `${String(range.minMonths)}–${String(range.maxMonths)}`)
      .join(' · '),
  };
}
