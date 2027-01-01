import type { ContactMessage } from '@prisma/client';
import { escapeHtml as esc } from '../../lib/escape-html';

export interface EmailContent {
  subject: string;
  html: string;
}

/** Internal alert to staff for a new enquiry. */
export function enquiryAdminAlertEmail(message: ContactMessage): EmailContent {
  const html = `
    <body style="font-family: Verdana, sans-serif; font-size:12pt;">
      <br/>
      <h2 style="color:#44546a; font-size:12pt;">NEW ENQUIRY</h2>
      <hr/>
      <p>
        <strong>Type:</strong> ${esc(message.type)}<br/>
        <strong>Name:</strong> ${esc(message.name)}<br/>
        <strong>Email:</strong> ${esc(message.email)}<br/>
        <strong>Phone:</strong> ${esc(message.phone)}<br/>
        ${message.numberOfTraveller != null ? `<strong>Number of Traveller:</strong> ${esc(message.numberOfTraveller)}<br/>` : ''}
        <strong>Page:</strong> ${esc(message.url)}<br/>
        ${message.ipAddress ? `<strong>IP Address:</strong> ${esc(message.ipAddress)}<br/>` : ''}
        ${message.country ? `<strong>Country:</strong> ${esc(message.country)}<br/>` : ''}
        ${message.countryCode ? `<strong>Country Code:</strong> ${esc(message.countryCode)}<br/>` : ''}
      </p>
      <h2 style="color:#44546a; font-size:12pt;">Message</h2>
      <hr/>
      <p style="white-space:pre-line;">${esc(message.message)}</p>
      <p>Please respond to this enquiry.</p>
    </body>
  `;

  return { subject: `New Enquiry — ${message.name.replace(/[\r\n]+/g, ' ')}`, html };
}
