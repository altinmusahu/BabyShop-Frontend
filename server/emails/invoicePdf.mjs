import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import PDFDocument from 'pdfkit';
import { colors, company } from './company.mjs';
import { fill } from './texts.mjs';

const require = createRequire(import.meta.url);
const logo = fileURLToPath(new URL('../../public/brand/logo.png', import.meta.url));

/** Each style as [latin, latin-ext]: names like "Jovanović" need letters from the second file. */
const fontFiles = {
  display: ['fredoka/files/fredoka-latin-600-normal', 'fredoka/files/fredoka-latin-ext-600-normal'],
  text: ['nunito/files/nunito-latin-400-normal', 'nunito/files/nunito-latin-ext-400-normal'],
  bold: ['nunito/files/nunito-latin-700-normal', 'nunito/files/nunito-latin-ext-700-normal'],
};

const PAGE = { width: 595.28, height: 841.89, margin: 48 };
const RIGHT = PAGE.width - PAGE.margin;
const WIDTH = RIGHT - PAGE.margin;
const FOOTER_TOP = PAGE.height - 78;

/** Draws text that may mix both font files; pdfkit alone prints a box for a missing letter. */
function createPen(doc) {
  const fonts = {};
  for (const [style, files] of Object.entries(fontFiles)) {
    fonts[style] = files.map((file, index) => {
      const name = `${style}-${index}`;
      doc.registerFont(name, require.resolve(`@fontsource/${file}.woff`));
      // The font itself, kept now: `_font` changes with every `doc.font()`.
      const { font } = doc.font(name)._font;
      return { name, has: (char) => font.hasGlyphForCodePoint(char.codePointAt(0)) };
    });
  }

  const runs = (text, style) => {
    const parts = [];
    for (const char of text.replaceAll('\u00a0', ' ')) {
      const font = fonts[style].find(({ has }) => has(char));
      const [name, shown] = font ? [font.name, char] : [fonts[style][0].name, '?'];
      const last = parts.at(-1);
      if (last?.name === name) last.text += shown;
      else parts.push({ name, text: shown });
    }
    return parts;
  };

  const width = (text, { style = 'text', size = 10 } = {}) =>
    runs(text, style).reduce(
      (sum, run) => sum + doc.font(run.name).fontSize(size).widthOfString(run.text),
      0,
    );

  /** `x` is the left edge, or the right one with `align: 'right'`. */
  const draw = (text, x, y, options = {}) => {
    const { style = 'text', size = 10, color = colors.encre, align = 'left' } = options;
    let left = align === 'right' ? x - width(text, options) : x;
    for (const run of runs(text, style)) {
      doc.font(run.name).fontSize(size).fillColor(color);
      doc.text(run.text, left, y, { lineBreak: false });
      left += doc.widthOfString(run.text);
    }
  };

  const wrap = (text, max, options) => {
    const lines = [''];
    for (const word of text.split(/\s+/)) {
      const longer = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
      if (!lines.at(-1) || width(longer, options) <= max) lines[lines.length - 1] = longer;
      else lines.push(word);
    }
    return lines;
  };

  return { width, draw, wrap };
}

const columns = { quantity: 322, unitPrice: 408, vat: 458, total: RIGHT - 12 };

function drawHeader(doc, pen, view) {
  const { t } = view;
  doc.rect(0, 0, PAGE.width, 8).fill(colors.deep);
  doc.image(logo, PAGE.margin, 40, { width: 138 });
  pen.draw(t.invoice, RIGHT, 36, { style: 'display', size: 28, align: 'right' });
  pen.draw(view.number, RIGHT, 70, { style: 'bold', size: 11, color: colors.deep, align: 'right' });

  const sender = [
    company.legalName,
    company.street,
    company.town,
    t.country.CH,
    `${t.uid} ${company.uid}`,
  ];
  sender.forEach((line, index) => {
    pen.draw(line, PAGE.margin, 88 + index * 13, {
      style: index === 0 ? 'bold' : 'text',
      size: 9,
      color: index === 0 ? colors.encre : colors.muted,
    });
  });

  const facts = [
    [t.invoiceDate, view.date],
    [t.paidOn, view.date],
    ...(view.paidWith ? [[t.paidWith, view.paidWith]] : []),
  ];
  facts.forEach(([label, value], index) => {
    const y = 95 + index * 15;
    pen.draw(label, RIGHT - 110, y, { size: 9, color: colors.muted, align: 'right' });
    pen.draw(value, RIGHT, y, { style: 'bold', size: 9, align: 'right' });
  });
}

function drawAddresses(doc, pen, view) {
  const { t } = view;
  const top = 178;
  const gap = 16;
  const box = (WIDTH - gap) / 2;
  const height = 38 + Math.max(view.billing.length, view.delivery.length) * 14;
  [
    [t.billedTo, view.billing, colors.lilas],
    [t.deliveredTo, view.delivery, colors.tintCoeur],
  ].forEach(([title, lines, background], column) => {
    const left = PAGE.margin + column * (box + gap);
    doc.roundedRect(left, top, box, height, 14).fill(background);
    pen.draw(title, left + 16, top + 13, { style: 'bold', size: 8.5, color: colors.deep });
    lines.forEach((line, index) => {
      pen.draw(pen.wrap(line, box - 32, { size: 10 })[0], left + 16, top + 28 + index * 14, {
        style: index === 0 ? 'bold' : 'text',
      });
    });
  });
  return top + height + 26;
}

function drawTableHead(doc, pen, view, top) {
  const { t } = view;
  const head = { style: 'bold', size: 8.5, color: colors.white };
  doc.roundedRect(PAGE.margin, top, WIDTH, 26, 13).fill(colors.encre);
  pen.draw(t.description, PAGE.margin + 14, top + 7.5, head);
  for (const key of ['quantity', 'unitPrice', 'vat']) {
    pen.draw(t[key], columns[key], top + 7.5, { ...head, align: 'right' });
  }
  pen.draw(t.amount, columns.total, top + 7.5, { ...head, align: 'right' });
  return top + 34;
}

function drawItems(doc, pen, view, start) {
  let y = drawTableHead(doc, pen, view, start);
  for (const item of view.items) {
    const name = pen.wrap(item.name, 215, { style: 'bold' });
    const height = name.length * 13 + (item.variant ? 13 : 0) + 14;
    if (y + height > FOOTER_TOP - 10) {
      doc.addPage();
      y = drawTableHead(doc, pen, view, PAGE.margin);
    }
    name.forEach((line, index) => {
      pen.draw(line, PAGE.margin + 14, y + index * 13, { style: 'bold' });
    });
    if (item.variant) {
      const [variant] = pen.wrap(item.variant, 215, { size: 9 });
      pen.draw(variant, PAGE.margin + 14, y + name.length * 13, { size: 9, color: colors.muted });
    }
    pen.draw(item.quantity, columns.quantity, y, { align: 'right' });
    pen.draw(item.unitPrice, columns.unitPrice, y, { align: 'right' });
    pen.draw(item.vat, columns.vat, y, { size: 9, color: colors.muted, align: 'right' });
    pen.draw(item.total, columns.total, y, { style: 'bold', align: 'right' });
    y += height;
    doc
      .moveTo(PAGE.margin, y - 7)
      .lineTo(RIGHT, y - 7)
      .lineWidth(1)
      .strokeColor(colors.line)
      .stroke();
  }
  return y + 8;
}

function drawTotals(doc, pen, view, start) {
  const { t } = view;
  const height = view.totals.length * 18 + 46 + view.vat.length * 14 + 10;
  let y = start;
  if (y + Math.max(height, 96) > FOOTER_TOP - 10) {
    doc.addPage();
    y = PAGE.margin;
  }
  const top = y;
  const left = 318;
  for (const [label, value] of view.totals) {
    pen.draw(label, left + 14, y, { color: colors.muted });
    pen.draw(value, columns.total, y, { style: 'bold', align: 'right' });
    y += 18;
  }
  doc.roundedRect(left, y + 2, RIGHT - left, 36, 14).fill(colors.tintSoleil);
  pen.draw(t.total, left + 14, y + 12.5, { style: 'display', size: 12 });
  pen.draw(view.total, columns.total, y + 10.5, { style: 'display', size: 15, align: 'right' });
  y += 46;
  for (const [label, value] of view.vat) {
    pen.draw(label, left + 14, y, { size: 9, color: colors.muted });
    pen.draw(value, columns.total, y, { size: 9, color: colors.muted, align: 'right' });
    y += 14;
  }

  // "PAID" and what it means, to the left of the totals.
  const label = view.test ? t.test : t.paid;
  const badge = pen.width(label, { style: 'bold', size: 10 }) + 28;
  doc
    .roundedRect(PAGE.margin, top, badge, 24, 12)
    .fill(view.test ? colors.soleil : colors.tintMenthe);
  pen.draw(label, PAGE.margin + 14, top + 5.5, {
    style: 'bold',
    color: view.test ? colors.encre : colors.sapin,
  });
  const notes = view.test ? [t.returnsNote] : [t.paidNote, t.returnsNote];
  const lines = notes.flatMap((note) => pen.wrap(note, 250, { size: 9 }));
  lines.forEach((line, index) => {
    pen.draw(line, PAGE.margin, top + 34 + index * 13, { size: 9, color: colors.muted });
  });
}

function drawFooters(doc, pen, view) {
  const { t } = view;
  const { start, count } = doc.bufferedPageRange();
  for (let index = start; index < start + count; index += 1) {
    doc.switchToPage(index);
    doc
      .moveTo(PAGE.margin, FOOTER_TOP)
      .lineTo(RIGHT, FOOTER_TOP)
      .lineWidth(1)
      .strokeColor(colors.line)
      .stroke();
    const small = { size: 8.5, color: colors.muted };
    pen.draw(t.questions, PAGE.margin, FOOTER_TOP + 12, { style: 'bold', size: 9 });
    const contact = `${company.phone} (${t.hours})  ·  ${company.email}  ·  ${company.website}`;
    pen.draw(contact, PAGE.margin, FOOTER_TOP + 26, small);
    const legal = `${company.legalName}, ${company.street}, ${company.town}  ·  ${t.uid} ${company.uid}`;
    pen.draw(legal, PAGE.margin, FOOTER_TOP + 39, small);
    const page = fill(t.page, { page: String(index + 1), pages: String(count) });
    pen.draw(page, RIGHT, FOOTER_TOP + 39, { ...small, align: 'right' });
  }
}

/** The invoice as an A4 PDF. The same order always gives the same bytes. */
export function invoicePdf(view) {
  const doc = new PDFDocument({
    size: 'A4',
    margin: 0,
    bufferPages: true,
    lang: `${view.language}-CH`,
    info: {
      Title: `${view.t.invoice} ${view.number}`,
      Author: company.legalName,
      CreationDate: view.issuedAt,
    },
  });
  const chunks = [];
  const done = new Promise((resolve, reject) => {
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });
  const pen = createPen(doc);
  drawHeader(doc, pen, view);
  drawTotals(doc, pen, view, drawItems(doc, pen, view, drawAddresses(doc, pen, view)));
  drawFooters(doc, pen, view);
  doc.end();
  return done;
}
