import { useSearchParams } from 'react-router';
import type { Variant } from '../api/schemas';
import { colorsOf, pickVariant } from '../lib/variants';

/**
 * Colour and size of the product page live in the URL (`?couleur=soleil&taille=62`), so a shared
 * link opens on the same choice. Replaces the history entry: Back leaves the product.
 */
export function useVariantSelection(variants: readonly Variant[]) {
  const [params, setParams] = useSearchParams();
  const colors = colorsOf(variants);
  const swatch = colors.some((color) => color.swatch === params.get('couleur'))
    ? params.get('couleur')
    : (colors[0]?.swatch ?? null);
  const variant = pickVariant(variants, swatch, params.get('taille'));

  const update = (next: { couleur?: string | null; taille?: string | null }) => {
    setParams(
      (current) => {
        const copy = new URLSearchParams(current);
        for (const [key, value] of Object.entries(next)) {
          if (value) copy.set(key, value);
          else copy.delete(key);
        }
        return copy;
      },
      { replace: true, preventScrollReset: true },
    );
  };

  return {
    colors,
    swatch,
    variant,
    /** Keeps the size when the new colour has it. */
    selectColor: (nextSwatch: string) => {
      update({ couleur: nextSwatch, taille: variant?.size ?? null });
    },
    selectSize: (size: string | null) => {
      update({ taille: size });
    },
  };
}
