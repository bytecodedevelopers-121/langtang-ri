import "server-only";
import { apiGet } from "@/lib/api/api-client";
import { sampleContent } from "@/lib/sample-content";
import type { Paginated } from "@/types/api.types";
import { samplePackages } from "../data/sample-packages";
import type { MapLocation, PackageWeather, Season, TravelPackage } from "../types/package.types";

interface ApiPackage {
  id: string;
  slug: string;
  name: string;
  imageUrl: string | null;
  price: number;
  durationDays: number;
  seasons: (keyof typeof seasonNames)[];
  isFeatured: boolean;
  mapLocation: MapLocation | null;
  /** Missing when the API is older than the website. */
  weather?: PackageWeather | null;
  metaTitle: string | null;
  metaDescription: string | null;
  imageAlt: string | null;
  destination: { slug: string; name: string };
  activity: { slug: string; name: string };
}

const seasonNames = { JAN_MAR: "Jan-Mar", APR_MAY: "Apr-May", JUN_AUG: "Jun-Aug", SEP_DEC: "Sep-Dec" } as const satisfies Record<string, Season>;

const getPage = (page: number) => apiGet<Paginated<ApiPackage>>(`/packages?perPage=100&page=${page}`, { tags: ["packages"] });

/** Every package switched on in the admin, in the chosen order. */
export async function getPackages(): Promise<TravelPackage[]> {
  try {
    const first = await getPage(1);
    const rest = await Promise.all(Array.from({ length: Math.max(0, first.meta.totalPages - 1) }, (_, index) => getPage(index + 2)));
    const items = [first, ...rest].flatMap((page) => page.items);
    if (items.length === 0) return sampleContent(samplePackages);
    return items.map(({ id, slug, name, imageUrl, price, durationDays, seasons, isFeatured, mapLocation, weather, destination, activity, metaTitle, metaDescription, imageAlt }) => ({
      id,
      slug,
      name,
      image: imageUrl,
      imageAlt: imageAlt ?? "",
      days: durationDays,
      price,
      destination,
      activity,
      seasons: seasons.map((season) => seasonNames[season]),
      isFeatured,
      mapLocation,
      weather: weather ?? null,
      metaTitle: metaTitle ?? "",
      metaDescription: metaDescription ?? "",
    }));
  } catch (error) {
    console.error(`[api] ${error instanceof Error ? error.message : String(error)}`);
    return sampleContent(samplePackages);
  }
}

/** For the home page and footer: the ones ticked "Feature" in the admin or, until any are, the first twelve. */
export async function getFeaturedPackages(): Promise<TravelPackage[]> {
  const packages = await getPackages();
  const featured = packages.filter((item) => item.isFeatured);
  return featured.length > 0 ? featured : packages.slice(0, 12);
}
