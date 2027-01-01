import "server-only";
import type { Metadata } from "next";
import { pageTexts, type FixedPath, type PageText } from "@/config/page-seo";
import { apiGetOr } from "@/lib/api/api-client";

interface ApiPageSeo {
  path: string;
  metaTitle: string | null;
  metaDescription: string | null;
}

/** A page's title and description from the admin's SEO screen. Any part left empty there comes from `fallback`. */
export async function pageMetadata(path: string, fallback: PageText): Promise<Metadata> {
  const saved = (await apiGetOr<ApiPageSeo[]>("/page-seo", { tags: ["page-seo"] }, [])).find((page) => page.path === path);
  return { title: saved?.metaTitle || fallback.title, description: saved?.metaDescription || fallback.description };
}

export const fixedPageMetadata = (path: FixedPath): Promise<Metadata> => pageMetadata(path, pageTexts[path]);
