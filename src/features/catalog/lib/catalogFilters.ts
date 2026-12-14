import type { CatalogQuery } from '@/shared/api/keys';
import type { Locale } from '@/shared/i18n/config';
import type { Category } from '../api/schemas';
import { findCategory } from './categorySlugs';

export const sorts = ['populaires', 'prix-asc', 'prix-desc', 'nouveautes'] as const;
export type Sort = (typeof sorts)[number];

export const availabilityOptions = ['stock', 'nouveau', 'promo'] as const;
export type Availability = (typeof availabilityOptions)[number];

/**
 * A listing's filters as they appear in the URL, so a filtered view can be shared:
 * `?categorie=sommeil&sous=bodies&age=0-3,3-6&taille=50/56&prix=60&couleur=blanc&matiere=coton-bio&dispo=stock&tri=prix-asc&page=2`.
 */
export type CatalogFilters = {
  /** The category's slug (the shop's category chips). */
  category: string | null;
  subcategory: string | null;
  ages: string[];
  sizes: string[];
  maxPrice: number | null;
  colors: string[];
  materials: string[];
  availability: Availability[];
  sort: Sort;
  page: number;
};

export const emptyFilters: CatalogFilters = {
  category: null,
  subcategory: null,
  ages: [],
  sizes: [],
  maxPrice: null,
  colors: [],
  materials: [],
  availability: [],
  sort: 'populaires',
  page: 1,
};

const readList = (params: URLSearchParams, name: string) =>
  params.get(name)?.split(',').filter(Boolean) ?? [];

const isSort = (value: string | null): value is Sort => sorts.some((sort) => sort === value);
const isAvailability = (value: string): value is Availability =>
  availabilityOptions.some((option) => option === value);

export function readCatalogFilters(params: URLSearchParams): CatalogFilters {
  const price = Number(params.get('prix'));
  const page = Number(params.get('page'));
  const sort = params.get('tri');
  return {
    category: params.get('categorie'),
    subcategory: params.get('sous'),
    ages: readList(params, 'age'),
    sizes: readList(params, 'taille'),
    maxPrice: Number.isFinite(price) && price > 0 ? price : null,
    colors: readList(params, 'couleur'),
    materials: readList(params, 'matiere'),
    availability: readList(params, 'dispo').filter(isAvailability),
    sort: isSort(sort) ? sort : 'populaires',
    page: Number.isInteger(page) && page > 1 ? page : 1,
  };
}

/** The URL search for these filters (empty values are left out, so URLs stay short). */
export function writeCatalogFilters(filters: CatalogFilters, base?: URLSearchParams): string {
  const params = new URLSearchParams(base);
  const set = (name: string, value: string | null) => {
    if (value) params.set(name, value);
    else params.delete(name);
  };
  set('categorie', filters.category);
  set('sous', filters.subcategory);
  set('age', filters.ages.join(','));
  set('taille', filters.sizes.join(','));
  set('prix', filters.maxPrice ? String(filters.maxPrice) : null);
  set('couleur', filters.colors.join(','));
  set('matiere', filters.materials.join(','));
  set('dispo', filters.availability.join(','));
  set('tri', filters.sort === 'populaires' ? null : filters.sort);
  set('page', filters.page > 1 ? String(filters.page) : null);
  // Commas and slashes read better unescaped in the address bar.
  return params.toString().replaceAll('%2C', ',').replaceAll('%2F', '/');
}

/** URL filters → the API's listing query. An unknown category is ignored rather than failing. */
export function toCatalogQuery(
  locale: Locale,
  scope: { category?: string; q?: string },
  filters: CatalogFilters,
  categories: readonly Category[],
): CatalogQuery {
  return {
    locale,
    category: scope.category,
    categoryId: findCategory(categories, filters.category)?.categoryId,
    q: scope.q,
    subcategory: filters.subcategory ?? undefined,
    ages: filters.ages,
    sizes: filters.sizes,
    colors: filters.colors,
    materials: filters.materials,
    maxPrice: filters.maxPrice ?? undefined,
    inStock: filters.availability.includes('stock'),
    isNew: filters.availability.includes('nouveau'),
    onSale: filters.availability.includes('promo'),
    sort: filters.sort === 'populaires' ? undefined : filters.sort,
    page: filters.page,
  };
}

/** How many filters are on (the category, sub-category and sorting are not counted). */
export function activeFilterCount(filters: CatalogFilters): number {
  return (
    filters.ages.length +
    filters.sizes.length +
    filters.colors.length +
    filters.materials.length +
    filters.availability.length +
    (filters.maxPrice === null ? 0 : 1)
  );
}

/** Adds the value when missing, removes it when present. */
export function toggle<T>(values: readonly T[], value: T): T[] {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}
