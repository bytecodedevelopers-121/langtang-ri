import "server-only";
import sanitizeHtml, { type IOptions, type Transformer } from "sanitize-html";

export interface ArticleHeading {
  id: string;
  text: string;
}

export interface ArticleBody {
  /** Cleaned HTML. Every main heading has the `id` listed in `headings`. */
  html: string;
  headings: ArticleHeading[];
}

const color = [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s.,%/]+\)$/i, /^[a-z]+$/i];
const length = [/^\d{1,3}(\.\d+)?(px|em|rem|%|pt)$/];

/** The editor opens every link in a new tab. Links to this site's own pages stay in the same one. */
export const articleLink: Transformer = (tagName, { href, target, rel }) => ({
  tagName,
  attribs: href?.startsWith("/") || href?.startsWith("#") ? { href } : { ...(href && { href }), ...(target && { target }), rel: rel ?? "noopener noreferrer" },
});

/** What the admin's editor can produce (admin/src/lib/sanitizeHtml.ts). Anything else, such as scripts, is removed. */
const allowed: IOptions = {
  allowedTags: [
    "p", "br", "strong", "em", "u", "s", "sub", "sup", "code", "pre", "span", "mark", "a", "img", "ul", "ol", "li", "label", "input", "div",
    "blockquote", "hr", "h2", "h3", "h4", "h5", "h6", "table", "colgroup", "col", "thead", "tbody", "tr", "th", "td",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel"],
    img: ["src", "alt", "title", "width", "height", "loading"],
    ol: ["start"],
    ul: ["data-type"],
    input: ["type", "checked", "disabled"],
    th: ["colspan", "rowspan"],
    td: ["colspan", "rowspan"],
    "*": ["style"],
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["http", "https"] },
  allowProtocolRelative: false,
  allowedStyles: {
    "*": {
      color,
      "background-color": color,
      "text-align": [/^(left|right|center|justify)$/],
      "font-size": length,
      "margin-left": length,
    },
  },
  transformTags: {
    // The page's title is its only h1.
    h1: "h2",
    img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, alt: attribs.alt ?? "", loading: "lazy" } }),
    // Task lists: a visitor can't tick them.
    input: (tagName, attribs) => ({ tagName, attribs: { type: "checkbox", disabled: "", ...("checked" in attribs && { checked: "" }) } }),
    a: articleLink,
  },
};

const entities: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&nbsp;": " " };
const toText = (html: string) =>
  html.replace(/<[^>]*>/g, "").replace(/&(amp|lt|gt|quot|nbsp);/g, (entity) => entities[entity] ?? entity).replace(/\s+/g, " ").trim();

const toId = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");

/** The same, for a text inside a page that has its own headings: the largest here is an h3, and none has an id. */
export const toArticleHtml = (raw: string): string => sanitizeHtml(raw, { ...allowed, transformTags: { ...allowed.transformTags, h1: "h3", h2: "h3" } });

/** Makes HTML from the admin's editor safe to show, and gives its main headings ids for the contents box to link to. */
export function prepareArticle(raw: string): ArticleBody {
  const headings: ArticleHeading[] = [];
  // Already used by the page itself.
  const taken = new Set(["main", ""]);

  // Safe to match as text: the cleaned HTML is always well formed.
  const html = sanitizeHtml(raw, allowed).replace(/<h2((?: [^>]*)?)>([\s\S]*?)<\/h2>/g, (heading, attributes: string, inner: string) => {
    const text = toText(inner);
    if (!text) return "";
    const base = toId(text) || "section";
    let id = base;
    for (let copy = 2; taken.has(id); copy += 1) id = `${base}-${copy}`;
    taken.add(id);
    headings.push({ id, text });
    return heading.replace(`<h2${attributes}>`, () => `<h2 id="${id}"${attributes}>`);
  });
  return { html, headings };
}
