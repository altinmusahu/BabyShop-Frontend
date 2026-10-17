import { cn } from './cn';

describe('cn', () => {
  it('keeps a font size and a text colour together', () => {
    expect(cn('text-ui text-encre')).toBe('text-ui text-encre');
  });

  it('lets the later class win within the same group', () => {
    expect(cn('px-4 text-ui', 'px-6 text-small')).toBe('px-6 text-small');
  });
});
