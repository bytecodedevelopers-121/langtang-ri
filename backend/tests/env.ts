// Tests use their own database, never the development one.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://langtang:langtang@localhost:5441/langtang_ri_test';
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-access-secret';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';
process.env.TRUST_PROXY = '1';
for (const key of ['SMTP_HOST', 'ENQUIRY_ADMIN_EMAILS', 'REVALIDATION_SECRET', 'TURNSTILE_SECRET_KEY']) process.env[key] = '';
if (!new URL(process.env.DATABASE_URL).pathname.endsWith('_test')) throw new Error('Test database name must end in _test');
