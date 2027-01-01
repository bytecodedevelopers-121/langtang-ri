import "server-only";
import { getPackages } from "@/features/packages/api/get-packages";
import type { TravelPackage } from "@/features/packages/types/package.types";
import { mapRegions } from "../data/map-regions";

export interface Region {
  slug: string;
  name: string;
  /** Those placed in it on the map in the admin. */
  packages: TravelPackage[];
}

/** Every region of the map, also those without packages. */
export async function getRegions(): Promise<Region[]> {
  const packages = await getPackages();
  return mapRegions.map(({ slug, name }) => ({ slug, name, packages: packages.filter(({ mapLocation }) => mapLocation?.region === slug) }));
}

/** The ones with something to book, the largest choice first. */
export async function getRegionsWithPackages(): Promise<Region[]> {
  return (await getRegions()).filter(({ packages }) => packages.length > 0).sort((a, b) => b.packages.length - a.packages.length);
}
