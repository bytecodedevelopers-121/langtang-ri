import { z } from "zod";

// Small shared helpers for fields backed by RichTextEditor (TipTap). The editor
// always emits an HTML string — even "empty" content comes back as "<p></p>" —
// so plain `.min(n)`/`!!value` checks on the raw string are unreliable for both
// required-field validation and for deciding whether an optional field was
// actually left blank.

/** Strips HTML tags and returns the trimmed visible text, for length checks. */
export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "").trim();
}

/** True if a RichTextEditor value has no visible content (e.g. "", "<p></p>"). */
export function isRichTextEmpty(html: string | null | undefined): boolean {
  return !html || stripHtml(html).length === 0;
}

export const escapeHtml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Fields that had no editor before still hold plain text. Matches frontend/src/lib/content/rich-text.ts. */
export const isHtml = (text: string) => /<\/?(p|ul|ol|li|br|strong|em|u|a|h[1-6])\b[^>]*>/i.test(text);

export const toHtml = (text: string): string =>
  !text.trim() || isHtml(text)
    ? text
    : text
        .trim()
        .split(/\n\s*\n/)
        .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, "<br>")}</p>`)
        .join("");

/** The limits match backend/src/common/dto/rich-text.ts. `max` counts what readers see. */
export const richTextField = (max: number) =>
  z
    .string()
    .trim()
    .refine((html) => stripHtml(html).length <= max && html.length <= max * 4, `Keep this under ${max.toLocaleString("en-US")} characters`);
