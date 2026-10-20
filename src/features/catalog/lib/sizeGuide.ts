/**
 * Swiss baby sizes: the size is the child's length in centimetres. Indicative values used by the
 * size guide (the shop's own table, not per brand).
 */
export type SizeRow = {
  size: string;
  age: { kind: 'preemie' } | { kind: 'birth' } | { kind: 'months'; from: number; to: number };
  length: { from: number; to: number };
  weight: { from: number | null; to: number };
  /** The newborn sizes most parents ask about. */
  highlight: boolean;
};

export const sizeGuide: SizeRow[] = [
  {
    size: '44',
    age: { kind: 'preemie' },
    length: { from: 41, to: 44 },
    weight: { from: null, to: 2.5 },
    highlight: false,
  },
  {
    size: '50',
    age: { kind: 'birth' },
    length: { from: 45, to: 50 },
    weight: { from: 2.5, to: 3.5 },
    highlight: true,
  },
  {
    size: '56',
    age: { kind: 'months', from: 0, to: 1 },
    length: { from: 51, to: 56 },
    weight: { from: 3.5, to: 4.5 },
    highlight: true,
  },
  {
    size: '62',
    age: { kind: 'months', from: 1, to: 3 },
    length: { from: 57, to: 62 },
    weight: { from: 4.5, to: 6 },
    highlight: false,
  },
  {
    size: '68',
    age: { kind: 'months', from: 3, to: 6 },
    length: { from: 63, to: 68 },
    weight: { from: 6, to: 7.5 },
    highlight: false,
  },
  {
    size: '74',
    age: { kind: 'months', from: 6, to: 9 },
    length: { from: 69, to: 74 },
    weight: { from: 7.5, to: 9 },
    highlight: false,
  },
  {
    size: '80',
    age: { kind: 'months', from: 9, to: 12 },
    length: { from: 75, to: 80 },
    weight: { from: 9, to: 10.5 },
    highlight: false,
  },
  {
    size: '86',
    age: { kind: 'months', from: 12, to: 18 },
    length: { from: 81, to: 86 },
    weight: { from: 10.5, to: 12 },
    highlight: false,
  },
  {
    size: '92',
    age: { kind: 'months', from: 18, to: 24 },
    length: { from: 87, to: 92 },
    weight: { from: 12, to: 14 },
    highlight: false,
  },
];
