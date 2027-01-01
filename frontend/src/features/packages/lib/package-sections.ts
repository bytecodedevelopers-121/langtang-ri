import type { PackageDetails } from "../types/package-details.types";

export interface PackageSection {
  id: "overview" | "itinerary" | "at-a-glance" | "trip-map" | "cost" | "dates" | "useful-info" | "know-before" | "packing" | "faqs" | "reviews";
  label: string;
}

/** The parts of the package page that have something in them, in page order. */
export function packageSections({ headline, overview, highlights, itinerary, glance, tripMaps, included, excluded, departures, information, knowBefore, packing, faqs }: PackageDetails): PackageSection[] {
  const sections: [PackageSection["id"], string, boolean][] = [
    ["overview", "Overview", Boolean(headline || overview) || highlights.length > 0],
    ["itinerary", "Itinerary", itinerary.length > 0],
    ["at-a-glance", "At a Glance", glance.length > 0],
    ["trip-map", "Trip Map", tripMaps.length > 0],
    ["cost", "Cost Details", included.length > 0 || excluded.length > 0],
    ["dates", "Dates & Price", departures.length > 0],
    ["useful-info", "Useful Info", information.length > 0],
    ["know-before", "Know Before You Go", knowBefore.length > 0],
    ["packing", "Packing List", packing.categories.length > 0],
    ["faqs", "FAQs", faqs.length > 0],
  ];
  return sections.flatMap(([id, label, isShown]) => (isShown ? [{ id, label }] : []));
}
