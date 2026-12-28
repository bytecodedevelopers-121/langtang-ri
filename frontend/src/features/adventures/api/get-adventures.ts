import "server-only";
import { apiGetOr } from "@/lib/api/api-client";
import type { Paginated } from "@/types/api.types";
import { builtInPhotos, defaultAdventures } from "../data/adventures";
import type { Adventure } from "../types/adventure.types";

interface ApiActivity {
  slug: string;
  name: string;
  imageUrl: string | null;
}

/** The activities switched on in the admin, in their chosen order. */
export async function getAdventures(): Promise<Adventure[]> {
  const page = await apiGetOr<Paginated<ApiActivity> | null>("/activities?perPage=100", { tags: ["activities"] }, null);
  if (!page) return defaultAdventures;
  return page.items.map(({ slug, name, imageUrl }) => ({ slug, name, image: imageUrl ?? builtInPhotos.get(slug) ?? null }));
}
