import { readFilters, toProductFilters } from './filters';

const categories = [
  { categoryId: 'c-1', name: 'Sommeil', slug: 'sommeil', imageUrl: null, sortOrder: 1 },
];

describe('home filters', () => {
  it('reads category and age from the URL', () => {
    expect(readFilters(new URLSearchParams('categorie=sommeil&age=0-3'))).toEqual({
      categorie: 'sommeil',
      age: '0-3',
    });
  });

  it('maps the category slug to the id the API expects', () => {
    expect(toProductFilters('fr', { categorie: 'sommeil', age: '0-3' }, categories)).toEqual({
      locale: 'fr',
      categoryId: 'c-1',
      ageRange: '0-3',
    });
  });

  it('ignores an unknown category instead of showing nothing', () => {
    expect(toProductFilters('de', { categorie: 'velos', age: null }, categories)).toEqual({
      locale: 'de',
      categoryId: undefined,
      ageRange: undefined,
    });
  });
});
