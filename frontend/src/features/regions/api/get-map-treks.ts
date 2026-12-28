import "server-only";
import { getPackages } from "@/features/packages/api/get-packages";
import { samplePackages } from "@/features/packages/data/sample-packages";
import type { TravelPackage } from "@/features/packages/types/package.types";
import { sampleContent } from "@/lib/sample-content";
import { projectToMap } from "../lib/map-projection";
import type { MapTrek } from "../types/map-trek.types";

const toMapTreks = (packages: TravelPackage[]): MapTrek[] =>
  packages.flatMap(({ slug, name, days, price, mapLocation }) =>
    mapLocation ? [{ slug, name, days, price, region: mapLocation.region, ...projectToMap(mapLocation.latitude, mapLocation.longitude) }] : [],
  );

/** The packages placed on the map in the admin or, until there are any, sample ones. */
export async function getMapTreks(): Promise<MapTrek[]> {
  const treks = toMapTreks(await getPackages());
  return treks.length > 0 ? treks : toMapTreks(sampleContent(samplePackages));
}
