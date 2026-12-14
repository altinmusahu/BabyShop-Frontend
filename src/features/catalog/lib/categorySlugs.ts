import { slugify } from '@/shared/lib/slugify';

/**
 * The API has no category slug, so the shop makes one from the name (`Clothing` → `clothing`).
 * Two categories with the same name stay apart: the second one gets `-2`.
 */
export function withSlugs<T extends { categoryId: string; name: string }>(
  categories: readonly T[],
): (T & { slug: string })[] {
  const used = new Set<string>();
  return categories.map((category) => {
    const base = slugify(category.name) || category.categoryId;
    let slug = base;
    for (let n = 2; used.has(slug); n += 1) slug = `${base}-${String(n)}`;
    used.add(slug);
    return { ...category, slug };
  });
}

/** The category a URL names: by its slug, or by its id as in older links. */
export function findCategory<T extends { categoryId: string; slug: string }>(
  categories: readonly T[],
  value: string | null,
): T | undefined {
  return categories.find((category) => category.slug === value || category.categoryId === value);
}
