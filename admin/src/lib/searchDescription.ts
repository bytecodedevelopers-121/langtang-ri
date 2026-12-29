import { toHtml } from "@/lib/richText";

/** Google shows about this much. */
const SHOWN = 160;

/** The start of a longer text, up to a whole word. Matches frontend/src/lib/seo/search-description.ts. */
export function searchDescription(html: string | null | undefined): string {
  const body = new DOMParser().parseFromString(toHtml(html ?? "").replace(/<\/(p|li|h[1-6])>|<br\s*\/?>/gi, " $&"), "text/html").body;
  const text = (body.textContent ?? "").replace(/\s+/g, " ").trim();
  return text.length <= SHOWN ? text : `${text.slice(0, SHOWN).replace(/\s+\S*$/, "")}…`;
}
