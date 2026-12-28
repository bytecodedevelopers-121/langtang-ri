import "server-only";
import { apiGetOr } from "@/lib/api/api-client";
import type { Paginated } from "@/types/api.types";
import { builtInPhotos, defaultDestinations } from "../data/destinations";
import type { Destination } from "../types/destination.types";

interface ApiDestination {
  slug: string;
  name: string;
  tagline: string | null;
  imageUrl: string | null;
}

/** The destinations switched on in the admin, in their chosen order. */
export async function getDestinations(): Promise<Destination[]> {
  const page = await apiGetOr<Paginated<ApiDestination> | null>("/destinations?perPage=100", { tags: ["destinations"] }, null);
  if (!page) return defaultDestinations;
  return page.items.map(({ slug, name, tagline, imageUrl }) => ({
    slug,
    name,
    tagline: tagline ?? "",
    image: imageUrl ?? builtInPhotos.get(slug) ?? null,
  }));
}
