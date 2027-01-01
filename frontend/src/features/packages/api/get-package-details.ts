import "server-only";
import { apiGetOr } from "@/lib/api/api-client";
import { toArticleHtml } from "@/lib/content/article-html";
import { toRichHtml, toRichItem } from "@/lib/content/rich-text";
import { buildSamplePackageDetails } from "../data/sample-package-details";
import { samplePackages } from "../data/sample-packages";
import { toPackageDetails, type ApiPackageDetails } from "../lib/to-package-details";
import type { PackageDetails } from "../types/package-details.types";
import type { AddOnPackage, TravelPackage } from "../types/package.types";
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
  knowBefore: details.knowBefore.map(({ title, text }) => ({ title, text: toArticleHtml(text) })),
  packing: { intro: toRichHtml(details.packing.intro), categories: details.packing.categories.map((category) => ({ ...category, items: category.items.map(toRichItem) })) },
  addOns: { ...details.addOns, intro: toRichHtml(details.addOns.intro) },
  faqs: details.faqs.map((group) => ({ ...group, items: group.items.map(({ question, answer }) => ({ question, answer: toRichHtml(answer) })) })),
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

/**
 * The trips chosen in the admin, in that order. Hidden and deleted ones are left out.
 * One without a description written for it here shows its own headline or, failing that, its description for search engines.
 */
export async function getAddOnPackages(item: TravelPackage, { packageIds, descriptions }: Omit<PackageDetails["addOns"], "intro">): Promise<AddOnPackage[]> {
  if (packageIds.length === 0) return [];
  const packages = await getPackages();
  const chosen = packageIds.flatMap((id) => packages.find((other) => other.id === id && other.slug !== item.slug) ?? []);
  return Promise.all(
    chosen.map(async (other) => ({ ...other, description: descriptions[other.id] || (await getPackageDetails(other))?.headline || other.metaDescription })),
  );
}

/** Other packages, the most alike first. `except` are already on the page. */
export async function getRelatedPackages(item: TravelPackage, except: TravelPackage[] = [], limit = 3): Promise<TravelPackage[]> {
  const likeness = (other: TravelPackage) =>
    Number(other.destination.slug === item.destination.slug) + Number(other.activity.slug === item.activity.slug);
  return (await getPackages())
    .filter(({ slug }) => slug !== item.slug && !except.some((other) => other.slug === slug))
    .sort((a, b) => likeness(b) - likeness(a))
    .slice(0, limit);
}
