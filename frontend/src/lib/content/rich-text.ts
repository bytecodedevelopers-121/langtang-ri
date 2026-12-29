import "server-only";
import sanitizeHtml from "sanitize-html";
import { articleLink } from "./article-html";

const escapeHtml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Fields that had no editor before still hold plain text. Matches admin/src/lib/richText.ts. */
const isHtml = (text: string) => /<\/?(p|ul|ol|li|br|strong|em|u|a|h[1-6])\b[^>]*>/i.test(text);

const SAFE: sanitizeHtml.IOptions = {
  allowedTags: ["p", "br", "strong", "em", "u", "a", "ul", "ol", "li"],
  allowedAttributes: { a: ["href", "target", "rel"], ol: ["start"] },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowProtocolRelative: false,
  transformTags: { a: articleLink, h1: "p", h2: "p", h3: "p", h4: "p", h5: "p", h6: "p" },
};

const fromPlainText = (text: string) =>
  text.split(/\n\s*\n/).map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, "<br>")}</p>`).join("");

/** One point of a list, as HTML: bold words and links, but no paragraphs. A point without any is plain text. */
export function toRichItem(value: string): string {
  if (!isHtml(value)) return escapeHtml(value);
  return sanitizeHtml(value, { ...SAFE, allowedTags: ["strong", "em", "u", "a"] });
}

/** Makes a short text from the admin safe to show: paragraphs, lists, links and emphasis, nothing else. Empty when it says nothing. */
export function toRichHtml(value: string | null | undefined): string {
  const text = value?.trim();
  if (!text) return "";
  const html = sanitizeHtml(isHtml(text) ? text : fromPlainText(text), SAFE);
  return html.replace(/<[^>]*>|&nbsp;/g, "").trim() ? html : "";
}
