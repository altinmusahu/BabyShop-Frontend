import { ageRanges } from '@mocks/fixtures/ageRanges';
import { describeAges } from './ages';

const ids = (...codes: string[]) =>
  ageRanges.filter((range) => codes.includes(range.code)).map((range) => range.id);

describe('describeAges', () => {
  it('lists the ranges a product fits, in age order', () => {
    expect(describeAges(ids('3-6', '0-3'), ageRanges)).toEqual({
      kind: 'list',
      ranges: '0–3 · 3–6',
    });
  });

  it('turns every range into a span', () => {
    expect(describeAges(ids('0-3', '3-6', '6-12', '12-24'), ageRanges)).toEqual({
      kind: 'span',
      from: 0,
      to: 24,
    });
  });

  it('says nothing when the product has no age', () => {
    expect(describeAges([], ageRanges)).toBeNull();
  });
});
