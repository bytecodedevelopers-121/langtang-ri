import PDFDocument from 'pdfkit';

export interface InvoicePdf {
  number: string;
  issuedAt: Date;
  note: string | null;
  company: { name: string; email: string };
  reference: string;
  customer: { name: string; email: string; phone: string };
  trip: { name: string; startDate: Date; durationDays: number; travelers: number; isGroupDate: boolean };
  charges: { label: string; amount: number }[];
  payments: { paidAt: Date; method: string; reference: string | null; amount: number }[];
  total: number;
  paid: number;
}

const INK = '#1f2937';
const MUTED = '#6b7280';
const LINE = '#e5e7eb';
const GREEN = '#15803d';
const RED = '#b91c1c';

// The PDF standard fonts can't write names such as "Dvořák" or "Нина". These can.
const FONT = require.resolve('dejavu-fonts-ttf/ttf/DejaVuSans.ttf');
const BOLD = require.resolve('dejavu-fonts-ttf/ttf/DejaVuSans-Bold.ttf');

const formatMoney = (amount: number) => `${amount < 0 ? '- ' : ''}US$${Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const formatDate = (date: Date) => date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });

/** An A4 invoice. */
export function renderInvoicePdf(invoice: InvoicePdf): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 48, font: FONT, info: { Title: `Invoice ${invoice.number}`, Author: invoice.company.name } });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const left = 48;
    const width = doc.page.width - left * 2;
    const right = left + width;
    const amountWidth = 110;

    const write = (text: string, x: number, y: number, { bold = false, size = 9, color = INK, ...options }: { bold?: boolean; size?: number; color?: string } & PDFKit.Mixins.TextOptions = {}) =>
      doc.font(bold ? BOLD : FONT).fontSize(size).fillColor(color).text(text, x, y, { width: right - x, ...options });
    const rule = () => doc.moveTo(left, doc.y).lineTo(right, doc.y).strokeColor(LINE).lineWidth(1).stroke();
    const keepTogether = (height: number) => {
      if (doc.y + height > doc.page.height - 90) doc.addPage();
    };
    /** Text on the left, an amount on the right. */
    const row = (label: string, amount: number, style: { bold?: boolean; size?: number; color?: string; x?: number } = {}) => {
      const x = style.x ?? left;
      const labelWidth = right - x - amountWidth - 10;
      doc.font(style.bold ? BOLD : FONT).fontSize(style.size ?? 9);
      const height = doc.heightOfString(label, { width: labelWidth });
      keepTogether(height + 8);
      const y = doc.y;
      write(formatMoney(amount), right - amountWidth, y, { ...style, width: amountWidth, align: 'right' });
      write(label, x, y, { ...style, width: labelWidth });
      doc.y = y + height + 8;
    };
    const heading = (text: string) => {
      keepTogether(50);
      write(text.toUpperCase(), left, doc.y, { size: 8, bold: true, color: MUTED });
      doc.y += 6;
    };

    write(invoice.company.name, left, 48, { bold: true, size: 17, width: 300 });
    write(invoice.company.email, left, 72, { color: MUTED, width: 300 });
    write('INVOICE', left, 48, { bold: true, size: 20, align: 'right' });
    write(invoice.number, left, 76, { color: MUTED, align: 'right' });
    doc.y = 100;
    rule();

    const balance = Math.max(0, invoice.total - invoice.paid);
    const [status, statusColor] = balance === 0 ? ['PAID IN FULL', GREEN] : invoice.paid > 0 ? ['PARTLY PAID', '#b45309'] : ['UNPAID', RED];
    write(`Issued ${formatDate(invoice.issuedAt)}`, left, 114);
    write(`Booking ${invoice.reference}`, left + 170, 114, { width: 200 });
    write(status, left, 114, { bold: true, color: statusColor, align: 'right' });

    doc.y = 144;
    heading('Bill to');
    write(invoice.customer.name, left, doc.y, { bold: true, size: 11 });
    write([invoice.customer.email, invoice.customer.phone].join('\n'), left, doc.y + 2, { color: MUTED });

    doc.y += 16;
    heading('Trip');
    write(invoice.trip.name, left, doc.y, { bold: true, size: 11 });
    const { startDate, durationDays, travelers, isGroupDate } = invoice.trip;
    write(`${isGroupDate ? 'Group departure' : 'Private trip'}  ·  Starts ${formatDate(startDate)}  ·  ${durationDays} ${durationDays === 1 ? 'day' : 'days'}  ·  ${travelers} ${travelers === 1 ? 'traveller' : 'travellers'}`, left, doc.y + 2, { color: MUTED });

    doc.y += 20;
    heading('Charges');
    invoice.charges.forEach(({ label, amount }) => row(label, amount));
    rule();
    doc.y += 14;

    heading('Payments received');
    if (invoice.payments.length === 0) write('None yet.', left, doc.y, { color: MUTED });
    invoice.payments.forEach(({ paidAt, method, reference, amount }) => row([formatDate(paidAt), method, reference].filter(Boolean).join('  ·  '), amount));

    keepTogether(90);
    doc.y += 8;
    rule();
    doc.y += 12;
    const x = right - 260;
    row('Total', invoice.total, { x });
    row('Paid', invoice.paid, { x });
    row('Balance due', balance, { x, bold: true, size: 11, color: balance === 0 ? GREEN : RED });

    if (invoice.note) {
      doc.y += 10;
      heading('Note');
      write(invoice.note, left, doc.y);
    }

    // It sits in the bottom margin, where pdfkit would otherwise start a new page.
    doc.page.margins.bottom = 0;
    write([invoice.company.name, invoice.company.email, 'Thank you for travelling with us.'].filter(Boolean).join('  ·  '), left, doc.page.height - 52, { size: 8, color: MUTED, align: 'center', lineBreak: false });
    doc.end();
  });
}
