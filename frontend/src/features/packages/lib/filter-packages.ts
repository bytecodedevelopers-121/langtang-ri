import type { TravelPackage } from "../types/package.types";

export interface FilterOption {
  value: string;
  label: string;
}

interface Range extends FilterOption {
  min: number;
  /** Not included in the range. */
  below: number;
}

export const priceRanges: Range[] = [
  { value: "under-500", label: "Under $500", min: 0, below: 500 },
  { value: "500-999", label: "$500 to $999", min: 500, below: 1000 },
  { value: "1000-1999", label: "$1,000 to $1,999", min: 1000, below: 2000 },
  { value: "2000-plus", label: "$2,000 and over", min: 2000, below: Infinity },
];

export const durationRanges: Range[] = [
  { value: "1-5", label: "1 to 5 days", min: 1, below: 6 },
  { value: "6-10", label: "6 to 10 days", min: 6, below: 11 },
  { value: "11-15", label: "11 to 15 days", min: 11, below: 16 },
  { value: "16-plus", label: "16 days and over", min: 16, below: Infinity },
];

/** Also the names used in the page address, e.g. /packages?activity=trekking&duration=6-10. */
export const filterKeys = ["destination", "price", "duration", "activity"] as const;
export type FilterKey = (typeof filterKeys)[number];
export type PackageFilters = Record<FilterKey, string>;

const inRange = (ranges: Range[], chosen: string, amount: number) => {
  const range = ranges.find(({ value }) => value === chosen);
  return !range || (amount >= range.min && amount < range.below);
};

/** An empty filter matches everything. */
export function filterPackages(packages: TravelPackage[], filters: PackageFilters): TravelPackage[] {
  return packages.filter(
    (item) =>
      (!filters.destination || item.destination.slug === filters.destination) &&
      (!filters.activity || item.activity.slug === filters.activity) &&
      inRange(priceRanges, filters.price, item.price) &&
      inRange(durationRanges, filters.duration, item.days),
  );
}
