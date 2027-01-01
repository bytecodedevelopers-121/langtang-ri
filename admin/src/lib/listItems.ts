import { z } from "zod";
import { escapeHtml, isHtml } from "./richText";

/** The website shows these lists point by point, so they are saved as an array. In a form they are one HTML list, for the editor. */
export const fromItems = (items: string[]): string =>
  items.length === 0 ? "" : `<ul>${items.map((item) => `<li><p>${isHtml(item) ? item : escapeHtml(item)}</p></li>`).join("")}</ul>`;

/** Points without bold words or links stay plain text, as they were before there was an editor. Empty ones are left out. */
export function toItems(html: string): string[] {
  const points = [...new DOMParser().parseFromString(html, "text/html").querySelectorAll("li > p")];
  return points
    .filter((point) => point.textContent.trim())
    .map((point) => (isHtml(point.innerHTML) ? point.innerHTML.trim() : point.textContent.replace(/\u00a0/g, " ").trim()));
}

const LONGEST = 300;
const visible = (item: string) => (isHtml(item) ? new DOMParser().parseFromString(item, "text/html").body.textContent : item).length;

/** Matches `richList` in backend/src/modules/package/dto/package-details.dto.ts. */
export const itemsField = (max: number) =>
  z
    .string()
    .refine((html) => toItems(html).length <= max, `Use at most ${max} points`)
    .refine((html) => toItems(html).every((item) => visible(item) <= LONGEST && item.length <= LONGEST * 4), `Each point can have at most ${LONGEST} characters`);
