import { formatChf } from './money';

const chf = (text: string) => text.replace(' ', '\u00a0');

describe('formatChf', () => {
  it.each([
    [24.9, 'CHF 24.90'],
    [0, 'CHF 0.00'],
    [999.99, 'CHF 999.99'],
    [1249, "CHF 1'249.00"],
    [1234567.5, "CHF 1'234'567.50"],
    [-10, '-CHF 10.00'],
    [-0.001, 'CHF 0.00'],
  ])('formats %d as %s', (amount, expected) => {
    expect(formatChf(amount)).toBe(chf(expected));
  });

  it('keeps CHF and the amount on one line', () => {
    expect(formatChf(5)).toContain('\u00a0');
  });
});
