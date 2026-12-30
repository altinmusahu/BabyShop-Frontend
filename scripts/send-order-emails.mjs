// The e-mails of an order (invoice and thank-you), by hand: to look at them or to send them again.
//
//   node --env-file=.env scripts/send-order-emails.mjs <order id> --preview ./preview
//       writes invoice.html, thanks.html and the PDF there; sends nothing
//   node --env-file=.env scripts/send-order-emails.mjs <order id> --to me@example.ch
//       sends both to that address instead of the customer
//   node --env-file=.env scripts/send-order-emails.mjs <order id> --customer
//       sends both to the customer (again)
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { createOrderEmails, orderEmails } from '../server/emails/send.mjs';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    preview: { type: 'string' },
    to: { type: 'string' },
    customer: { type: 'boolean', default: false },
  },
});
const [orderId] = positionals;
const { preview, to, customer } = values;
if (!orderId || !process.env.API_URL || [preview, to, customer].filter(Boolean).length !== 1) {
  console.error('Usage: node --env-file=.env scripts/send-order-emails.mjs <order id>');
  console.error('       and one of: --preview <folder>, --to <address>, --customer');
  process.exit(1);
}

async function get(path) {
  const response = await fetch(new URL(path, process.env.API_URL));
  if (!response.ok) throw new Error(`${path} answered ${response.status}`);
  return response.json();
}

const id = encodeURIComponent(orderId);
const [order, payments] = await Promise.all([
  get(`/api/orders/${id}`),
  get(`/api/payments?orderId=${id}`),
]);
const paid = payments.find(({ status }) => status === 'Captured');
if (!paid && !preview) throw new Error('This order is not paid: the invoice would be wrong.');
const payment = {
  brand: paid?.cardBrand ?? null,
  paidAt: paid?.capturedAt ?? null,
  test: !paid || Boolean(paid.providerStatus?.includes('test')),
};

if (preview) {
  const messages = await orderEmails(order, payment, { shopUrl: 'https://babyin.shop' });
  await mkdir(preview, { recursive: true });
  for (const [kind, message] of Object.entries(messages)) {
    let { html } = message;
    for (const file of message.attachments) {
      const data = `data:${file.content_type};base64,${file.content}`;
      if (file.content_id) html = html.replaceAll(`cid:${file.content_id}`, data);
      else await writeFile(join(preview, file.filename), Buffer.from(file.content, 'base64'));
    }
    await writeFile(join(preview, `${kind}.html`), html);
  }
  console.log(`Written to ${preview}. Nothing was sent.`);
} else {
  const send = createOrderEmails({ env: process.env });
  const sent = await send(to ? { ...order, email: to } : order, payment, { again: true });
  console.log(sent ? `Sent to ${to ?? 'the customer'}.` : 'Not everything was sent, see above.');
  if (!sent) process.exitCode = 1;
}
