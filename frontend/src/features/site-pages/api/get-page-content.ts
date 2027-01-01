import "server-only";
import { cookies, draftMode } from "next/headers";
import { cache } from "react";
import { apiGet, ApiStatusError } from "@/lib/api/api-client";
import { env, isProduction } from "@/lib/env";
import type { ApiEnvelope } from "@/types/api.types";
import { aboutContent } from "../data/about-content";
import { homeContent } from "../data/home-content";
import { managingDirectorContent } from "../data/managing-director-content";
import { permitsContent } from "../data/permits-content";
import { vehiclesContent } from "../data/vehicles-content";
import { mergeContent } from "../lib/merge-content";
import { previewCookie } from "../lib/preview-cookie";
import type { PageContent } from "../types/page-content.types";

/** Pages whose sections staff edit in the admin, with the text they start out with. The names match the API's. */
const originals = { home: homeContent, about: aboutContent, "managing-director": managingDirectorContent } satisfies Record<string, PageContent>;

/** The same, for text that staff have to check first. Until they publish it, the live site has no such page. */
const unapproved = { "permits-and-costs": permitsContent, "exclusive-vehicles": vehiclesContent } satisfies Record<string, PageContent>;

export interface LoadedPage {
  content: PageContent;
  /** null for visitors. "expired" without a valid pass for this page, so the published page is shown instead. */
  preview: "draft" | "expired" | null;
}

/** Never cached: only the person holding the pass may see it. */
export async function fetchDraft(key: string, token: string): Promise<PageContent | null> {
  const response = await fetch(`${env.API_URL}/site-pages/${key}/preview`, {
    headers: { Accept: "application/json", "x-preview-token": token },
    cache: "no-store",
    signal: AbortSignal.timeout(8_000),
  });
  if (response.status === 401) return null;
  if (!response.ok) throw new ApiStatusError(`/site-pages/${key}/preview`, response.status);
  return ((await response.json()) as ApiEnvelope<PageContent>).data;
}

/** Null until the first publish. */
async function getPublished(key: string, original: PageContent): Promise<PageContent | null> {
  try {
    return mergeContent(await apiGet<PageContent>(`/site-pages/${key}`, { tags: [`site-page:${key}`] }), original);
  } catch (error) {
    if (error instanceof ApiStatusError && error.status === 404) return null;
    // On the live site an outage must not bring the original text back, so the last good page stays up instead.
    if (isProduction) throw error;
    console.error(`[api] ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}

async function load(key: string, original: PageContent): Promise<LoadedPage> {
  if (!(await draftMode()).isEnabled) return { content: (await getPublished(key, original)) ?? original, preview: null };

  const token = (await cookies()).get(previewCookie(key))?.value;
  const draft = token ? await fetchDraft(key, token) : null;
  return draft ? { content: mergeContent(draft, original), preview: "draft" } : { content: (await getPublished(key, original)) ?? original, preview: "expired" };
}

export const getSitePage = cache((key: keyof typeof originals) => load(key, originals[key]));

/** Null while the page isn't on the live site yet. */
export const getApprovedPage = cache(async (key: keyof typeof unapproved): Promise<LoadedPage | null> => {
  const original = unapproved[key];
  if (isProduction && !(await draftMode()).isEnabled && !(await getPublished(key, original))) return null;
  return load(key, original);
});
