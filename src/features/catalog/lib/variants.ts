import type { Variant } from '../api/schemas';

export type ColorOption = { swatch: string; label: string };

const active = (variants: readonly Variant[]) =>
  variants.filter((variant) => variant.isActive).toSorted((a, b) => a.sortOrder - b.sortOrder);

/** The product's colours, in the order the shop sorts its variants. */
export function colorsOf(variants: readonly Variant[]): ColorOption[] {
  const seen = new Map<string, ColorOption>();
  for (const variant of active(variants)) {
    if (variant.swatch && !seen.has(variant.swatch)) {
      seen.set(variant.swatch, { swatch: variant.swatch, label: variant.color ?? variant.swatch });
    }
  }
  return [...seen.values()];
}

/** The sizes offered in one colour (or all, when the product has no colours). */
export function sizesIn(variants: readonly Variant[], swatch: string | null): Variant[] {
  return active(variants).filter((variant) => !swatch || variant.swatch === swatch);
}

/**
 * The variant for a colour and size, falling back to the first size in stock in that colour, so
 * a shared link with an unknown size still shows something sensible.
 */
export function pickVariant(
  variants: readonly Variant[],
  swatch: string | null,
  size: string | null,
): Variant | undefined {
  const inColor = sizesIn(variants, swatch ?? colorsOf(variants)[0]?.swatch ?? null);
  return (
    inColor.find((variant) => variant.size === size) ??
    inColor.find((variant) => variant.available > 0) ??
    inColor[0]
  );
}
