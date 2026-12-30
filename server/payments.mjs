// Payrexx payments. Runs on the server only: PAYREXX_API_KEY must never reach the browser bundle.
// Used by server.mjs (production) and by vite.config.ts (development).
//
//   POST /api/orders/{id}/payment-session   creates a Payrexx Gateway, answers with its page's URL
//   GET  /api/orders/{id}/payment-session   { status: paid | pending | failed | none }
//   POST /api/payments/webhooks/payrexx     Payrexx tells us a transaction changed
//
// The .NET API stays the record: each Gateway is stored as a payment (`/api/payments`) of the order,
// so nothing is kept in memory here. Two rules keep it safe:
//   - the amount comes from the order in the API, never from the browser;
//   - an order counts as paid only when Payrexx itself says so. A webhook only tells us to go and ask.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { createOrderEmails } from './emails/send.mjs';
import { createShopSession } from './shopSession.mjs';

const PAYREXX_API = 'https://api.payrexx.com/v1.19';
const TIMEOUT_MS = 8_000;
const MAX_BODY_BYTES = 256 * 1024;
/** Minutes before an unused payment page closes. */
const PAGE_VALIDITY = 60;
/** How long the account's list of enabled payment methods is remembered. */
const METHODS_TTL_MS = 10 * 60_000;
const CURRENCY = 'CHF';

/** The API's PaymentProvider enum has no `Payrexx` yet; the id's prefix tells these payments apart. */
const PROVIDER = 'Manual';
const ID_PREFIX = 'payrexx:';

const UUID = '[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}';
const sessionRoute = new RegExp(`^/api/orders/(${UUID})/payment-session$`);
const webhookRoute = '/api/payments/webhooks/payrexx';
const isUuid = (value) => typeof value === 'string' && new RegExp(`^${UUID}$`).test(value);

/**
 * The shop's payment methods: `pm` is what Payrexx's page offers, `method` how the API records it.
 * `Any` (paying again after a failure) offers everything enabled in the Payrexx account.
 */
const methods = {
  Twint: { pm: ['twint'], method: 'Twint' },
  ApplePay: { pm: ['apple-pay'], method: 'Card' },
  Card: { pm: ['visa', 'mastercard', 'american-express'], method: 'Card' },
  PostFinance: { pm: ['post-finance-pay'], method: 'PostFinance' },
  Any: { pm: null, method: 'Card' },
};

/**
 * Payrexx status → the API's PaymentStatus. Only outcomes that settle the payment are recorded: after
 * a declined card the customer can still pay on the same page.
 */
const settledStatus = {
  confirmed: 'Captured',
  'partially-refunded': 'PartiallyRefunded',
  refunded: 'Refunded',
};
const failedStatuses = new Set(['cancelled', 'declined', 'error', 'expired']);

/** How and when a Gateway was paid, from its successful transaction. */
function paidTransaction(gateway) {
  const transactions = (gateway.invoices ?? []).flatMap((invoice) => invoice.transactions ?? []);
  const paid = transactions.find(({ status }) => status === 'confirmed') ?? transactions[0];
  return {
    brand: paid?.payment?.brand ?? null,
    test: paid?.mode === 'TEST',
    paidAt: paid?.time ?? null,
  };
}

/** An error whose status is sent to the caller. */
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** Payrexx wants `babyin`; the account's whole address (`https://babyin.payrexx.com/`) works too. */
const instanceName = (value) =>
  value
    ?.trim()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
    .replace(/\.payrexx\.com$/i, '');

const cents = (amount) => Math.round(amount * 100);

async function readBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new HttpError(413, 'Body too large');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError(400, 'Body is not valid JSON');
  }
}

function send(response, status, body) {
  const type = status >= 400 ? 'application/problem+json' : 'application/json';
  response.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' });
  response.end(JSON.stringify(body));
}

async function call(name, url, { headers, body, ...init } = {}) {
  let response;
  let text;
  try {
    response = await fetch(url, {
      ...init,
      headers: { ...headers, ...(body && { 'content-type': 'application/json' }) },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    text = await response.text();
  } catch (error) {
    throw new HttpError(502, `${name} is unreachable: ${error.message}`);
  }
  if (!response.ok) {
    const error = new HttpError(502, `${name} answered ${response.status}: ${text.slice(0, 300)}`);
    error.upstreamStatus = response.status;
    throw error;
  }
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError(502, `${name} did not answer with JSON`);
  }
}

/**
 * @param {{ apiOrigin: string, env: Record<string, string | undefined> }} options
 */
export function createPayments({ apiOrigin, env }) {
  const instance = instanceName(env.PAYREXX_INSTANCE);
  const apiKey = env.PAYREXX_API_KEY?.trim();
  const signingKey = env.PAYREXX_WEBHOOK_SECRET?.trim();
  const enabled = Boolean(instance && apiKey);
  if (!enabled) {
    console.warn('Payrexx is off: set PAYREXX_INSTANCE and PAYREXX_API_KEY to take payments.');
  }

  const shopApi = (path, init) => call('Shop API', new URL(path, apiOrigin), init);
  const shopSession = createShopSession({ apiOrigin, env });
  const sendOrderEmails = createOrderEmails({ env });

  /** Only administrators may change a payment: these calls carry the server's own sign-in. */
  async function shopApiAsAdmin(path, init) {
    try {
      return await shopApi(path, { ...init, headers: await shopSession.headers() });
    } catch (error) {
      if (error.upstreamStatus !== 401) throw error;
      // The sign-in expired: once more with a new one.
      return shopApi(path, { ...init, headers: await shopSession.headers({ renew: true }) });
    }
  }

  async function payrexx(path, init) {
    const url = `${PAYREXX_API}/${path}?instance=${encodeURIComponent(instance)}`;
    const answer = await call('Payrexx', url, { ...init, headers: { 'X-API-KEY': apiKey } });
    // Some errors come back as HTTP 200 with `status: "error"`.
    if (answer?.status !== 'success' || !answer.data?.length) {
      throw new HttpError(502, `Payrexx: ${answer?.message ?? 'unexpected answer'}`);
    }
    return answer.data;
  }

  /**
   * The wanted methods that the Payrexx account has. Payrexx refuses the whole payment when one is
   * missing (American Express, say). `null` offers every enabled method.
   */
  let enabledMethods = { ids: new Set(), until: 0 };
  async function availableMethods(wanted) {
    if (!wanted) return null;
    if (Date.now() > enabledMethods.until) {
      try {
        const list = await payrexx('PaymentMethod/');
        const ids = new Set(list.map((method) => method.id));
        enabledMethods = { ids, until: Date.now() + METHODS_TTL_MS };
      } catch (error) {
        console.error(`Offering every payment method: ${error.message}`);
        return null;
      }
    }
    const available = wanted.filter((id) => enabledMethods.ids.has(id));
    return available.length > 0 ? available : null;
  }

  async function getOrder(orderId) {
    try {
      return await shopApi(`/api/orders/${orderId}`);
    } catch (error) {
      if (error.upstreamStatus === 404) throw new HttpError(404, 'Order not found');
      throw error;
    }
  }

  /** The order's payments that went through Payrexx. */
  async function getPayments(orderId) {
    const answer = await shopApi(`/api/payments?orderId=${orderId}`);
    const list = Array.isArray(answer) ? answer : (answer?.items ?? []);
    return list.filter((payment) => payment.providerPaymentId?.startsWith(ID_PREFIX));
  }

  /** What Payrexx says about one stored payment, written to the API when it is settled. */
  async function checkPayment(order, payment) {
    const gatewayId = payment.providerPaymentId.slice(ID_PREFIX.length);
    if (!/^\d+$/.test(gatewayId)) return { status: 'failed', recorded: true };
    const [gateway] = await payrexx(`Gateway/${gatewayId}/`);

    if (gateway.referenceId !== order.id || gateway.amount !== cents(order.grandTotal)) {
      console.error(`Payrexx gateway ${gatewayId} does not match order ${order.id}: ignored.`);
      return { status: 'failed', recorded: true };
    }
    const settled = settledStatus[gateway.status];
    if (!settled) {
      return { status: failedStatuses.has(gateway.status) ? 'failed' : 'pending', recorded: true };
    }
    let recorded = true;
    if (payment.status !== settled) {
      try {
        const { brand, test, paidAt } = paidTransaction(gateway);
        await shopApiAsAdmin(`/api/payments/${payment.id}/status`, {
          method: 'PUT',
          body: {
            status: settled,
            providerStatus: test ? `${gateway.status} (test)` : gateway.status,
            cardBrand: brand,
          },
        });
        // Once, when the payment is first recorded. Not awaited: the customer should not wait for it.
        if (settled === 'Captured') void sendOrderEmails(order, { brand, test, paidAt });
      } catch (error) {
        // The customer did pay: say so, and let the webhook's retries record it.
        recorded = false;
        console.error(`Order ${order.id} is ${gateway.status} but not recorded: ${error.message}`);
      }
    }
    return { status: 'paid', recorded };
  }

  async function reconcile(orderId) {
    const [order, payments] = await Promise.all([getOrder(orderId), getPayments(orderId)]);
    const checks = await Promise.all(payments.map((payment) => checkPayment(order, payment)));
    const has = (status) => checks.some((check) => check.status === status);
    const status = ['paid', 'pending', 'failed'].find(has) ?? 'none';
    return {
      order,
      status: order.paymentStatus === 'Paid' ? 'paid' : status,
      recorded: checks.every((check) => check.recorded),
    };
  }

  // The webhook and the customer usually arrive together: they share one check per order.
  const running = new Map();
  function reconcileOnce(orderId) {
    const key = orderId.toLowerCase();
    let check = running.get(key);
    if (!check) {
      check = reconcile(key).finally(() => running.delete(key));
      running.set(key, check);
    }
    return check;
  }

  /** The confirmation page of this very order on this very shop; anything else is refused. */
  function readReturnUrl(value, orderId, host) {
    const url = URL.canParse(value) ? new URL(value) : null;
    const match = url && /^\/(fr|de|it|en)\/commande\/merci\/([^/]+)$/.exec(url.pathname);
    if (!match || url.host !== host || match[2] !== orderId) {
      throw new HttpError(400, 'Invalid returnUrl');
    }
    return { page: `${url.origin}${url.pathname}`, language: match[1] };
  }

  async function startSession(orderId, request) {
    const body = parseJson((await readBody(request)).toString('utf8'));
    const { page, language } = readReturnUrl(body?.returnUrl, orderId, request.headers.host);
    const choice = Object.hasOwn(methods, body.method) ? methods[body.method] : null;
    if (!choice) throw new HttpError(422, 'This payment method is not available online');

    const { order, status } = await reconcileOnce(orderId);
    if (status === 'paid') return { status: 'paid', redirectUrl: null };
    if (order.status === 'Cancelled') throw new HttpError(409, 'The order is cancelled');
    const amount = cents(order.grandTotal);
    if (!(amount > 0)) throw new HttpError(409, 'The order has nothing to pay');

    const address = order.billingAddress ?? order.shippingAddress ?? {};
    const prefilled = {
      email: order.email,
      forename: address.firstName,
      surname: address.lastName,
      street: [address.street, address.houseNumber].filter(Boolean).join(' '),
      postcode: address.postalCode,
      place: address.city,
      country: address.countryCode,
      phone: address.phoneNumber,
    };
    const pm = await availableMethods(choice.pm);
    const [gateway] = await payrexx('Gateway/', {
      method: 'POST',
      body: {
        amount,
        currency: CURRENCY,
        referenceId: order.id,
        purpose: `babyin ${order.orderNumber}`,
        language,
        validity: PAGE_VALIDITY,
        skipResultPage: true,
        successRedirectUrl: page,
        failedRedirectUrl: `${page}?paiement=echec`,
        cancelRedirectUrl: `${page}?paiement=annule`,
        ...(pm && { pm }),
        fields: Object.fromEntries(
          Object.entries(prefilled)
            .filter(([, value]) => value)
            .map(([name, value]) => [name, { value }]),
        ),
      },
    });
    // Stored before the customer leaves: without it, their payment could not be found again.
    await shopApi('/api/payments', {
      method: 'POST',
      body: {
        orderId: order.id,
        provider: PROVIDER,
        method: choice.method,
        amount: order.grandTotal,
        currency: CURRENCY,
        providerPaymentId: `${ID_PREFIX}${gateway.id}`,
      },
    });
    return { status: 'redirect', redirectUrl: gateway.link };
  }

  function checkSignature(raw, signature) {
    const expected = createHmac('sha256', signingKey).update(raw).digest();
    const given = Buffer.from(String(signature ?? ''), 'hex');
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
      throw new HttpError(401, 'Invalid webhook signature');
    }
  }

  /** Payrexx repeats a webhook that did not get a 2xx (when retries are on in its settings). */
  async function receiveWebhook(request) {
    const raw = await readBody(request);
    if (signingKey) checkSignature(raw, request.headers['x-webhook-signature']);
    const text = raw.toString('utf8');
    let orderId;
    if (request.headers['content-type']?.includes('x-www-form-urlencoded')) {
      const form = new URLSearchParams(text);
      orderId =
        form.get('transaction[referenceId]') || form.get('transaction[invoice][referenceId]');
    } else {
      const transaction = parseJson(text)?.transaction;
      orderId = transaction?.referenceId || transaction?.invoice?.referenceId;
    }
    // Payouts, subscriptions and payments made elsewhere in the same Payrexx account.
    if (!isUuid(orderId)) return { received: true };

    try {
      const { recorded } = await reconcileOnce(orderId);
      if (!recorded) throw new HttpError(502, 'The payment could not be recorded');
    } catch (error) {
      // Not an order of this shop: asking again would not help.
      if (error.status !== 404) throw error;
    }
    return { received: true };
  }

  function route(request) {
    const { pathname } = new URL(request.url ?? '/', 'http://shop');
    if (pathname === webhookRoute && request.method === 'POST') {
      return () => receiveWebhook(request);
    }
    const orderId = sessionRoute.exec(pathname)?.[1];
    if (orderId && request.method === 'POST') return () => startSession(orderId, request);
    if (orderId && request.method === 'GET') {
      return async () => ({ status: (await reconcileOnce(orderId)).status });
    }
    return null;
  }

  /** Answers payment requests. `false` means the request is not one, and goes on to the API. */
  return async function handlePayment(request, response) {
    const answer = enabled ? route(request) : null;
    if (!answer) return false;
    try {
      send(response, 200, await answer());
    } catch (error) {
      const status = error instanceof HttpError ? error.status : 500;
      console.error(`${request.method} ${request.url}: ${error.message}`);
      send(response, status, { status, title: 'Payment request failed' });
    }
    return true;
  };
}
