// The e-mails of a paid order, sent with Resend: the invoice (with its PDF) and the thank-you.
import { readFile } from 'node:fs/promises';
import { company } from './company.mjs';
import { invoiceEmail, thanksEmail } from './html.mjs';
import { invoicePdf } from './invoicePdf.mjs';
import { orderView } from './orderView.mjs';
import { fill } from './texts.mjs';

const RESEND_API = 'https://api.resend.com/emails';
const RETRY_MS = [2_000, 10_000, 30_000];

const image = async (name) => ({
  filename: `${name}.png`,
  content: (await readFile(new URL(`../../public/brand/${name}.png`, import.meta.url))).toString(
    'base64',
  ),
  content_type: 'image/png',
  content_id: name,
});

/** Both messages, ready for Resend except for `from`. */
export async function orderEmails(order, payment, { shopUrl }) {
  const view = orderView(order, payment);
  const { t } = view;
  const subject = (text) => (view.test ? `[TEST] ${text}` : text);
  const [logo, heart, pdf] = await Promise.all([image('logo'), image('heart'), invoicePdf(view)]);
  const common = { to: [order.email], reply_to: company.email };
  return {
    thanks: {
      ...common,
      subject: subject(fill(t.thanksSubject, { name: view.firstName })),
      html: thanksEmail(view, shopUrl),
      attachments: [logo, heart],
    },
    invoice: {
      ...common,
      subject: subject(fill(t.invoiceSubject, view)),
      html: invoiceEmail(view),
      attachments: [
        {
          filename: `${t.invoice}-${view.number}.pdf`,
          content: pdf.toString('base64'),
          content_type: 'application/pdf',
        },
        logo,
      ],
    },
  };
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** @param {{ env: Record<string, string | undefined> }} options */
export function createOrderEmails({ env }) {
  const apiKey = env.RESEND_API_KEY?.trim();
  const from = env.EMAIL_FROM?.trim() || `${company.brand} <${company.email}>`;
  const shopUrl = (env.SHOP_URL?.trim() || `https://${company.website}`).replace(/\/+$/, '');
  if (!apiKey) console.warn('Order e-mails are off: set RESEND_API_KEY to send them.');

  async function send(message, key) {
    for (let attempt = 0; ; attempt += 1) {
      let failure;
      let final = false;
      try {
        const response = await fetch(RESEND_API, {
          method: 'POST',
          headers: {
            authorization: `Bearer ${apiKey}`,
            'content-type': 'application/json',
            // Resend sends a message with the same key once, however often it is asked in 24 hours.
            ...(key && { 'idempotency-key': key }),
          },
          body: JSON.stringify({ from, ...message }),
          signal: AbortSignal.timeout(20_000),
        });
        if (response.ok) return;
        const text = await response.text();
        failure = `Resend answered ${response.status}: ${text.slice(0, 300)}`;
        // Our request is wrong (key, unverified domain…): asking again will not help.
        final = response.status < 500 && response.status !== 429 && !/concurrent/.test(text);
      } catch (error) {
        failure = `Resend is unreachable: ${error.message}`;
      }
      if (final || attempt >= RETRY_MS.length) throw new Error(failure);
      await wait(RETRY_MS[attempt]);
    }
  }

  /**
   * Sends both e-mails and reports in the log; never throws, so a payment is not affected.
   * `again` sends them even if they already went out today. Resolves to whether both were sent.
   */
  return async function sendOrderEmails(order, payment, { again = false } = {}) {
    if (!apiKey) return false;
    try {
      const messages = await orderEmails(order, payment, { shopUrl });
      const results = await Promise.allSettled(
        Object.entries(messages).map(([kind, message]) =>
          send(message, again ? null : `order-${kind}/${order.id}`),
        ),
      );
      const failures = results.filter(({ status }) => status === 'rejected');
      for (const { reason } of failures) {
        console.error(`Order ${order.id}: e-mail not sent. ${reason.message}`);
      }
      return failures.length === 0;
    } catch (error) {
      console.error(`Order ${order.id}: e-mails could not be made. ${error.message}`);
      return false;
    }
  };
}
