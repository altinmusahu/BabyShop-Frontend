import { formatDate } from './dates';

describe('formatDate', () => {
  it('formats in Swiss time, not UTC', () => {
    // 23:30 UTC on 31 December is already 1 January in Zurich.
    expect(formatDate('2026-12-31T23:30:00Z', 'fr')).toBe('01.01.2027');
  });

  it('uses the Swiss regional format', () => {
    expect(formatDate('2027-06-15T10:00:00Z', 'de')).toBe('15.06.2027');
  });
});
