import { slugify } from '@/shared/lib/slugify';

/** `['Sara', 'Luca']` → `Sara & Luca`; empty names are skipped. */
export function listTitleNames(parents: readonly string[]): string {
  return parents
    .map((name) => name.trim())
    .filter(Boolean)
    .join(' & ');
}

/** `['Sara', 'Luca']` → `sara-luca`, the address the API will most likely give (it decides). */
export function listSlug(parents: readonly string[]): string {
  return slugify(parents.join('-'));
}
