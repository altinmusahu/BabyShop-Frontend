import { ageTone, formatAgeAndSize } from './sizes';

describe('formatAgeAndSize', () => {
  it('joins age and size with a middle dot', () => {
    expect(formatAgeAndSize('0–3 mois', '50/56')).toBe('0–3 mois · 50/56');
  });

  it('shows only the age when the variant has no size', () => {
    expect(formatAgeAndSize('0–3 mois', null)).toBe('0–3 mois');
    expect(formatAgeAndSize('0–3 mois')).toBe('0–3 mois');
  });
});

describe('ageTone', () => {
  it.each([
    [0, 'soleil'],
    [3, 'menthe'],
    [6, 'peche'],
    [12, 'ciel'],
    [24, 'ciel'],
  ] as const)('gives %d months the %s tint', (months, tone) => {
    expect(ageTone(months)).toBe(tone);
  });
});
