/** Colour names the API uses for swatches, each painted with a brand token. */
export const swatches = [
  'blanc',
  'peche',
  'menthe',
  'ciel',
  'pervenche',
  'soleil',
  'coeur',
] as const;
export type Swatch = (typeof swatches)[number];

export function isSwatch(value: string | null | undefined): value is Swatch {
  return swatches.some((swatch) => swatch === value);
}
