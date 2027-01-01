export const SEASONS = ["Jan-Mar", "Apr-May", "Jun-Aug", "Sep-Dec"] as const;
export type Season = (typeof SEASONS)[number];

interface Named {
  slug: string;
  name: string;
}

/** Where a package's pin goes on the home page's map of Nepal. */
export interface MapLocation {
  /** Slug of a region in features/regions/data/map-regions.ts. */
  region: string;
  latitude: number;
  longitude: number;
}

/** The place whose live weather belongs to the trip. */
export interface PackageWeather {
  place: string;
  latitude: number;
  longitude: number;
  /** Metres. */
  elevation: number;
  /** Puts it first in the home page's weather section. */
  showOnHome: boolean;
}

export interface TravelPackage {
  id: string;
  slug: string;
  name: string;
  image: string | null;
  /** What the photo shows. Empty when nobody has described it. */
  imageAlt: string;
  days: number;
  /** US dollars, per person. */
  price: number;
  destination: Named;
  activity: Named;
  seasons: Season[];
  isFeatured: boolean;
  /** Null when it isn't on the map. */
  mapLocation: MapLocation | null;
  weather: PackageWeather | null;
  /** For search engines. Empty: the page uses its name and the start of its overview. */
  metaTitle: string;
  metaDescription: string;
  /** Only set when there are reviews to show. */
  reviews?: { rating: number; count: number };
}

/** A trip to combine with another one. */
export interface AddOnPackage extends TravelPackage {
  /** Plain text. Empty when there is none. */
  description: string;
}
