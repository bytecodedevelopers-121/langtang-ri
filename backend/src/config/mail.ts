// Optional: without SMTP credentials, sendMail() logs and skips.
export const mailConfig = {
  host: process.env.SMTP_HOST ?? '',
  port: Number(process.env.SMTP_PORT) || 587,
  user: process.env.SMTP_USER ?? '',
  password: process.env.SMTP_PASSWORD ?? '',
  fromEmail: process.env.SMTP_FROM_EMAIL ?? '',
  fromName: process.env.SMTP_FROM_NAME || 'Langtang Ri',
  /** Comma-separated inboxes for new enquiries. Empty means no alert is sent. */
  enquiryAdminEmails: process.env.ENQUIRY_ADMIN_EMAILS ?? '',
};

export const isMailConfigured = Boolean(
  mailConfig.host && mailConfig.user && mailConfig.password && mailConfig.fromEmail,
);
