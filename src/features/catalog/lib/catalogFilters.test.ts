import {
  activeFilterCount,
  emptyFilters,
  readCatalogFilters,
  toCatalogQuery,
  toggle,
  writeCatalogFilters,
} from './catalogFilters';

describe('catalog filters in the URL', () => {
  it('reads every filter', () => {
    const filters = readCatalogFilters(
      new URLSearchParams(
        'sous=bodies&age=0-3,3-6&taille=50/56&prix=60&couleur=blanc&matiere=coton-bio&dispo=stock,inconnu&tri=prix-asc&page=2',
      ),
    );

    expect(filters).toEqual({
      subcategory: 'bodies',
      ages: ['0-3', '3-6'],
      sizes: ['50/56'],
      maxPrice: 60,
      colors: ['blanc'],
      materials: ['coton-bio'],
      availability: ['stock'],
      sort: 'prix-asc',
      page: 2,
    });
  });

  it('falls back to defaults for missing or broken values', () => {
    expect(readCatalogFilters(new URLSearchParams('prix=abc&page=-3&tri=hasard'))).toEqual(
      emptyFilters,
    );
  });

  it('writes short, readable URLs and round-trips', () => {
    const filters = { ...emptyFilters, ages: ['0-3', '3-6'], sizes: ['50/56'], page: 2 };
    const search = writeCatalogFilters(filters);

    expect(search).toBe('age=0-3,3-6&taille=50/56&page=2');
    expect(readCatalogFilters(new URLSearchParams(search))).toEqual(filters);
  });

  it('keeps unrelated parameters such as the search query', () => {
    expect(writeCatalogFilters(emptyFilters, new URLSearchParams('q=gigoteuse&page=3'))).toBe(
      'q=gigoteuse',
    );
  });

  it('maps availability to the API flags and leaves the default sort out', () => {
    const query = toCatalogQuery(
      'fr',
      { category: 'vetements' },
      { ...emptyFilters, availability: ['stock', 'promo'] },
    );

    expect(query).toMatchObject({
      category: 'vetements',
      inStock: true,
      isNew: false,
      onSale: true,
    });
    expect(query.sort).toBeUndefined();
  });

  it('counts active filters and toggles values', () => {
    expect(activeFilterCount({ ...emptyFilters, ages: ['0-3'], maxPrice: 50 })).toBe(2);
    expect(toggle(['a', 'b'], 'a')).toEqual(['b']);
    expect(toggle(['a'], 'b')).toEqual(['a', 'b']);
  });
});
