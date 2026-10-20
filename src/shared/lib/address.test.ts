import { addressLine, joinStreet, splitStreet } from './address';

describe('splitStreet', () => {
  it.each([
    ['Rue du Marché 12', 'Rue du Marché', '12'],
    ['Bahnhofstrasse 7a', 'Bahnhofstrasse', '7a'],
    ['Avenue Pierre-Decker 2', 'Avenue Pierre-Decker', '2'],
    ['Chemin des Lilas 14-16', 'Chemin des Lilas', '14-16'],
    ['Postfach', 'Postfach', null],
  ])('%s', (value, street, houseNumber) => {
    expect(splitStreet(value)).toEqual({ street, houseNumber });
  });

  it('joins back', () => {
    expect(joinStreet('Rue du Marché', '12')).toBe('Rue du Marché 12');
    expect(
      addressLine({
        street: 'Rue du Marché',
        houseNumber: '12',
        postalCode: '1003',
        city: 'Lausanne',
      }),
    ).toBe('Rue du Marché 12, 1003 Lausanne');
  });
});
