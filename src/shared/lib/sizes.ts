export type AgeTone = 'soleil' | 'menthe' | 'peche' | 'ciel';

/** Age and size always travel together: `0–3 mois · 50/56`. Both labels come from the API. */
export function formatAgeAndSize(ageLabel: string, sizeLabel?: string | null): string {
  return sizeLabel ? `${ageLabel} · ${sizeLabel}` : ageLabel;
}

/** Tint of an age card: 0–3 soleil, 3–6 menthe, 6–12 pêche, 12+ ciel. */
export function ageTone(minMonths: number): AgeTone {
  if (minMonths < 3) return 'soleil';
  if (minMonths < 6) return 'menthe';
  if (minMonths < 12) return 'peche';
  return 'ciel';
}
