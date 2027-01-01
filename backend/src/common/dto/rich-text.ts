import { z } from 'zod';

/** Room for tags and link addresses on top of the text itself. */
const MARKUP = 4;

const visibleLength = (html: string) => html.replace(/<[^>]*>/g, '').length;

/**
 * Text from the admin's editor (HTML), or plain text from before a field had one. `max` counts what readers see.
 * The website cleans it before showing it (frontend/src/lib/content/rich-text.ts).
 */
export const richText = (max: number) =>
  z
    .string()
    .trim()
    .max(max * MARKUP, 'This text is too long')
    .refine((html) => visibleLength(html) <= max, `Keep this under ${max} characters`);

export const requiredRichText = (max: number) => richText(max).refine((html) => html.replace(/<[^>]*>|&nbsp;/g, '').trim() !== '', 'Please fill this in');
