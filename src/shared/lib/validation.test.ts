import type { z } from 'zod';
import { email, swissPhone, swissPostalCode } from './validation';

function firstError(schema: z.ZodType, value: string) {
  const result = schema.safeParse(value);
  return result.success ? undefined : result.error.issues[0]?.message;
}

describe('swissPostalCode', () => {
  it.each(['1000', '8001', '9999'])('accepts %s', (value) => {
    expect(firstError(swissPostalCode(), value)).toBeUndefined();
  });

  it.each(['800', '80011', '0123', 'abcd'])('rejects %s', (value) => {
    expect(firstError(swissPostalCode(), value)).toBe('postalCode');
  });

  it('asks for a missing value first', () => {
    expect(firstError(swissPostalCode(), '  ')).toBe('required');
  });
});

describe('swissPhone', () => {
  it.each(['+41 79 123 45 67', '079 123 45 67', '0041791234567', '044/123.45.67'])(
    'accepts %s',
    (value) => {
      expect(firstError(swissPhone(), value)).toBeUndefined();
    },
  );

  it('normalises the number', () => {
    expect(swissPhone().parse('+41 79 123 45 67')).toBe('+41791234567');
  });

  it.each(['+33 6 12 34 56 78', '79 123 45 67', '079 123 45'])('rejects %s', (value) => {
    expect(firstError(swissPhone(), value)).toBe('phone');
  });
});

describe('email', () => {
  it('accepts a normal address', () => {
    expect(firstError(email(), 'lea.muller@exemple.ch')).toBeUndefined();
  });

  it.each(['lea.exemple.ch', 'lea@', 'lea@exemple'])('rejects %s', (value) => {
    expect(firstError(email(), value)).toBe('email');
  });
});
