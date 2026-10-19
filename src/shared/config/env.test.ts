import { parseEnv } from './env';

describe('parseEnv', () => {
  it('defaults to the same-origin API without mocks', () => {
    expect(parseEnv({})).toEqual({ VITE_API_BASE_URL: '', VITE_API_MOCKS: false });
  });

  it('reads the mock switch', () => {
    expect(parseEnv({ VITE_API_MOCKS: 'true' }).VITE_API_MOCKS).toBe(true);
  });

  it('fails fast on a malformed API origin', () => {
    expect(() => parseEnv({ VITE_API_BASE_URL: 'localhost:5115' })).toThrow(/VITE_API_BASE_URL/);
  });
});
