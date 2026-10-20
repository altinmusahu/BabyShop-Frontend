import { suggestedSize } from './childAge';

const now = new Date('2026-10-20T10:00:00Z');
const child = (birthDate: string | null, dueDate: string | null = null) => ({
  id: 'c',
  nickname: null,
  birthDate,
  dueDate,
});

describe('suggestedSize', () => {
  it('suggests newborn sizes before birth', () => {
    expect(suggestedSize(child(null, '2027-02-14'), now)).toBe('50/56');
  });

  it.each([
    ['2026-10-01', '50/56'],
    ['2026-08-10', '62'],
    ['2026-06-01', '68'],
    ['2026-03-01', '74'],
    ['2025-12-01', '80'],
    ['2025-06-01', '86/92'],
  ])('born %s → %s', (birthDate, size) => {
    expect(suggestedSize(child(birthDate), now)).toBe(size);
  });
});
