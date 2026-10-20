import { passwordStrength } from './passwordStrength';

describe('passwordStrength', () => {
  it.each([
    ['', 0],
    ['court', 1],
    ['douceurdoux', 2],
    ['Douceur2026', 3],
    ['Petit-bonheur-2026', 4],
  ] as const)('%s → %d', (password, score) => {
    expect(passwordStrength(password)).toBe(score);
  });
});
