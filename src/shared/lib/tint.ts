export const tints = ['peche', 'menthe', 'ciel', 'soleil', 'coeur'] as const;
export type Tint = (typeof tints)[number];

/** Background class of each tint panel, spelled out so Tailwind sees every class. */
export const tintClass: Record<Tint, string> = {
  peche: 'bg-tint-peche',
  menthe: 'bg-tint-menthe',
  ciel: 'bg-tint-ciel',
  soleil: 'bg-tint-soleil',
  coeur: 'bg-tint-coeur',
};

/** A pastel panel per product that stays the same everywhere for the same id. */
export function productTint(id: string): Tint {
  let hash = 7;
  for (const char of id) hash = (hash * 33 + char.charCodeAt(0)) | 0;
  return tints[Math.abs(hash) % tints.length] ?? 'peche';
}
