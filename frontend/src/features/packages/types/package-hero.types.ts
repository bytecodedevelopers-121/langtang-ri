import type { RouteMap } from "./package-details.types";
import type { TravelPackage } from "./package.types";

/** What the top of a package page shows. */
export interface PackageHeroData {
  item: Pick<TravelPackage, "name" | "image" | "imageAlt">;
  /** Without one, the photo is shown. */
  route: RouteMap | null;
}
