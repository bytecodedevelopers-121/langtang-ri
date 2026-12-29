import "server-only";
import { cache } from "react";
import { apiGet, ApiStatusError } from "@/lib/api/api-client";
import { prepareArticle } from "@/lib/content/article-html";
import { isProduction } from "@/lib/env";
import { draftInsurance } from "../data/draft-insurance";
import { draftPrivacy } from "../data/draft-privacy";
import { draftTerms } from "../data/draft-terms";
import type { ContentPage } from "../types/content-page.types";

interface ApiPage {
  title: string;
  content: string | null;
  meta: { metaTitle: string | null; metaDescription: string | null } | null;
}

/**
 * The page with this address in the admin, or null when it isn't published or has no text. On the live site any
 * other failure throws, so that a short API outage leaves the last good copy in place instead of a "not found".
 */
async function getPage(slug: string): Promise<ContentPage | null> {
  try {
    const { title, content, meta } = await apiGet<ApiPage>(`/pages/${encodeURIComponent(slug)}`, { tags: ["cms-pages"] });
    const body = prepareArticle(content ?? "");
    // An emptied editor still saves an empty paragraph.
    if (!body.html.replace(/<[^>]*>|&nbsp;|\s/g, "")) return null;
    return { title, ...body, metaTitle: meta?.metaTitle ?? "", metaDescription: meta?.metaDescription ?? "" };
  } catch (error) {
    if (error instanceof ApiStatusError && error.status === 404) return null;
    if (isProduction) throw error;
    console.error(`[api] ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}

const drafts = {
  "terms-and-conditions": { title: "Terms of Service", content: draftTerms },
  "privacy-policy": { title: "Langtang Ri Trekking & Expedition Policies", content: draftPrivacy },
  "travel-insurance": { title: "Adventure Travel Insurance Guidelines – Langtang Ri Trekking", content: draftInsurance },
};

/** The address the page must have in the admin. Also listed in admin/src/constants/WEBSITE.ts. */
export type ContentPageSlug = keyof typeof drafts;

/** Published in the admin. Until then the unapproved draft shows, but never on the live site: visitors would be relying on it. */
export const getContentPage = cache(async (slug: ContentPageSlug): Promise<ContentPage | null> => {
  const page = await getPage(slug);
  if (page || isProduction) return page;
  const { title, content } = drafts[slug];
  return { title, ...prepareArticle(content), metaTitle: "", metaDescription: "" };
});
