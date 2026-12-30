// The two e-mails as HTML. Tables and inline styles on purpose: Outlook and Gmail ignore most CSS.
// Pictures are attached and shown by `cid:`, so they appear without loading anything remote.
import { colors as c, company } from './company.mjs';
import { fill } from './texts.mjs';

const display = "Fredoka,'Trebuchet MS',Verdana,Arial,sans-serif";
const body = "Nunito,'Segoe UI',Helvetica,Arial,sans-serif";

const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const e = (value) => String(value).replace(/[&<>"']/g, (char) => escapes[char]);

const table = (content, style = '') =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;${style}">${content}</table>`;

const paragraph = (text, style = '') =>
  `<p style="margin:0;font:400 16px/1.6 ${body};color:${c.encre};${style}">${text}</p>`;

const heading = (text, size = 20) =>
  `<h2 style="margin:0;font:600 ${size}px/1.25 ${display};color:${c.encre}">${text}</h2>`;

const button = (href, label, { background, color }) =>
  `<a href="${e(href)}" style="display:inline-block;margin:0 8px 10px 0;padding:13px 24px;border-radius:999px;background:${background};color:${color};font:700 16px/1.2 ${body};text-decoration:none">${e(label)}</a>`;

const card = (content, background, top = 20) =>
  `<tr><td style="padding:${top}px 32px 0">${table(
    `<tr><td style="padding:24px;border-radius:22px;background:${background}">${content}</td></tr>`,
  )}</td></tr>`;

function layout(view, { title, preview, band, hero, content }) {
  const { t, language } = view;
  const test = view.test
    ? `<tr><td align="center" style="padding:10px;background:${c.soleil};font:700 13px/1.4 ${body};color:${c.encre}">${e(t.test)}</td></tr>`
    : '';
  return `<!DOCTYPE html>
<html lang="${language}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${e(title)}</title>
<style>@media (max-width:480px){.wide{padding-left:20px!important;padding-right:20px!important}.title{font-size:28px!important}}</style>
</head>
<body style="margin:0;padding:0;background:${c.lilas}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${e(preview)}</div>
${table(
  `<tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:${c.white};border-radius:28px;overflow:hidden">
${test}
<tr><td align="center" style="padding:30px 32px 26px"><img src="cid:logo" width="168" alt="babyin" style="display:block;width:168px;height:auto;border:0"></td></tr>
<tr><td class="wide" align="center" style="padding:38px 40px 40px;background:${band}">${hero}</td></tr>
${content}
<tr><td align="center" style="padding:32px 32px 34px">
<p style="margin:0 0 6px;font:400 13px/1.6 ${body};color:${c.muted}"><strong style="color:${c.encre}">${e(company.legalName)}</strong> · ${e(company.street)} · ${e(company.town)} · ${e(t.country.CH)}<br>${e(t.uid)} ${e(company.uid)} · <a href="mailto:${company.email}" style="color:${c.deep}">${company.email}</a></p>
<p style="margin:0;font:400 12px/1.6 ${body};color:${c.muted}">${e(fill(t.footer, { website: company.website }))}</p>
</td></tr>
</table>
</td></tr>`,
  `background:${c.lilas}`,
)}
</body>
</html>`;
}

function itemRows(view, { prices }) {
  const cell = `padding:12px 0;border-bottom:1px solid ${c.line};vertical-align:top;font:400 15px/1.45 ${body};color:${c.encre}`;
  const detail = (text) =>
    text ? `<br><span style="color:${c.muted};font-size:14px">${e(text)}</span>` : '';
  return view.items
    .map(
      (item) =>
        `<tr><td style="${cell}"><strong>${e(item.name)}</strong>${detail(item.variant)}${detail(
          prices ? `${item.quantity} × ${item.unitPrice}` : '',
        )}</td><td align="right" style="${cell};white-space:nowrap;padding-left:14px"><strong>${e(
          prices ? item.total : `× ${item.quantity}`,
        )}</strong></td></tr>`,
    )
    .join('');
}

function totalRows(view) {
  const row = (label, value, style) =>
    `<tr><td style="padding:5px 0;${style}">${e(label)}</td><td align="right" style="padding:5px 0;white-space:nowrap;${style}">${e(value)}</td></tr>`;
  const normal = `font:400 15px/1.4 ${body};color:${c.encre}`;
  const small = `font:400 13px/1.4 ${body};color:${c.muted}`;
  return `<tr><td colspan="2" style="height:10px"></td></tr>${view.totals
    .map(([label, value]) => row(label, value, normal))
    .join(
      '',
    )}${row(view.t.total, view.total, `font:600 20px/1.6 ${display};color:${c.encre}`)}${view.vat
    .map(([label, value]) => row(label, value, small))
    .join('')}`;
}

const contactButtons = (t) =>
  button(`tel:${company.phone.replaceAll(' ', '')}`, `${t.call} · ${company.phone}`, {
    background: c.deep,
    color: c.white,
  }) + button(`mailto:${company.email}`, t.write, { background: c.white, color: c.deep });

export function invoiceEmail(view) {
  const { t } = view;
  const title = fill(t.invoiceSubject, view);
  const facts = [
    [t.invoiceNumber, view.number],
    [t.paidOn, view.date],
    ...(view.paidWith ? [[t.paidWith, view.paidWith]] : []),
  ]
    .map(
      ([label, value]) =>
        `<tr><td style="padding:4px 0;font:400 15px/1.4 ${body};color:${c.muted}">${e(label)}</td><td align="right" style="padding:4px 0;font:700 15px/1.4 ${body};color:${c.encre}">${e(value)}</td></tr>`,
    )
    .join('');

  return layout(view, {
    title,
    preview: fill(t.invoicePreview, view),
    band: c.tintSoleil,
    hero: `<h1 class="title" style="margin:0 0 12px;font:600 34px/1.15 ${display};color:${c.encre}">${e(t.invoiceTitle)}</h1>${paragraph(
      e(fill(t.invoiceIntro, { name: view.firstName })),
      'max-width:440px',
    )}<p style="margin:20px 0 0"><span style="display:inline-block;padding:9px 18px;border-radius:999px;background:${c.white};font:700 14px/1.2 ${body};color:${c.sapin}">&#10003; ${e(t.paid)} · ${e(view.total)}</span></p>`,
    content: `${card(table(facts), c.lilas, 28)}
<tr><td class="wide" style="padding:28px 32px 0">${heading(e(t.yourOrder))}${table(
      itemRows(view, { prices: true }) + totalRows(view),
      'margin-top:8px',
    )}</td></tr>
${card(
  `${paragraph(`<strong>${e(t.deliveredTo)}</strong>`, 'margin-bottom:4px')}${paragraph(
    view.delivery.map(e).join('<br>'),
    'font-size:15px',
  )}`,
  c.tintCoeur,
  26,
)}
<tr><td class="wide" align="center" style="padding:26px 32px 0">${paragraph(
      `<strong>${e(t.questions)}</strong> <a href="tel:${company.phone.replaceAll(' ', '')}" style="color:${c.deep};white-space:nowrap">${e(company.phone)}</a> (${e(t.hours)})`,
      'font-size:15px',
    )}</td></tr>`,
  });
}

export function thanksEmail(view, shopUrl) {
  const { t } = view;
  const steps = t.steps
    .map(
      ([title, text], index) =>
        `<tr><td width="52" valign="top" style="padding:9px 0"><div style="width:36px;height:36px;border-radius:999px;background:${index === 0 ? c.sapin : c.lilas};color:${index === 0 ? c.white : c.deep};font:600 16px/36px ${display};text-align:center">${index === 0 ? '&#10003;' : index + 1}</div></td><td style="padding:9px 0;font:400 15px/1.5 ${body};color:${c.muted}"><strong style="font-size:16px;color:${c.encre}">${e(title)}</strong><br>${e(fill(text, { method: view.shippingMethod }))}</td></tr>`,
    )
    .join('');

  return layout(view, {
    title: fill(t.thanksSubject, { name: view.firstName }),
    preview: t.thanksPreview,
    band: c.tintCoeur,
    hero: `<img src="cid:heart" width="76" alt="" style="display:block;margin:0 auto 18px;width:76px;height:auto;border:0"><h1 class="title" style="margin:0 0 12px;font:600 38px/1.1 ${display};color:${c.encre}">${e(fill(t.thanksTitle, { name: view.firstName }))}</h1>${paragraph(
      e(fill(t.thanksIntro, view)),
      'max-width:460px',
    )}`,
    content: `<tr><td class="wide" style="padding:28px 32px 0">${table(steps)}</td></tr>
<tr><td class="wide" style="padding:24px 32px 0">${heading(e(t.yourOrder))}${table(
      itemRows(view, { prices: false }),
      'margin-top:8px',
    )}</td></tr>
${card(
  `${heading(e(t.helpTitle), 22)}${paragraph(e(t.helpBody), 'margin:8px 0 18px')}${contactButtons(t)}${paragraph(
    e(t.hours),
    `font-size:14px;color:${c.muted}`,
  )}`,
  c.tintSoleil,
  28,
)}
<tr><td class="wide" align="center" style="padding:30px 32px 0">${paragraph(e(t.signOff))}${paragraph(
      `<strong>${e(t.team)}</strong>`,
      'margin-bottom:20px',
    )}${button(`${shopUrl}/${view.language}`, t.visit, { background: c.encre, color: c.white })}</td></tr>`,
  });
}
