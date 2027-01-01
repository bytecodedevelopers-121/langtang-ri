const entities: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&nbsp;": " " };

/** Google shows about this much. */
const SHOWN = 160;

/** The start of a page's HTML text, up to a whole word. Empty when it has none. Matches admin/src/lib/searchDescription.ts. */
export function searchDescription(html: string): string {
  const text = html
    .replace(/<\/(p|li|h[1-6])>|<br\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (entity) => entities[entity] ?? entity)
    .replace(/\s+/g, " ")
    .trim();
  return text.length <= SHOWN ? text : `${text.slice(0, SHOWN).replace(/\s+\S*$/, "")}…`;
}
