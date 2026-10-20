import { listSlug, listTitleNames } from './listNames';

describe('list names', () => {
  it('joins the parents', () => {
    expect(listTitleNames(['Sara', ' Luca '])).toBe('Sara & Luca');
    expect(listTitleNames(['Zoé', ''])).toBe('Zoé');
  });

  it('builds a readable address', () => {
    expect(listSlug(['Zoé', 'Jérôme'])).toBe('zoe-jerome');
    expect(listSlug(['', ''])).toBe('');
  });
});
