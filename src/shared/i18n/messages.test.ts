import de from './messages/de.json';
import en from './messages/en.json';
import fr from './messages/fr.json';
import italian from './messages/it.json';

function keys(messages: object, prefix = ''): string[] {
  return Object.entries(messages).flatMap(([key, value]: [string, unknown]) =>
    typeof value === 'object' && value !== null
      ? keys(value, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );
}

describe('messages', () => {
  const source = keys(fr).sort();

  it.each([
    ['de', de],
    ['it', italian],
    ['en', en],
  ])('%s has exactly the French keys', (_, messages) => {
    expect(keys(messages).sort()).toEqual(source);
  });
});
