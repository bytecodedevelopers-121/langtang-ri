import type { Booking } from '@prisma/client';
import type { EmailContent } from '../contact-message/contact-message.mail';
import { mailConfig } from '../../config/mail';
import { escapeHtml } from '../../lib/escape-html';

const formatDate = (date: Date) => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const formatMoney = (amount: { toString(): string }) => `US$${Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

const table = (rows: [string, unknown][]) =>
  `<table cellpadding="6" style="border-collapse:collapse;">${rows
    .filter(([, value]) => value !== null && value !== '')
    .map(([label, value]) => `<tr><td style="color:#6b7280;vertical-align:top;">${label}</td><td>${escapeHtml(value).replace(/\n/g, '<br/>')}</td></tr>`)
    .join('')}</table>`;

const body = (content: string) => `<body style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#1f2937;">${content}</body>`;

const tripRows = (booking: Booking): [string, unknown][] => [
  ['Booking reference', booking.reference],
  ['Trip', booking.packageName],
  ['Kind of trip', booking.isGroupDate ? 'Group departure' : 'Private trip'],
  ['Start date', formatDate(booking.startDate)],
  ['Length', `${booking.durationDays} ${booking.durationDays === 1 ? 'day' : 'days'}`],
  ['Travellers', booking.travelers],
  ['Total price', formatMoney(booking.total)],
];

/**
 * To the traveller. The address comes from a public form, so anyone could type in somebody else's:
 * nothing free-form is repeated here, and a name with anything but letters is left out.
 */
export function bookingReceivedEmail(booking: Booking): EmailContent {
  const name = /^[\p{L}\p{M}' -]{1,60}$/u.test(booking.fullName) ? ` ${escapeHtml(booking.fullName)}` : '';
  return {
    subject: `We received your booking ${booking.reference}`,
    html: body(`
      <p>Hello${name},</p>
      <p>Thank you for booking with ${escapeHtml(mailConfig.fromName)}. We have received your booking and will contact you soon to confirm it and arrange payment. No payment has been taken.</p>
      ${booking.placesHeld > 0 ? `<p>We are holding ${booking.placesHeld} ${booking.placesHeld === 1 ? 'seat' : 'seats'} for you on this departure.</p>` : ''}
      ${table(tripRows(booking))}
      <p>Please mention your booking reference when you write to us. If you did not make this booking, you can ignore this email.</p>
      <p>${escapeHtml(mailConfig.fromName)}</p>`),
  };
}

/** To the staff. */
export function bookingAlertEmail(booking: Booking): EmailContent {
  return {
    subject: `New booking ${booking.reference}: ${booking.packageName.replace(/[\r\n]+/g, ' ')}`,
    html: body(`
      <p>A new booking has come in from the website. Open Bookings in the admin to confirm it.${booking.placesHeld > 0 ? ' Its places are already taken off the departure; cancelling the booking gives them back.' : ''}</p>
      ${table([
        ...tripRows(booking),
        ['Wants to pay', booking.paymentChoice === 'FULL' ? 'The full amount' : `A${booking.depositPercent ? ` ${booking.depositPercent}%` : ''} deposit of ${formatMoney(booking.payNow)}`],
        ['Name', booking.fullName],
        ['Email', booking.email],
        ['Phone', booking.phone],
        ['WhatsApp', booking.whatsapp],
        ['Country', booking.country],
        ['Notes', booking.notes],
      ])}`),
  };
}
