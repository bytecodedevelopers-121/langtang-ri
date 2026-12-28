import type { BlogPost } from "../types/blog.types";

export const PAGE_SIZE = 9;

export interface BlogFilters {
  /** From `categoryKey`. Empty means every category. */
  category: string;
  search: string;
  sort: "newest" | "oldest";
}

/** A category's name as it appears in the page address: "Permits & Costs" is "permits-costs". */
export const categoryKey = (name: string): string => name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");

/** Each category in use and how many posts it has, the fullest first. */
export function countCategories(posts: BlogPost[]): { key: string; name: string; count: number }[] {
  const found = new Map<string, { key: string; name: string; count: number }>();
  for (const name of posts.flatMap(({ categories }) => categories)) {
    const key = categoryKey(name);
    const entry = found.get(key) ?? { key, name, count: 0 };
    found.set(key, { ...entry, count: entry.count + 1 });
  }
  return [...found.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "en"));
}

/** `posts` must be newest first. A search needs every word to be in the title, summary or categories. */
export function browsePosts(posts: BlogPost[], { category, search, sort }: BlogFilters): BlogPost[] {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const found = posts.filter((post) => {
    if (category && !post.categories.some((name) => categoryKey(name) === category)) return false;
    const text = [post.title, post.abstract, ...post.categories].join(" ").toLowerCase();
    return words.every((word) => text.includes(word));
  });
  return sort === "oldest" ? found.reverse() : found;
}

/** The page numbers to show, with null where some are skipped: 1 2 3 … 10. */
export function pageNumbers(current: number, total: number): (number | null)[] {
  const shown = Array.from({ length: total }, (_, index) => index + 1).filter(
    (page) => page === 1 || page === total || Math.abs(page - current) <= 1 || (current <= 2 && page <= 3) || (current >= total - 1 && page >= total - 2),
  );
  return shown.flatMap((page, index) => {
    const gap = page - (shown[index - 1] ?? 0);
    // One missing page is shown rather than replaced by dots.
    return gap === 1 ? [page] : gap === 2 ? [page - 1, page] : [null, page];
  });
}
