import "server-only";
import { apiGetOr } from "@/lib/api/api-client";
import { buildSamplePackageDetails } from "../data/sample-package-details";
import { samplePackages } from "../data/sample-packages";
import { toPackageDetails, type ApiPackageDetails } from "../lib/to-package-details";
import type { PackageDetails } from "../types/package-details.types";
import type { TravelPackage } from "../types/package.types";
import { getPackages } from "./get-packages";

export async function getPackage(slug: string): Promise<TravelPackage | undefined> {
  return (await getPackages()).find((item) => item.slug === slug);
}

/** The itinerary, route, dates and so on. Null when they can't be loaded, so the page shows the basics alone. */
export async function getPackageDetails(item: TravelPackage): Promise<PackageDetails | null> {
  if (samplePackages.includes(item)) return buildSamplePackageDetails(new Date(), item.days, item.price);
  const details = await apiGetOr<ApiPackageDetails | null>(`/packages/slug/${encodeURIComponent(item.slug)}`, { tags: ["packages"] }, null);
  return details && toPackageDetails(details, item.days);
}

/** Other packages, the most alike first. */
export async function getRelatedPackages(item: TravelPackage, limit = 3): Promise<TravelPackage[]> {
  const likeness = (other: TravelPackage) =>
    Number(other.destination.slug === item.destination.slug) + Number(other.activity.slug === item.activity.slug);
  return (await getPackages())
    .filter(({ slug }) => slug !== item.slug)
    .sort((a, b) => likeness(b) - likeness(a))
    .slice(0, limit);
}
