import { z } from 'zod';

const MAX_LINK = 300;
export const optionalText = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters`);
export const text = (max: number) => optionalText(max).min(1, 'Please fill this in');

/** A page of this website, or a full address elsewhere. Never `//host` or `javascript:`. */
export const link = z.string().trim().max(MAX_LINK).regex(/^(\/(?![/\\])\S*|https:\/\/[^\s/]+\S*)$/, 'Choose a page, or paste a full address starting with https://');

export const optionalLink = z.union([z.literal(''), link], 'Paste a full address starting with https://, or choose “No link”');

/** A photo that comes with the website, or one from the Media Library. */
export const image = z.string().trim().max(500).regex(/^(\/images\/[\w./-]+|https?:\/\/[^\s/]+\/files\/public\/\S+)$/, 'Please choose a photo');

/** One per line, each as "name: text". Matches frontend/src/lib/content/labelled-lines.ts. */
export const labelledLines = (maxLines: number) =>
  text(3000)
    .refine((value) => value.split('\n').filter((line) => line.trim()).length <= maxLines, `Use at most ${maxLines} lines`)
    .refine((value) => value.split('\n').every((line) => !line.trim() || /^\s*[^:]+:\s+\S/.test(line)), 'Start each line with a name and a colon, like “TIMS Card: NPR 2,000”');

/** A whole number, which the website shows with its unit. */
export const wholeNumber = z.string().trim().regex(/^\d{1,6}$/, 'Only a number, such as 350');

export const heading = text(90);
export const intro = optionalText(400);

export const seo = z.object({ title: text(120), description: text(320) });
