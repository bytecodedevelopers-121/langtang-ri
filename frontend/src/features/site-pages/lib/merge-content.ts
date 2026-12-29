import type { FieldValue, PageContent, PageSection } from "../types/page-content.types";

const mediaOrigin = process.env.NEXT_PUBLIC_API_URL ? new URL(process.env.NEXT_PUBLIC_API_URL).origin : null;

/** next/image throws on any other address, which would take the whole page down. */
const isUsableImage = (src: string) => /^\/images\/[\w./-]+$/.test(src) || (mediaOrigin !== null && src.startsWith(`${mediaOrigin}/files/public/`));

/** The fields that hold a photo: image, image2 and so on. */
const isImage = (name: string) => /^image\d*$/.test(name);

const isUsableLink = (href: string) => /^(\/(?![/\\])\S*|https:\/\/[^\s/]+\S*)$/.test(href);

function pick(name: string, saved: FieldValue | undefined, original: FieldValue): FieldValue {
  if (Array.isArray(original)) {
    if (!Array.isArray(saved)) return original;
    // A draft's item may still lack some of its fields.
    const blank = Object.fromEntries(Object.keys(original[0] ?? {}).map((key) => [key, ""]));
    const usable = ([key, text]: [string, string]) => [key, (isImage(key) && !isUsableImage(text)) || (/link$/i.test(key) && !isUsableLink(text)) ? "" : text];
    return saved.map((item) => ({ ...blank, ...Object.fromEntries(Object.entries(item).map(usable)) }));
  }
  if (typeof saved !== "string") return original;
  if (isImage(name) && !isUsableImage(saved)) return original;
  if (/link$/i.test(name) && !isUsableLink(saved)) return original;
  return saved;
}

/**
 * Fits saved content to the sections this version of the website has. The API and the website are deployed
 * separately, so either may know a section or a field that the other doesn't yet.
 */
export function mergeContent(saved: PageContent, original: PageContent): PageContent {
  const known = new Map(original.sections.map((section) => [section.type, section]));
  const sections = saved.sections.flatMap(({ type, visible, data }): PageSection[] => {
    const base = known.get(type);
    if (!base) return [];
    known.delete(type);
    return [{ type, visible, data: Object.fromEntries(Object.entries(base.data).map(([name, value]) => [name, pick(name, data[name], value)])) }];
  });
  return {
    seo: { title: saved.seo.title || original.seo.title, description: saved.seo.description || original.seo.description },
    // Anything the API doesn't know yet goes above the closing section.
    sections: [...sections.slice(0, -1), ...known.values(), ...sections.slice(-1)],
  };
}
