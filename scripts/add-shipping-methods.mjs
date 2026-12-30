// Adds the shop's delivery methods to the .NET API, in the four languages. Without them nobody can
// get past the "Livraison" step. Check the prices below first; codes the API already has are skipped.
//
//   node --env-file=.env scripts/add-shipping-methods.mjs     → the API in .env (API_URL)
//
// Shows what it will add, asks for an administrator's sign-in, and adds nothing without "yes".
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';

const FREE_FROM = 80;

/** `MATERNITY` and `LIECHTENSTEIN` are codes the checkout knows: keep them as they are. */
const methods = [
  {
    code: 'POST_PRIORITY',
    carrier: 'SwissPost',
    price: 9,
    freeShippingThreshold: FREE_FROM,
    minDeliveryDays: 1,
    maxDeliveryDays: 1,
    names: {
      fr: ['La Poste Priority', 'Livré le jour ouvrable suivant, si commandé avant 14 h'],
      de: ['Die Post Priority', 'Lieferung am nächsten Werktag bei Bestellung vor 14 Uhr'],
      it: ['La Posta Priority', 'Consegna il giorno lavorativo seguente, se ordina entro le 14'],
      en: ['Swiss Post Priority', 'Delivered the next working day, if ordered before 2 pm'],
    },
  },
  {
    code: 'POST_ECONOMY',
    carrier: 'SwissPost',
    price: 7,
    freeShippingThreshold: FREE_FROM,
    minDeliveryDays: 2,
    maxDeliveryDays: 3,
    names: {
      fr: ['La Poste Economy', '2 à 3 jours ouvrables'],
      de: ['Die Post Economy', '2 bis 3 Werktage'],
      it: ['La Posta Economy', 'Da 2 a 3 giorni lavorativi'],
      en: ['Swiss Post Economy', '2 to 3 working days'],
    },
  },
  {
    code: 'POST_PICKUP',
    carrier: 'Pickup',
    price: 6,
    freeShippingThreshold: FREE_FROM,
    minDeliveryDays: 1,
    maxDeliveryDays: 2,
    names: {
      fr: ['Point de retrait ou automate My Post 24', 'Choisissez un lieu près de chez vous'],
      de: ['Abholstelle oder My Post 24', 'Wählen Sie einen Ort in Ihrer Nähe'],
      it: ['Punto di ritiro o My Post 24', 'Scelga un luogo vicino a lei'],
      en: ['Pick-up point or My Post 24', 'Choose a place near you'],
    },
  },
  {
    code: 'MATERNITY',
    carrier: 'SwissPost',
    price: 9,
    freeShippingThreshold: null,
    minDeliveryDays: 1,
    maxDeliveryDays: 1,
    names: {
      fr: ['Livraison à la maternité', 'Indiquez l’hôpital et le nom de la maman'],
      de: ['Lieferung in die Geburtsklinik', 'Geben Sie das Spital und den Namen der Mutter an'],
      it: ['Consegna in maternità', 'Indichi l’ospedale e il nome della mamma'],
      en: ['Delivery to the maternity ward', 'Tell us the hospital and the mother’s name'],
    },
  },
  {
    code: 'LIECHTENSTEIN',
    carrier: 'SwissPost',
    price: 12,
    freeShippingThreshold: null,
    minDeliveryDays: 2,
    maxDeliveryDays: 3,
    names: {
      fr: ['Liechtenstein', '2 à 3 jours ouvrables'],
      de: ['Liechtenstein', '2 bis 3 Werktage'],
      it: ['Liechtenstein', 'Da 2 a 3 giorni lavorativi'],
      en: ['Liechtenstein', '2 to 3 working days'],
    },
  },
];

if (!process.env.API_URL) {
  console.error('API_URL is missing: run with `node --env-file=.env …`.');
  process.exit(1);
}
const api = new URL(process.env.API_URL.replace(/\/+$/, '').replace(/\/api$/, '')).origin;

async function call(path, init = {}) {
  const response = await fetch(`${api}${path}`, {
    ...init,
    headers: { 'content-type': 'application/json', ...init.headers },
    signal: AbortSignal.timeout(20_000),
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`${path} answered ${response.status} ${text.slice(0, 300)}`);
  }
  return { response, body: text ? JSON.parse(text) : null };
}

let hidden = false;
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!hidden) process.stdout.write(chunk);
    done();
  },
});
const terminal = createInterface({ input: process.stdin, output, terminal: process.stdin.isTTY });

async function main() {
  const { body: existing } = await call('/api/shipping-methods?language=fr');
  const known = new Set(existing.map((method) => method.code));
  const missing = methods.filter((method) => !known.has(method.code));
  if (missing.length === 0) {
    console.log(`${api} already has all ${methods.length} delivery methods.`);
    return;
  }

  console.log(`To add to ${api}:`);
  console.table(
    missing.map((method) => ({
      code: method.code,
      name: method.names.fr[0],
      CHF: method.price,
      'free from': method.freeShippingThreshold ?? 'never',
      days: `${method.minDeliveryDays}-${method.maxDeliveryDays}`,
    })),
  );
  if ((await terminal.question('Type "yes" to add them: ')).trim() !== 'yes') {
    console.log('Nothing added.');
    return;
  }
  const email = (await terminal.question('Administrator e-mail: ')).trim();
  process.stdout.write('Password (hidden): ');
  hidden = true;
  const password = await terminal.question('');
  hidden = false;
  console.log();

  const { response } = await call('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  const token = response.headers
    .getSetCookie()
    .map((cookie) => /^access_token=([^;]+)/.exec(cookie)?.[1])
    .find(Boolean);
  if (!token) throw new Error('Signed in, but the API sent no access_token cookie.');

  for (const { names, ...method } of missing) {
    await call('/api/shipping-methods', {
      method: 'POST',
      headers: { cookie: `access_token=${token}`, authorization: `Bearer ${token}` },
      body: JSON.stringify({
        ...method,
        sortOrder: methods.findIndex(({ code }) => code === method.code) + 1,
        translations: Object.entries(names).map(([language, [name, description]]) => ({
          language,
          name,
          description,
        })),
      }),
    });
    console.log(`Added ${method.code}`);
  }
}

try {
  await main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  terminal.close();
}
