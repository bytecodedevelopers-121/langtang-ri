import "server-only";
import { apiGetOr } from "@/lib/api/api-client";
import { sampleContent } from "@/lib/sample-content";
import type { Paginated } from "@/types/api.types";
import { sampleAlbums } from "../data/sample-albums";
import type { TrekAlbum } from "../types/album.types";

interface ApiAlbum {
  id: string;
  name: string;
  country: string | null;
  trekName: string;
  trekMonth: string | null;
  story: string;
  photos: { url: string; caption: string | null }[];
}

/** The newest albums that staff have published. Shows samples until the first one. */
export async function getAlbums(): Promise<TrekAlbum[]> {
  const items = (await apiGetOr<Paginated<ApiAlbum> | null>("/trek-albums?perPage=24", { tags: ["trek-albums"] }, null))?.items ?? [];
  if (items.length === 0) return sampleContent(sampleAlbums);
  return items.map(({ id, name, country, trekName, trekMonth, story, photos }) => ({
    id,
    trek: trekName,
    author: name,
    country,
    date: trekMonth,
    story,
    photos: photos.map(({ url, caption }) => ({ src: url, caption })),
  }));
}
