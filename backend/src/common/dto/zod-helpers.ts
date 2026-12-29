import { z } from 'zod';

// z.coerce.boolean() is a footgun for query-string booleans: it just runs
// JS `Boolean(value)`, so the *string* "false" (any non-empty string) comes
// out `true`. Fine as long as callers only ever omit the param or send
// "true" — breaks the moment something explicitly sends `?flag=false`.
// This parses "true"/"false" (and real booleans, for direct object calls)
// correctly instead.
export const booleanQueryParam = z
  .preprocess((val) => {
    if (typeof val === 'boolean') return val;
    if (val === 'true') return true;
    if (val === 'false') return false;
    return val;
  }, z.boolean())
  .optional();

/** Empty text is saved as nothing, so that the website falls back to its own. */
export const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .transform((text) => text || null);

/** With its country code: "+977 984 1234567". The website's own check is in frontend/src/components/forms/field-problem.ts. */
export const phoneNumber = z
  .string()
  .trim()
  .max(40)
  .regex(/^\+?[0-9 ()-]+$/, 'Use digits, spaces, brackets and dashes only')
  .refine((phone) => /^(\D*\d){6,18}\D*$/.test(phone), 'Enter a full phone number');
