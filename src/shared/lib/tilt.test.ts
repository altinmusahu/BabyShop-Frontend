import { stickerTilt } from './tilt';

describe('stickerTilt', () => {
  const ids = ['3f2a8c1e-0000-4000-8000-000000000001', 'b7d1', '', 'body-croise-coton-bio'];

  it('stays between -2 and 2 degrees', () => {
    for (const id of ids) {
      expect(Math.abs(stickerTilt(id))).toBeLessThanOrEqual(2);
    }
  });

  it('is stable for the same id', () => {
    expect(stickerTilt('b7d1')).toBe(stickerTilt('b7d1'));
  });

  it('differs between products', () => {
    expect(new Set(ids.map(stickerTilt)).size).toBeGreaterThan(1);
  });
});
