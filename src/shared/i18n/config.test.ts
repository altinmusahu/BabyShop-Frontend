import { preferredLocale } from './config';

describe('preferredLocale', () => {
  it('picks the first language the shop speaks', () => {
    expect(preferredLocale(['es-ES', 'de-CH', 'fr'])).toBe('de');
  });

  it('falls back to French', () => {
    expect(preferredLocale(['es', 'pt-BR'])).toBe('fr');
    expect(preferredLocale([])).toBe('fr');
  });
});
