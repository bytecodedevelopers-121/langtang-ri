import "server-only";
import { apiGetOr } from "@/lib/api/api-client";
import { toRichHtml, toRichItem } from "@/lib/content/rich-text";
import { buildSamplePackageDetails } from "../data/sample-package-details";
import { samplePackages } from "../data/sample-packages";
import { toPackageDetails, type ApiPackageDetails } from "../lib/to-package-details";
import type { PackageDetails } from "../types/package-details.types";
import type { TravelPackage } from "../types/package.types";
import { getPackages } from "./get-packages";

export async function getPackage(slug: string): Promise<TravelPackage | undefined> {
  return (await getPackages()).find((item) => item.slug === slug);
}

/** Here rather than where they are shown, because some of those parts run in the browser. */
const withCleanText = (details: PackageDetails): PackageDetails => ({
  ...details,
  overview: toRichHtml(details.overview),
  highlights: details.highlights.map(toRichItem),
  included: details.included.map(toRichItem),
  excluded: details.excluded.map(toRichItem),
  tripMaps: details.tripMaps.map((map) => ({ ...map, description: toRichHtml(map.description) })),
  itineraryIntro: toRichHtml(details.itineraryIntro),
  departuresIntro: toRichHtml(details.departuresIntro),
  itinerary: details.itinerary.map((day) => ({ ...day, description: toRichHtml(day.description) })),
  information: details.information.map((topic) => ({ ...topic, text: toRichHtml(topic.text), points: topic.points.map(toRichItem) })),
  route: details.route && {
    ...details.route,
    stops: details.route.stops.map((stop) => ({ ...stop, stay: { ...stop.stay, description: toRichHtml(stop.stay.description), highlights: stop.stay.highlights.map(toRichItem) } })),
  },
});

/** The itinerary, route, dates and so on. Null when they can't be loaded, so the page shows the basics alone. */
export async function getPackageDetails(item: TravelPackage): Promise<PackageDetails | null> {
  if (samplePackages.includes(item)) return withCleanText(buildSamplePackageDetails(new Date(), item.days, item.price));
  const details = await apiGetOr<ApiPackageDetails | null>(`/packages/slug/${encodeURIComponent(item.slug)}`, { tags: ["packages"] }, null);
  return details && withCleanText(toPackageDetails(details, item.days));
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
